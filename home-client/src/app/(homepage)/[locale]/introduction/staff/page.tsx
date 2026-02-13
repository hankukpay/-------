import { BrandStoryModule } from '@/app/component/module/brand-story.module';
import { DoctorStoryModule } from '@/app/component/module/doctor-story.module';
import { DoctorProfileModule } from '@/app/component/module/doctor-profile.module';
import { getTranslations } from 'next-intl/server';
import { getDoctorProfiles } from '@/app/libs/action/doctor-profile.actions';

const brandWeb = [
  'https://assets.seyeclinic.com/about_seye/web/brand-story-1.jpg',
  'https://assets.seyeclinic.com/about_seye/web/brand-story-2.jpg',
  'https://assets.seyeclinic.com/about_seye/web/brand-story-3.jpg',
];

const brandMobile = [
  'https://assets.seyeclinic.com/about_seye/mobile/brand-story-1.jpg',
  'https://assets.seyeclinic.com/about_seye/mobile/brand-story-2.jpg',
  'https://assets.seyeclinic.com/about_seye/mobile/brand-story-3.jpg',
];

export default async function Page() {
  const t = await getTranslations('IntroductionPage');
  const doctorProfiles = await getDoctorProfiles();
  const director = doctorProfiles.find((profile) => profile.director);

  return (
    <div className="flex flex-col items-center">
      <div className="grid grid-flow-dense grid-cols-2 gap-x-2.5 gap-y-[30px] pb-[60px] lg:grid-cols-3 lg:pb-[100px]">
        <div className="col-span-2 lg:col-span-3">
          <BrandStoryModule webImgUrl={brandWeb[0]} mobileImgUrl={brandMobile[0]} description={t('introduceMedicalTeam')} />
        </div>
        {director && (
          <div className="col-span-2 lg:col-span-3">
            <DoctorStoryModule
              webImgUrl={director.imageWeb}
              mobileImgUrl={director.imageMobile}
              position={director.position}
              name={director.name}
              career={director.career}
            />
          </div>
        )}
        {doctorProfiles
          .filter((profile) => !profile.director)
          .slice(0, 6)
          .map((doctorProfile) => (
            <DoctorProfileModule
              key={doctorProfile.id}
              webImgUrl={doctorProfile.imageWeb}
              mobileImgUrl={doctorProfile.imageMobile}
              position={doctorProfile.position}
              name={doctorProfile.name}
              career={doctorProfile.career}
            />
          ))}
        <div className="col-span-2 lg:col-span-3">
          <BrandStoryModule webImgUrl={brandWeb[1]} mobileImgUrl={brandMobile[1]} description={t('gatheredForBeauty')} />
        </div>
        {doctorProfiles
          .filter((profile) => !profile.director)
          .slice(6, 15)
          .map((doctorProfile) => (
            <DoctorProfileModule
              key={doctorProfile.id}
              webImgUrl={doctorProfile.imageWeb}
              mobileImgUrl={doctorProfile.imageMobile}
              position={doctorProfile.position}
              name={doctorProfile.name}
              career={doctorProfile.career}
            />
          ))}
        <div className="col-span-2 lg:col-span-3">
          <BrandStoryModule webImgUrl={brandWeb[2]} mobileImgUrl={brandMobile[2]} description={t('meetAllBeauty')} />
        </div>
        {doctorProfiles
          .filter((profile) => !profile.director)
          .slice(15)
          .map((doctorProfile) => (
            <DoctorProfileModule
              key={doctorProfile.id}
              webImgUrl={doctorProfile.imageWeb}
              mobileImgUrl={doctorProfile.imageMobile}
              position={doctorProfile.position}
              name={doctorProfile.name}
              career={doctorProfile.career}
            />
          ))}
      </div>
    </div>
  );
}
