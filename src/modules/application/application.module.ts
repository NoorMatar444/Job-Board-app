import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, userSchema } from '../../model/user.model.js';
import {
  Application,
  applicationSchema,
} from '../../model/application.model.js';
import { Job, jobSchema } from '../../model/Job.model.js';
import { RedisModule } from '../../services/reids.module.js';
import { ApplicationService } from './application.service.js';
import { ApplicationRepo } from '../../repo/application.repo.js';
import { JobRepo } from '../../repo/job.repo.js';
import { UserRepo } from '../../repo/user.repo.js';
import { S3BucketService } from '../../services/s3Bucket.service.js';
import { ApplicationController } from './application.controller.js';
import { AuthGuard } from '../../common/Guards/authentication.guard.js';
import { RolesGuard } from '../../common/Guards/authorization.guard.js';
import { TokenService } from '../../services/token.services.js';
import { JobModule } from '../job/job.module.js';
import { NotificationModule } from '../notification/notification.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: userSchema,
      },
      { name: Application.name, schema: applicationSchema },
      { name: Job.name, schema: jobSchema },
    ]),
    RedisModule,
    JobModule,
    NotificationModule,
  ],
  providers:[ApplicationService, ApplicationRepo, JobRepo, UserRepo, S3BucketService, AuthGuard, RolesGuard, TokenService],
  controllers:[ApplicationController],
})
export class ApplicationModule {}
