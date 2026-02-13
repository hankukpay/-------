import {notFound} from 'next/navigation';
import {getMerchantFromPalette} from '@/lib/server/actions/get-merchant';
import {getSimpleServicesByPaletteHospitalId} from '@/lib/server/actions/get-services';
import {PaletteKakaoBookingSection} from './PaletteKakaoBookingSection';
import {isLocale} from "@/lib/server/actions/type";
import {PaletteHospitalInfo} from "@/app/components/PaletteHospitalInfo";

export default async function Page({ params }: { params: Promise<{ id: string, locale: string }> }) {
  const { id, locale } = await params;
  const paletteHospitalId = parseInt(id, 10);
  if (isNaN(paletteHospitalId) || !isLocale(locale)) {
    notFound();
  }

  const merchant = await getMerchantFromPalette(paletteHospitalId);
  if (!merchant) {
    notFound();
  }

  const services = await getSimpleServicesByPaletteHospitalId(paletteHospitalId);

  return (
    <>
      <PaletteHospitalInfo merchant={merchant} locale={locale} />
      <PaletteKakaoBookingSection
        merchant={merchant}
        locale={locale}
        services={services}
      />
    </>
  );
}
