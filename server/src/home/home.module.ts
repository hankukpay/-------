import { Module } from '@nestjs/common';
import { HomeEventController } from './rest/home.event.controller';
import { HomeMainCategoryController } from './rest/home.main-category.controller';
import { HomeSubCategoryController } from './rest/home.sub-category.controller';
import { HomeProductController } from './rest/home.product.controller';
import { EventModule } from '../event/event.module';
import { ProductModule } from '../product/product.module';
import { SubCategoryModule } from '../sub-category/sub-category.module';
import { MainCategoryModule } from '../main-category/main-category.module';
import { HomeAppointmentController } from './rest/home.appointment.controller';
import { AppointmentModule } from '../appointment/appointment.module';
import { HomeScheduleController } from './rest/home.schedule.controller';
import { DoctorProfileModule } from '../doctor-profilee/doctor-profile.module';
import { HomeDoctorProfileController } from './rest/home.doctor-profile.controller';
import { PopupRedirectQuery } from './query/popup-redirect.query';
import { HomePopupRedirectController } from './rest/home.popup-redirect.controller';

@Module({
  imports: [EventModule, ProductModule, SubCategoryModule, MainCategoryModule, AppointmentModule, DoctorProfileModule],
  providers: [PopupRedirectQuery],
  controllers: [
    HomeEventController,
    HomeMainCategoryController,
    HomeSubCategoryController,
    HomeProductController,
    HomeAppointmentController,
    HomeScheduleController,
    HomeDoctorProfileController,
    HomePopupRedirectController,
  ],
})
export class HomeModule {}
