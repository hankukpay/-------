import { ApiProperty } from '@nestjs/swagger';
import { DoctorProfileDomain } from '../../../doctor-profilee/domain/doctor-profile.domain';

export class DoctorProfileModel {
  @ApiProperty({ type: Number, description: 'ID' }) id: number;

  @ApiProperty({ type: Boolean, description: 'director' }) director: boolean;

  @ApiProperty({ type: String, description: 'name' }) name: string;

  @ApiProperty({ type: String, description: 'position', nullable: true }) position?: string;

  @ApiProperty({ type: String, description: 'career', nullable: true }) career?: string;

  @ApiProperty({ type: String, description: 'imageWeb' }) imageWeb: string;

  @ApiProperty({ type: String, description: 'imageMobile' }) imageMobile: string;

  constructor(
    id: number,
    director: boolean,
    name: string,
    position: string | undefined,
    career: string | undefined,
    imageWeb: string,
    imageMobile: string,
  ) {
    this.id = id;
    this.director = director;
    this.name = name;
    this.position = position;
    this.career = career;
    this.imageWeb = imageWeb;
    this.imageMobile = imageMobile;
  }

  static from(domain: DoctorProfileDomain): DoctorProfileModel {
    return new DoctorProfileModel(domain.id, domain.director, domain.name, domain.position, domain.career, domain.imageWeb, domain.imageMobile);
  }
}
