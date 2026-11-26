import { Module, forwardRef } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Job, jobSchema } from "../../model/Job.model.js";
import { User, userSchema } from "../../model/user.model.js";
import { JobController } from "./job.controller.js";
import { JobService } from "./job.service.js";
import { JobRepo } from "../../repo/job.repo.js";
import { UserRepo } from "../../repo/user.repo.js";
import { S3BucketService } from "../../services/s3Bucket.service.js";
import { AuthGuard } from "../../common/Guards/authentication.guard.js";
import { RolesGuard } from "../../common/Guards/authorization.guard.js";
import { TokenService } from "../../services/token.services.js";
import { RedisModule } from "../../services/reids.module.js";
import { NotificationModule } from "../notification/notification.module.js";
import { Application, applicationSchema } from "../../model/application.model.js";
import { ApplicationRepo } from "../../repo/application.repo.js";
import { StripeModule } from "../stripe/stripe.module.js";

@Module({
    imports:[
        MongooseModule.forFeature([
            { name: Job.name, schema: jobSchema },
            { name: User.name, schema: userSchema },
            { name: Application.name, schema: applicationSchema },
        ]),
        RedisModule,
        NotificationModule,
        forwardRef(() => StripeModule),
    ],
    controllers:[JobController],
    providers:[JobService, JobRepo, UserRepo, ApplicationRepo, S3BucketService, AuthGuard, RolesGuard, TokenService],
    exports:[JobService, UserRepo],
})
export class JobModule{}
