import Image from 'next/image';

type SeyeStoryProps = {
  webImgUrl: string;
  mobileImgUrl: string;
  description?: string;
  description_small?: string;
};

export function SeyeStoryModule(props: SeyeStoryProps) {
  return (
    <div className="flex w-[345px] flex-col items-center lg:w-[800px]">
      <Image className="block h-[240px] lg:hidden" src={props.mobileImgUrl} width={345} height={240} alt="SeyeStoryImage" />
      <Image className="hidden h-[535px] lg:block" src={props.webImgUrl} width={800} height={535} alt="SeyeStoryImage" />
      {props.description && (
        <div className="flex flex-col items-center justify-center gap-5 bg-white px-10 pb-[53px] pt-[43px] lg:py-20">
          <div className="whitespace-pre-wrap text-center text-xl/[1.5rem] font-bold text-black lg:text-4xl/[2.685rem] lg:font-semibold">
            {props.description}
          </div>
          {props.description_small && (
            <div className="whitespace-pre-wrap text-center text-xxs font-medium text-gray-40 lg:text-sm">{props.description_small}</div>
          )}
        </div>
      )}
    </div>
  );
}
