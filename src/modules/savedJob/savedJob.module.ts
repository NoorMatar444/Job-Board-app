import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, userSchema } from '../../model/user.model.js';
import { SavedJob, savedJobSchema } from '../../model/savedJob.model.js';
import { Job, jobSchema } from '../../model/Job.model.js';
import { RedisModule } from '../../services/reids.module.js';
import { SavedJobServices } from './savedJob.service.js';
import { SavedJobRepo } from '../../repo/savedJob.repo.js';
import { JobRepo } from '../../repo/job.repo.js';
import { UserRepo } from '../../repo/user.repo.js';
import { SavedJobController } from './savedJob.controller.js';
import { AuthGuard } from '../../common/Guards/authentication.guard.js';
import { RolesGuard } from '../../common/Guards/authorization.guard.js';
import { TokenService } from '../../services/token.services.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: userSchema },
      { name: SavedJob.name, schema: savedJobSchema },
      { name: Job.name, schema: jobSchema },
    ]),
    RedisModule,
  ],
  providers: [
    SavedJobServices,
    SavedJobRepo,
    JobRepo,
    UserRepo,
    AuthGuard,
    RolesGuard,
    TokenService,
  ],
  controllers: [SavedJobController],
})
export class SavedJobModule {}
