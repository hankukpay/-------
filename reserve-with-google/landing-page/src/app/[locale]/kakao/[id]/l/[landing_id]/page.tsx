import {notFound} from 'next/navigation';
import {getMerchantFromPalette} from '@/lib/server/actions/get-merchant';
import {PaletteAdLandingBookingSection} from './PaletteAdLandingBookingSection';
import {getAdLanding} from '@/lib/server/actions/get-ad-landings';
import {isLocale} from "@/lib/server/actions/type";
import {PaletteHospitalInfo} from "@/app/components/PaletteHospitalInfo";

export default async function Page({ params }: {
  params: Promise<{ id: string, landing_id: string, locale: string }>
}) {
  const { id, landing_id, locale } = await params;
  const paletteHospitalId = parseInt(id, 10);
  const landingId = parseInt(landing_id, 10);
  if (isNaN(paletteHospitalId) || isNaN(landingId) || !isLocale(locale)) {
    notFound();
  }

  const merchant = await getMerchantFromPalette(paletteHospitalId);
  if (!merchant) {
    notFound();
  }

  const landing = await getAdLanding(paletteHospitalId, landingId);
  if (!landing) {
    notFound();
  }

  return (
    <>
      <PaletteHospitalInfo merchant={merchant} locale={locale} />
      <PaletteAdLandingBookingSection
        merchant={merchant}
        locale={locale}
        landing={landing}
      />
    </>
  );
}
