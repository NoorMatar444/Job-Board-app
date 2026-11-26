import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JobRepo } from '../../repo/job.repo.js';
import {
  ApplyDto,
  ListJobApplicationsQueryDto,
  ListMyApplicationsQueryDto,
  UpdateApplicationStatusDto,
  UpdateMyApplicationDto,
} from './application.dto.js';
import { StatusEnum } from '../../common/enums/job.enum.js';
import { S3BucketService } from '../../services/s3Bucket.service.js';
import { ApplicationRepo } from '../../repo/application.repo.js';
import { ApplicationStatusEnum } from '../../common/enums/application.enum.js';
import { Application } from '../../model/application.model.js';
import { QueryFilter, Types } from 'mongoose';
import { JobService } from '../job/job.service.js';
import { NotificationService } from '../notification/notification.service.js';
import { UserRepo } from '../../repo/user.repo.js';

@Injectable()
export class ApplicationService {
  constructor(
    private readonly JobRepo: JobRepo,
    private readonly S3BucketService: S3BucketService,
    private readonly ApplicationRepo: ApplicationRepo,
    private readonly JobService: JobService,
    private readonly NotificationService: NotificationService,
    private readonly UserRepo: UserRepo,
  ) {}
  async apply(
    candidateId: string,
    jobId: string,
    file: Express.Multer.File,
    body: ApplyDto,
  ) {
    if (!file) {
      throw new BadRequestException('file is required');
    }
    const job = await this.JobRepo.findOne({
      filter: { _id: jobId, status: StatusEnum.PUBLISHED },
    });
    if (!job) {
      throw new NotFoundException('job does not exist');
    }
    if (job.employer.toString() === candidateId) {
      throw new ForbiddenException('you cannot apply to your own job');
    }
    const resumeKey = await this.S3BucketService.uploadFile({
      file,
      path: '/applications',
    });
    try {
      const application = await this.ApplicationRepo.create({
        data: {
          candidate: new Types.ObjectId(candidateId),
          job: new Types.ObjectId(jobId),
          resumeKey,
          status: ApplicationStatusEnum.PENDING,
          ...body,
        },
      });
      const candidate = await this.UserRepo.findById({ id: candidateId });
      await this.NotificationService.notifyApplicationReceived(
        job.employer.toString(),
        candidateId,
        candidate?.userName ?? 'A candidate',
        job._id.toString(),
        application._id.toString(),
        job.title,
      );
      return application;
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        await this.S3BucketService.deleteFile({ key: resumeKey });
        throw new ConflictException('you already applied to this job');
      }
      throw error;
    }
  }
  async listMyApplications(
    candidateId: string,
    query: ListMyApplicationsQueryDto = {},
  ) {
    const filter: QueryFilter<Application> = {
      candidate: new Types.ObjectId(candidateId),
    };
    if (query.status) {
      filter.status = query.status;
    }
    const applications = await this.ApplicationRepo.findAll({
      filter,
      options: {
        sort: { createdAt: -1 },
        populate: { path: 'job', select: '_id title slug status' },
      },
    });
    return Promise.all(
      applications.map(async (application) => ({
        ...application.toObject(),
        resumeUrl: await this.S3BucketService.createPresignedGetFile({
          key: application.resumeKey,
        }),
      })),
    );
  }
  async getMyApplication(candidateId: string, applicationId: string) {
    if (!applicationId) {
      throw new NotFoundException('applicationId is required');
    }
    const filter: QueryFilter<Application> = {
      candidate: new Types.ObjectId(candidateId),
      _id: new Types.ObjectId(applicationId),
    };
    const application = await this.ApplicationRepo.findOne({
      filter,
      options: { populate: { path: 'job', select: '_id title slug status' } },
    });
    if (!application) {
      throw new NotFoundException('application does not exist');
    }
    const resumeUrl = await this.S3BucketService.createPresignedGetFile({
      key: application.resumeKey,
    });
    return { ...application.toObject(), resumeUrl };
  }
  async updateMyApplication(
    candidateId: string,
    applicationId: string,
    body: UpdateMyApplicationDto,
  ) {
    const application = await this.ApplicationRepo.findOne({
      filter: {
        _id: new Types.ObjectId(applicationId),
        candidate: new Types.ObjectId(candidateId),
      },
    });
    if (!application) {
      throw new NotFoundException('application does not exist');
    }
    if (
      application.status === ApplicationStatusEnum.REVIEWING ||
      application.status === ApplicationStatusEnum.ACCEPTED ||
      application.status === ApplicationStatusEnum.REJECTED
    ) {
      throw new ForbiddenException('you can only update a pending application');
    }
    return this.ApplicationRepo.findOneAndUpdate({
      filter: {
        _id: application._id,
        candidate: application.candidate,
      },
      update: { coverLetter: body.coverLetter },
      options: { new: true },
    });
  }
  async replaceResume(
    candidateId: string,
    applicationId: string,
    file: Express.Multer.File,
  ) {
    const application = await this.ApplicationRepo.findOne({
      filter: {
        _id: new Types.ObjectId(applicationId),
        candidate: new Types.ObjectId(candidateId),
      },
    });
    if (!application) {
      throw new NotFoundException('application does not exist');
    }
    if (
      application.status === ApplicationStatusEnum.REVIEWING ||
      application.status === ApplicationStatusEnum.ACCEPTED ||
      application.status === ApplicationStatusEnum.REJECTED
    ) {
      throw new ForbiddenException('you can only update a pending application');
    }
    if (!file) {
      throw new BadRequestException('file is required');
    }
    const key = await this.S3BucketService.uploadFile({
      file,
      path: '/applications',
    });

    const replaceResume = await this.ApplicationRepo.findOneAndUpdate({
      filter: {
        _id: new Types.ObjectId(applicationId),
        candidate: new Types.ObjectId(candidateId),
      },
      update: { resumeKey: key },
      options: { new: true },
    });
    await this.S3BucketService.deleteFile({ key: application.resumeKey });
    if (!replaceResume) {
      await this.S3BucketService.deleteFile({ key: file as unknown as string });
      throw new NotFoundException('resumeKey does not exist');
    }
    const resumeUrl = await this.S3BucketService.createPresignedGetFile({
      key: file as unknown as string,
    });
    return { replaceResume, resumeUrl };
  }
  async withdraw(candidateId: string, applicationId: string) {
    const application = await this.ApplicationRepo.findOne({
      filter: {
        _id: new Types.ObjectId(applicationId),
        candidate: new Types.ObjectId(candidateId),
      },
    });
    if (!application) {
      throw new NotFoundException('application does not exist');
    }
    if (
      application.status === ApplicationStatusEnum.REVIEWING ||
      application.status === ApplicationStatusEnum.ACCEPTED ||
      application.status === ApplicationStatusEnum.REJECTED
    ) {
      throw new ForbiddenException(
        'you can only withdraw a pending application',
      );
    }
    await this.S3BucketService.deleteFile({ key: application.resumeKey });
    await this.ApplicationRepo.findOneAndDelete({
      filter: {
        _id: application._id,
        candidate: application.candidate,
      },
    });
    return { message: 'application withdrawn' };
  }

  async listJobApplications(
    employerId: string,
    jobId: string,
    query: ListJobApplicationsQueryDto = {},
  ) {
    await this.JobService.getOwnedJob(employerId, jobId);
    const applications = await this.ApplicationRepo.findAll({
      filter: {
        job: new Types.ObjectId(jobId),
        ...(query.status && { status: query.status }),
      },
      options: {
        sort: { createdAt: -1 },
        populate: { path: 'candidate', select: '_id userName email' },
      },
    });
    return Promise.all(
      applications.map(async (application) => ({
        ...application.toObject(),
        resumeUrl: await this.S3BucketService.createPresignedGetFile({
          key: application.resumeKey,
        }),
      })),
    );
  }
  async getJobApplication(applicationId: string, employerId: string) {
    if (!applicationId) {
      throw new NotFoundException('applicationId is required');
    }
    const applications = await this.ApplicationRepo.findOne({
      filter: { _id: new Types.ObjectId(applicationId) },
      options: {
        populate: { path: 'candidate', select: '_id userName email' },
      },
    });
    if (!applications) {
      throw new NotFoundException('application does not exist');
    }
    const job = await this.JobRepo.findOne({
      filter: { _id: applications.job, employer: new Types.ObjectId(employerId) },
    });
    if(!job){
        throw new NotFoundException('job does not exist')
    }
    return {
      ...applications.toObject(),
      resumeUrl: await this.S3BucketService.createPresignedGetFile({
        key: applications.resumeKey,
      }),
    };

  }
  async updateStatus(
    body: UpdateApplicationStatusDto,
    applicationId: string,
    jobId: string,
    employerId: string,
  ) {
    if (!body.status) {
      throw new BadRequestException('status is required');
    }
    if (!Types.ObjectId.isValid(applicationId)) {
      throw new NotFoundException('application does not exist');
    }
    const job = await this.JobService.getOwnedJob(employerId, jobId);
    const application = await this.ApplicationRepo.findOneAndUpdate({
      filter: {
        _id: new Types.ObjectId(applicationId),
        job: new Types.ObjectId(jobId),
      },
      update: { status: body.status },
      options: { new: true },
    });
    if (!application) {
      throw new NotFoundException('application does not exist');
    }
    await this.NotificationService.notifyApplicationStatusChanged(
      application.candidate.toString(),
      employerId,
      jobId,
      application._id.toString(),
      job.title,
      body.status,
    );
    return application;
  }
}
