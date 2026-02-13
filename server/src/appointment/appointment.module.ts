import { Module } from '@nestjs/common';
import { AppointmentMailCommand } from './appointment-mail.command';
import { EmailModule } from '../email/email.module';
import { AppointmentCommand } from './appointment.command';
import { AppointmentQuery } from './appointment.query';

@Module({
  imports: [EmailModule],
  providers: [AppointmentMailCommand, AppointmentCommand, AppointmentQuery],
  exports: [AppointmentMailCommand, AppointmentCommand, AppointmentQuery],
})
export class AppointmentModule {}
