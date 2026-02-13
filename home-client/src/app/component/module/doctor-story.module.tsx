import Image from 'next/image';

type DoctorStoryProps = {
  webImgUrl: string;
  mobileImgUrl: string;
  position?: string;
  name: string;
  career?: string;
};

export function DoctorStoryModule(props: DoctorStoryProps) {
  return (
    <div className="flex">
      <Image className="block h-[368px] w-[173px] lg:hidden" src={props.mobileImgUrl} width={173} height={368} alt="Doctor Image" />
      <Image className="hidden lg:block lg:h-[515px] lg:w-[400px]" src={props.webImgUrl} width={400} height={515} alt="Doctor Image" />
      <div className="flex h-[368px] w-[172px] flex-col items-start justify-center gap-3 bg-gray-10 p-[15px] lg:h-[515px] lg:w-[400px] lg:gap-[15px] lg:p-[30px]">
        <div className="flex flex-col items-start lg:gap-0.5">
          <div className="text-xxs font-bold text-orange-550">{props.position ?? ''}</div>
          <div className="text-base font-bold text-black lg:text-2xl">{props.name}</div>
        </div>
        <div className="whitespace-pre-wrap break-keep text-xxs font-medium text-gray-40 lg:text-sm">{props.career ?? ''}</div>
      </div>
    </div>
  );
}
