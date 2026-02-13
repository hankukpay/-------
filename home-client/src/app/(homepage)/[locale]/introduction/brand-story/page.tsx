import { getTranslations } from 'next-intl/server';
import { SeyeStoryModule } from '@/app/component/module/seye-story.module';

export default async function Page() {
  const t = await getTranslations('BrandStoryPage');
  return (
    <div className="flex flex-col items-center gap-[30px] pb-[60px] lg:pb-[100px]">
      {Array.from({ length: 9 }).map((_, index) => (
        <SeyeStoryModule
          key={index}
          webImgUrl={`https://assets.seyeclinic.com/seye_story/web/seye-story-${index}.jpg`}
          mobileImgUrl={`https://assets.seyeclinic.com/seye_story/mobile/seye-story-${index}.jpg`}
          description={
            // @ts-ignore
            index < 4 ? t(`story_${index}`) : undefined
          }
          description_small={
            // @ts-ignore
            index < 4 ? t(`desc_${index}`) : undefined
          }
        />
      ))}
    </div>
  );
}
