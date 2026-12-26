import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { CreateJobDto, ListJobsQueryDto, ListMyJobsQueryDto, UpdateJobDto } from './job.dto.js';
import { JobRepo } from '../../repo/job.repo.js';
import { UserRepo } from '../../repo/user.repo.js';
import { S3BucketService } from '../../services/s3Bucket.service.js';
import { EmploymentTypeEnum, StatusEnum } from '../../common/enums/job.enum.js';
import { HydratedJob, Job } from '../../model/Job.model.js';
import { QueryFilter, Types } from 'mongoose';
import { ApplicationRepo } from '../../repo/application.repo.js';
import { NotificationService } from '../notification/notification.service.js';
import {
  DEFAULT_JOB_LISTING_AMOUNT_CENTS,
  FEATURED_DURATION_MS,
  StripeService,
} from '../../services/stripe.service.js';

@Injectable()
export class JobService {
  constructor(
    private readonly JobRepo: JobRepo,
    private readonly UserRepo: UserRepo,
    private readonly S3BucketService: S3BucketService,
    private readonly ApplicationRepo: ApplicationRepo,
    private readonly NotificationService: NotificationService,
    @Inject(forwardRef(() => StripeService))
    private readonly StripeService: StripeService,
  ) {}
  async createJob(employerId: string, body: CreateJobDto) {
    const slug = await this.generateSlug(body.title);
    const job = await this.JobRepo.create({
      data: {
        ...body,
        slug,
        employer: new Types.ObjectId(employerId),
        status: StatusEnum.DRAFT,
      },
    });
    return job;
  }
  async updateJob(employerId: string, jobId: string, body: UpdateJobDto) {
    const job = await this.getOwnedJob(employerId, jobId);
    if (job.status === StatusEnum.ARCHIVED || job.status === StatusEnum.CLOSED) {
      throw new ForbiddenException('can not update archived or closed jobs');
    }
    if (job.status === StatusEnum.DRAFT || job.status === StatusEnum.PUBLISHED) {
      const update: UpdateJobDto & { slug?: string } = { ...body };
      if (body.title) {
        update.slug = await this.generateSlug(body.title, job._id.toString());
      }
      const updatedJob = await this.JobRepo.findOneAndUpdate({
        filter: { _id: jobId, employer: new Types.ObjectId(employerId) },
        update,
        options: { new: true },
      });
      return updatedJob;
    }
    throw new ForbiddenException('can not update archived or closed jobs');
  }
  async publishJob(employerId: string, jobId: string) {
    const job = await this.getOwnedJob(employerId, jobId);
    if (job.status === StatusEnum.DRAFT) {
      return this.JobRepo.findOneAndUpdate({
        filter: { _id: jobId, employer: new Types.ObjectId(employerId) },
        update: {
          status: StatusEnum.PUBLISHED,
          publishedAt: new Date(),
        },
        options: { new: true },
      });
    }
    throw new ForbiddenException('the status has to be draft');
  }
  async featureJob(employerId: string, jobId: string, customerEmail: string) {
    const job = await this.getOwnedJob(employerId, jobId);
    if (job.status !== StatusEnum.PUBLISHED) {
      throw new BadRequestException('only published jobs can be featured');
    }
    const session = await this.StripeService.createCheckOutSession({
      customer_email: customerEmail,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: DEFAULT_JOB_LISTING_AMOUNT_CENTS,
            product_data: { name: 'Featured job listing' },
          },
        },
      ],
      metadata: {
        employerId,
        jobId,
      },
    });
    if (!session.url) {
      throw new BadRequestException('Checkout session URL was not created');
    }
    await this.JobRepo.findOneAndUpdate({
      filter: { _id: job._id },
      update: { stripeSessionId: session.id },
    });
    return { url: session.url, sessionId: session.id };
  }
  async markJobFeatured(jobId: string, sessionId: string) {
    if (!Types.ObjectId.isValid(jobId)) {
      throw new NotFoundException('job does not exist');
    }
    const job = await this.JobRepo.findOne({
      filter: { _id: new Types.ObjectId(jobId) },
    });
    if (!job || job.status !== StatusEnum.PUBLISHED) {
      throw new NotFoundException('job does not exist');
    }
    const now = new Date();
    const base =
      job.featuredUntil && job.featuredUntil > now ? job.featuredUntil : now;
    const featuredUntil = new Date(base.getTime() + FEATURED_DURATION_MS);
    return this.JobRepo.findOneAndUpdate({
      filter: { _id: job._id },
      update: { featuredUntil, stripeSessionId: sessionId },
      options: { new: true },
    });
  }
  async closeJob(employerId: string, jobId: string) {
    const job = await this.getOwnedJob(employerId, jobId);
    if (job.status !== StatusEnum.PUBLISHED) {
      throw new ForbiddenException('the status has to be published');
    }
    const closedJob = await this.JobRepo.findOneAndUpdate({
      filter: { _id: jobId, employer: new Types.ObjectId(employerId) },
      update: { status: StatusEnum.CLOSED, closedAt: new Date() },
      options: { new: true },
    });
    const applications = await this.ApplicationRepo.findAll({
      filter: { job: new Types.ObjectId(jobId) },
    });
    const recipientIds = [
      ...new Set(
        applications.map((application) => application.candidate.toString()),
      ),
    ];
    if (recipientIds.length) {
      await this.NotificationService.notifyJobClosed(
        recipientIds,
        employerId,
        jobId,
        job.title,
      );
    }
    return closedJob;
  }
  async archiveJob(employerId: string, jobId: string) {
    const job = await this.getOwnedJob(employerId, jobId);
    if (job.status !== StatusEnum.DRAFT && job.status !== StatusEnum.CLOSED) {
      throw new ForbiddenException('only draft or closed jobs can be archived');
    }
    return this.JobRepo.findOneAndUpdate({
      filter: { _id: jobId, employer: new Types.ObjectId(employerId) },
      update: { status: StatusEnum.ARCHIVED },
      options: { new: true },
    });
  }
  async listMyJobs(employerId: string, query: ListMyJobsQueryDto = {}) {
    const filter: QueryFilter<Job> = {
      employer: new Types.ObjectId(employerId),
    };
    if (query.status) {
      filter.status = query.status;
    }
    const jobs = await this.JobRepo.findAll({
      filter,
      options: { sort: { createdAt: -1 } },
    });
    return jobs.map((job: HydratedJob) => this.toEmployerJob(job));
  }
  async getMyJob(employerId: string, jobId: string) {
    const job = await this.getOwnedJob(employerId, jobId);
    return this.toEmployerJob(job);
  }
  async listJobs(query: ListJobsQueryDto = {}) {
    const filter: QueryFilter<Job> = {
      status: StatusEnum.PUBLISHED,
      // Keep jobs with no expiry, or an expiry still in the future.
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } },
      ],
    };
    if (query.keyword?.trim()) {
      // Case-insensitive substring match. escapeRegex treats the input as
      // plain text so characters like + or . are not regex operators.
      const keyword = new RegExp(this.escapeRegex(query.keyword.trim()), 'i');
      // Nest this $or in $and so it does not overwrite the expiry $or above.
      filter.$and = [{ $or: [{ title: keyword }, { description: keyword }] }];
    }
    if (query.employmentType === EmploymentTypeEnum.PART_TIME) {
      // Older rows may still store the previous part_Time spelling.
      filter.$and = [
        ...(filter.$and ?? []),
        {
          employmentType: {
            $in: [
              EmploymentTypeEnum.PART_TIME,
              'part_Time' as EmploymentTypeEnum,
            ],
          },
        },
      ];
    } else if (query.employmentType) {
      filter.employmentType = query.employmentType;
    }
    if (query.workPlaceTypeEnum) {
      filter.workPlaceTypeEnum = query.workPlaceTypeEnum;
    }
    if (query.experienceLevel) {
      filter.experienceLevel = query.experienceLevel;
    }
    if (query.category?.trim()) {
      filter.category = this.exactRegex(query.category);
    }
    if (query.city?.trim()) {
      filter['location.city'] = this.exactRegex(query.city);
    }
    if (query.country?.trim()) {
      filter['location.country'] = this.exactRegex(query.country);
    }
    if (query.skills?.trim()) {
      const skills = query.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)
        .map((skill) => this.exactRegex(skill));
      if (skills.length) {
        filter.skills = { $in: skills };
      }
    }
    const now = new Date();
    const jobs = await this.JobRepo.findAll({
      filter,
      options: { sort: { featuredUntil: -1, publishedAt: -1 } },
    });
    return jobs.map((job: HydratedJob) => {
      const plain = this.normalizeEmploymentType(job.toObject());
      if (plain.salary && plain.salary.isPublic === false) {
        plain.salary = { isPublic: false };
      }
      return {
        ...plain,
        isFeatured: Boolean(plain.featuredUntil && plain.featuredUntil > now),
      };
    });
  }
  async getJob(slug: string) {
    const job = await this.JobRepo.findOne({
      filter: {
        slug,
        status: StatusEnum.PUBLISHED,
        $or: [
          { expiresAt: { $exists: false } },
          { expiresAt: null },
          { expiresAt: { $gt: new Date() } },
        ],
      },
    });
    if (!job) {
      throw new NotFoundException('job does not exist');
    }
    const employer = await this.UserRepo.findOne({
      filter: { _id: job.employer },
      projection: 'companyName logo',
    });
    const plain = this.normalizeEmploymentType(job.toObject());
    if (plain.salary && plain.salary.isPublic === false) {
      plain.salary = { isPublic: false };
    }
    const isFeatured = Boolean(
      plain.featuredUntil && plain.featuredUntil > new Date(),
    );
    if (employer?.logo) {
      const logoUrl = await this.S3BucketService.createPresignedGetFile({
        key: employer.logo,
      });
      return {
        ...plain,
        companyName: employer.companyName,
        logo: employer.logo,
        logoUrl,
        isFeatured,
      };
    }
    return {
      ...plain,
      companyName: employer?.companyName,
      logo: employer?.logo,
      isFeatured,
    };
  }
  private normalizeEmploymentType<T extends { employmentType?: string }>(
    job: T,
  ): T {
    if (job.employmentType === 'part_Time') {
      return { ...job, employmentType: EmploymentTypeEnum.PART_TIME };
    }
    return job;
  }
  private toEmployerJob(job: HydratedJob) {
    const plain = this.normalizeEmploymentType(job.toObject());
    return {
      ...plain,
      isFeatured: Boolean(
        plain.featuredUntil && plain.featuredUntil > new Date(),
      ),
    };
  }
  async getOwnedJob(employerId: string, jobId: string) {
    if (!Types.ObjectId.isValid(jobId) || !Types.ObjectId.isValid(employerId)) {
      throw new NotFoundException('job does not exist');
    }
    const job = await this.JobRepo.findOne({
      filter: {
        _id: new Types.ObjectId(jobId),
        employer: new Types.ObjectId(employerId),
      },
    });
    if (!job) {
      throw new NotFoundException('job does not exist');
    }
    return job;
  }
  private async generateSlug(title: string, ignoreJobId?: string) {
    const base =
      title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80) || 'job';
    let slug = base;
    let suffix = 0;
    while (true) {
      const existing = await this.JobRepo.findOne({ filter: { slug } });
      if (!existing || existing._id.toString() === ignoreJobId) {
        return slug;
      }
      suffix += 1;
      slug = `${base}-${suffix}`;
    }
  }
  private exactRegex(value: string) {
    return new RegExp(`^${this.escapeRegex(value.trim())}$`, 'i');
  }
  private escapeRegex(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
