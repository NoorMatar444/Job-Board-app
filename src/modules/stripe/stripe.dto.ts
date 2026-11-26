import { IsEmail, IsMongoId, IsOptional } from 'class-validator';

export class CreateCheckoutSessionDto {
  @IsOptional()
  @IsEmail()
  customer_email?: string;

  @IsMongoId()
  jobId!: string;
}
