import { Module } from '@nestjs/common';
import { DoctorProfileQuery } from './doctor-profile.query';

@Module({
  providers: [DoctorProfileQuery],
  exports: [DoctorProfileQuery],
})
export class DoctorProfileModule {}
