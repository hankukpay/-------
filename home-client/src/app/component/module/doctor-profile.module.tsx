import Image from 'next/image';

type DoctorProfileProps = {
  webImgUrl: string;
  mobileImgUrl: string;
  position?: string;
  name: string;
  career?: string;
};

export function DoctorProfileModule(props: DoctorProfileProps) {
  return (
    <div className="flex w-[168px] flex-col lg:w-[260px]">
      <Image className="block h-[198px] lg:hidden" src={props.mobileImgUrl} width={168} height={198} alt="Doctor Image" />
      <Image className="hidden h-[368px] lg:block" src={props.webImgUrl} width={260} height={368} alt="Doctor Image" />
      <div className="flex grow flex-col items-start gap-[15px] bg-gray-10 p-3 lg:px-5 lg:py-4">
        <div className="flex flex-col items-start gap-0.5">
          <div className="text-xxs font-bold text-orange-550">{props.position ?? ''}</div>
          <div className="text-base font-bold text-black lg:text-2xl">{props.name}</div>
        </div>
        <div className="whitespace-pre-wrap text-xxs font-medium text-gray-40 lg:text-sm">{props.career ?? ''}</div>
      </div>
    </div>
  );
}
