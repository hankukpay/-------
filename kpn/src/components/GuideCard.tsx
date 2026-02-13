import Image from "next/image";
import { SafeInlineHtml } from "@/components/SafeHtml";

interface GuideStep {
  title: string;
  description: string;
  steps: string[];
  images?: { src?: string; caption: string }[];
  imageLayout?: "row" | "column";
}

interface GuideCardProps {
  stepNumber: number;
  data: GuideStep;
}

export function GuideCard({ stepNumber, data }: GuideCardProps) {
  return (
    <section className="bg-white rounded-xl shadow-card mb-8 overflow-hidden border border-black/10">
      <div className="bg-[#e9ecef] py-4 px-6 border-b border-[#ddd] flex items-center">
        <span className="bg-primary text-white px-2.5 py-1 rounded-md text-sm font-bold mr-3">
          STEP {stepNumber}
        </span>
        <h3 className="text-[1.2rem] font-bold m-0">{data.title}</h3>
      </div>
      <div className="p-6">
        <p className="mb-4">{data.description}</p>
        <ul className="list-none p-0 mb-6 space-y-3">
          {data.steps.map((step, index) => (
            <SafeInlineHtml
              key={index}
              html={step}
              className="pl-4 border-l-4 border-primary"
            />
          ))}
        </ul>
        {data.images && data.images.length > 0 && (
          <div
            className={`flex gap-4 mt-4 ${data.imageLayout === "row" ? "flex-col sm:flex-row sm:flex-wrap" : "flex-col"}`}
          >
            {data.images.map((image, index) => (
              <div
                key={index}
                className={`bg-[#fafafa] rounded-lg border border-[#eee] py-4 px-4 text-center flex flex-col justify-center items-center ${data.imageLayout === "row" ? "sm:flex-1 sm:min-w-[180px]" : ""}`}
              >
                {image.src ? (
                  <Image
                    src={image.src}
                    alt={image.caption}
                    width={800}
                    height={600}
                    className="max-w-full h-auto rounded-md mb-2.5"
                    sizes="(max-width: 768px) 100vw, 600px"
                  />
                ) : (
                  <div className="w-16 h-16 bg-[#ddd] rounded-full mb-2.5" />
                )}
                <span className="text-sm text-[#666] mt-2.5">
                  {image.caption}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
