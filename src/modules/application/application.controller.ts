import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApplicationService } from './application.service.js';
import {
  ApplyDto,
  ListJobApplicationsQueryDto,
  ListMyApplicationsQueryDto,
  UpdateApplicationStatusDto,
  UpdateMyApplicationDto,
} from './application.dto.js';
import { AuthGuard } from '../../common/Guards/authentication.guard.js';
import { RolesGuard } from '../../common/Guards/authorization.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { currentUser } from '../../common/decorators/user.decorator.js';
import { RoleEnum } from '../../common/enums/user.enum.js';
import type { HydratedUser } from '../../model/user.model.js';
import {
  allowedFileFormats,
  multerOptions,
} from '../../common/multer/multer.config.js';
import { StorageApproachEnum } from '../../common/enums/multer.enum.js';

const resumeUpload = FileInterceptor(
  'file',
  multerOptions({
    allowedFormat: allowedFileFormats.pdf,
    storageApproach: StorageApproachEnum.MEMORY,
    fileSize: 5,
  }),
);

@Controller('applications')
export class ApplicationController {
  constructor(private readonly applicationService: ApplicationService) {}

  @Post('jobs/:jobId')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.CANDIDATE)
  @UseInterceptors(resumeUpload)
  apply(
    @currentUser() user: HydratedUser,
    @Param('jobId') jobId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: ApplyDto,
  ) {
    return this.applicationService.apply(
      user._id.toString(),
      jobId,
      file,
      body,
    );
  }

  @Get('me')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.CANDIDATE)
  listMyApplications(
    @currentUser() user: HydratedUser,
    @Query() query: ListMyApplicationsQueryDto,
  ) {
    return this.applicationService.listMyApplications(
      user._id.toString(),
      query,
    );
  }

  @Get('me/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.CANDIDATE)
  getMyApplication(
    @currentUser() user: HydratedUser,
    @Param('id') id: string,
  ) {
    return this.applicationService.getMyApplication(user._id.toString(), id);
  }

  @Patch('me/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.CANDIDATE)
  updateMyApplication(
    @currentUser() user: HydratedUser,
    @Param('id') id: string,
    @Body() body: UpdateMyApplicationDto,
  ) {
    return this.applicationService.updateMyApplication(
      user._id.toString(),
      id,
      body,
    );
  }

  @Patch('me/:id/resume')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.CANDIDATE)
  @UseInterceptors(resumeUpload)
  replaceResume(
    @currentUser() user: HydratedUser,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.applicationService.replaceResume(
      user._id.toString(),
      id,
      file,
    );
  }

  @Delete('me/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.CANDIDATE)
  withdraw(@currentUser() user: HydratedUser, @Param('id') id: string) {
    return this.applicationService.withdraw(user._id.toString(), id);
  }

  @Get('jobs/:jobId')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.EMPLOYER)
  listJobApplications(
    @currentUser() user: HydratedUser,
    @Param('jobId') jobId: string,
    @Query() query: ListJobApplicationsQueryDto,
  ) {
    return this.applicationService.listJobApplications(
      user._id.toString(),
      jobId,
      query,
    );
  }

  @Patch('jobs/:jobId/:id/status')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.EMPLOYER)
  updateStatus(
    @currentUser() user: HydratedUser,
    @Param('jobId') jobId: string,
    @Param('id') id: string,
    @Body() body: UpdateApplicationStatusDto,
  ) {
    return this.applicationService.updateStatus(
      body,
      id,
      jobId,
      user._id.toString(),
    );
  }

  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.EMPLOYER)
  getJobApplication(
    @currentUser() user: HydratedUser,
    @Param('id') id: string,
  ) {
    return this.applicationService.getJobApplication(id, user._id.toString());
  }
}
