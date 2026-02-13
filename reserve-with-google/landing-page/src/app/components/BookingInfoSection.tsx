'use client';

interface BookingInfoSectionProps {
  title: string;
  children: React.ReactNode;
}

export function BookingInfoSection({ title, children }: BookingInfoSectionProps) {
  return (
    <div className="max-w-[800px] flex-grow w-full bg-white p-[30px] pb-10">
      <div className="flex lg:max-w-[740px] flex-col items-center gap-6">
        <div className="flex w-full justify-start">
          <p className="text-xl font-bold">{title}</p>
        </div>
        <div className="w-full flex flex-col">
          {children}
        </div>
      </div>
    </div>
  );
}
