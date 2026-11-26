import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApplicationStatusEnum } from '../../common/enums/application.enum.js';

export class ApplyDto {
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  coverLetter?: string;
}

export class UpdateMyApplicationDto {
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  coverLetter?: string;
}

export class ListMyApplicationsQueryDto {
  @IsOptional()
  @IsEnum(ApplicationStatusEnum)
  status?: ApplicationStatusEnum;
}

export class ListJobApplicationsQueryDto {
  @IsOptional()
  @IsEnum(ApplicationStatusEnum)
  status?: ApplicationStatusEnum;
}

export class UpdateApplicationStatusDto {
  @IsEnum(ApplicationStatusEnum)
  // Employer can move an application to reviewing / accepted / rejected,
  // but not back to pending.
  @IsIn([
    ApplicationStatusEnum.REVIEWING,
    ApplicationStatusEnum.ACCEPTED,
    ApplicationStatusEnum.REJECTED,
  ])
  status!: ApplicationStatusEnum;
}
