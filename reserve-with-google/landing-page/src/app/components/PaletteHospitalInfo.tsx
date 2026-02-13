import {getMerchantFromPalette} from '@/lib/server/actions/get-merchant';
import IcCall from '@/assets/icons/ic-call.svg';
import {Link} from '@/i18n/navigation';
import IcLocation from '@/assets/icons/ic-location.svg';
import IcHome from '@/assets/icons/ic-home.svg';
import {getPaletteText, Locale} from "@/lib/server/actions/type";

export async function PaletteHospitalInfo({merchant, locale}: {
    merchant: NonNullable<Awaited<ReturnType<typeof getMerchantFromPalette>>>,
    locale: Locale
}) {
    const entityUrl = merchant.homepage.replace(/\/$/, '');
    const merchantName = getPaletteText(merchant.merchantName, locale);
    const description = getPaletteText(merchant.description, locale);
    const address = locale === 'ko' ? merchant.addressKo : (merchant.addressEn || merchant.addressKo);

    return (
      <section className="flex items-center justify-center" aria-labelledby="hospital-name">
        <div className="flex flex-col gap-4 max-w-[800px] flex-grow px-6 lg:px-0 py-6 lg:pt-[40px] lg:pb-[50px]">
          <header className="flex flex-col gap-2">
            <Link
              href={entityUrl}
              target="_blank"
              className="w-fit text-black font-bold text-2xl underline decoration-transparent hover:decoration-current focus-visible:decoration-current focus-visible:outline-none"
            >
              <h1 id="hospital-name">{merchantName}</h1>
            </Link>
            <p className="text-[#666666] text-base font-medium whitespace-pre-line">{description}</p>
          </header>
          <nav className="flex flex-wrap flex-col lg:flex-row gap-3" aria-label="Hospital contact links">
            <Link
              className="relative inline-flex items-center gap-2 text-[#2D2D2D] underline before:absolute before:-inset-2 before:content-[''] before:rounded-sm"
              href={`tel:${merchant.telNo}`}
              target="_blank"
            >
              <IcCall className="shrink-0"/>
              <span>{merchant.telNo}</span>
            </Link>
            <Link
              className="relative inline-flex items-center gap-2 text-[#2D2D2D] underline before:absolute before:-inset-2 before:content-[''] before:rounded-sm"
              href={merchant.googleLink}
              target="_blank"
            >
              <IcLocation className="shrink-0"/>
              <span>{address}</span>
            </Link>
            <Link
              className="relative inline-flex items-center gap-2 text-[#2D2D2D] underline before:absolute before:-inset-2 before:content-[''] before:rounded-sm"
              href={entityUrl}
              target="_blank"
            >
              <IcHome className="shrink-0"/>
              <span>{entityUrl}</span>
            </Link>
          </nav>
        </div>
      </section>
    );
}
