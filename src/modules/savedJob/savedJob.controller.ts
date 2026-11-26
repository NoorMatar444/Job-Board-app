import { Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { SavedJobServices } from './savedJob.service.js';
import { AuthGuard } from '../../common/Guards/authentication.guard.js';
import { RolesGuard } from '../../common/Guards/authorization.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { currentUser } from '../../common/decorators/user.decorator.js';
import { RoleEnum } from '../../common/enums/user.enum.js';
import type { HydratedUser } from '../../model/user.model.js';

@Controller('saved-jobs')
export class SavedJobController {
  constructor(private readonly savedJobServices: SavedJobServices) {}

  @Post('jobs/:jobId')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.CANDIDATE)
  save(@currentUser() user: HydratedUser, @Param('jobId') jobId: string) {
    return this.savedJobServices.save(jobId, user._id.toString());
  }

  @Delete('jobs/:jobId')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.CANDIDATE)
  unSave(@currentUser() user: HydratedUser, @Param('jobId') jobId: string) {
    return this.savedJobServices.unSave(jobId, user._id.toString());
  }

  @Get('me')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.CANDIDATE)
  list(@currentUser() user: HydratedUser) {
    return this.savedJobServices.List(user._id.toString());
  }
}
