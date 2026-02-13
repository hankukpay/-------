import Image from 'next/image';

type BrandStoryProps = {
  webImgUrl: string;
  mobileImgUrl: string;
  description: string;
};

export function BrandStoryModule(props: BrandStoryProps) {
  return (
    <div className="flex w-[345px] flex-col items-center lg:w-[800px]">
      <Image className="block h-[200px] lg:hidden" src={props.mobileImgUrl} width={345} height={200} alt="BrandStoryImage" />
      <Image className="hidden h-[535px] lg:block" src={props.webImgUrl} width={800} height={535} alt="BrandStoryImage" />
      <div className="flex flex-col items-center justify-center bg-white px-10 pb-[53px] pt-[43px] lg:py-20">
        <div className="whitespace-pre-wrap text-center text-xl/[1.5rem] font-bold text-black lg:text-4xl/[2.685rem] lg:font-semibold">
          {props.description}
        </div>
      </div>
    </div>
  );
}
