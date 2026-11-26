import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JobRepo } from '../../repo/job.repo.js';
import { SavedJobRepo } from '../../repo/savedJob.repo.js';
import { Types } from 'mongoose';
import { StatusEnum } from '../../common/enums/job.enum.js';

@Injectable()
export class SavedJobServices {
  constructor(
    private readonly JobRepo: JobRepo,
    private readonly SavedJobRepo: SavedJobRepo,
  ) {}

  async save(jobId: string, candidateId: string) {
    if (!Types.ObjectId.isValid(jobId)) {
      throw new NotFoundException('job does not exist');
    }
    const job = await this.JobRepo.findOne({
      filter: { _id: new Types.ObjectId(jobId), status: StatusEnum.PUBLISHED },
    });
    if (!job) {
      throw new NotFoundException('job does not exist');
    }
    if (job.employer.toString() === candidateId) {
      throw new ForbiddenException('you cannot save your own job');
    }
    try {
      return await this.SavedJobRepo.create({
        data: {
          candidate: new Types.ObjectId(candidateId),
          job: new Types.ObjectId(jobId),
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException('you already saved this job');
      }
      throw error;
    }
  }

  async unSave(jobId: string, candidateId: string) {
    if (!Types.ObjectId.isValid(jobId)) {
      throw new NotFoundException('you have not saved this job');
    }
    const unsave = await this.SavedJobRepo.findOneAndDelete({
      filter: {
        job: new Types.ObjectId(jobId),
        candidate: new Types.ObjectId(candidateId),
      },
    });
    if (!unsave) {
      throw new NotFoundException('you have not saved this job');
    }
    return { message: 'unsaved successfully' };
  }

  async List(candidateId: string) {
    return this.SavedJobRepo.findAll({
      filter: { candidate: new Types.ObjectId(candidateId) },
      options: {
        sort: { createdAt: -1 },
        populate: { path: 'job', select: '_id title slug status' },
      },
    });
  }
}
