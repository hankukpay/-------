import React from 'react';
import { HomeCategoryBlock } from '@/app/(homepage)/[locale]/home/home-category.block';
import { HotDealBlock } from '@/app/(homepage)/[locale]/home/home-hot-deal.block';
import { HomeLocationBlock } from '@/app/(homepage)/[locale]/home/home-location.block';
import { HomeAppointmentBlock } from '@/app/(homepage)/[locale]/home/home-appointment.block';
import { HomeSearchBlock } from '@/app/(homepage)/[locale]/home/home-search.block';
import { HomeEventBlock } from '@/app/(homepage)/[locale]/home/home-event.block';
import { HomeBestEvent } from '@/app/(homepage)/[locale]/home/home-best-event.block';
import { getMainCategories } from '@/app/libs/action/main-category.actions';
import { getOngoingEvents } from '@/app/libs/action/event.actions';
import { getHotDealProducts } from '@/app/libs/action/product.actions';
import { getPopupRedirects } from '@/app/libs/action/popup-redirect.actions';
import { HomeBannerBlock } from '@/app/(homepage)/[locale]/home/home-banner.block';
import { CombinedPopupModule } from '@/app/component/module/combined-popup.module';


export default async function Page() {
  const [mainCategories, events, hotDeals, popupRedirects] = await Promise.all([
    getMainCategories(), 
    getOngoingEvents(), 
    getHotDealProducts(),
    getPopupRedirects()
  ]);
  
  return (
    <>
      <CombinedPopupModule popupRedirects={popupRedirects || []} />
      <HomeBannerBlock />
      <HotDealBlock products={hotDeals} />
      <HomeBestEvent events={events} />
      <HomeEventBlock events={events} />
      <HomeSearchBlock />
      <HomeCategoryBlock mainCategories={mainCategories} />
      <HomeAppointmentBlock />
      <HomeLocationBlock />
    </>
  );
}
