import { GuideCard } from "./GuideCard";
import { DownloadButtons, type DownloadLink } from "./DownloadButtons";

export interface GuideStep {
  title: string;
  description: string;
  steps: string[];
  images?: { src?: string; caption: string }[];
  imageLayout?: "row" | "column";
}

interface GuidePageLayoutProps {
  alertMessage: string;
  guideSteps: GuideStep[];
  downloadTitle: string;
  downloadLinks: DownloadLink[];
}

export function GuidePageLayout({
  alertMessage,
  guideSteps,
  downloadTitle,
  downloadLinks,
}: GuidePageLayoutProps) {
  return (
    <div>
      <div className="bg-[#cfe2ff] border border-[#b6d4fe] text-[#084298] rounded-md p-4 mb-6 text-center">
        {alertMessage}
      </div>

      {guideSteps.map((step, index) => (
        <GuideCard key={index} stepNumber={index + 1} data={step} />
      ))}

      <section className="text-center py-8">
        <h3 className="text-xl font-bold text-primary mb-3">{downloadTitle}</h3>
        <p className="mb-6 text-[#6c757d]">
          문제 해결이 되지 않거나 재설치가 필요한 경우 아래 파일을
          다운로드하세요.
        </p>

        <DownloadButtons links={downloadLinks} />

        <p className="text-sm text-[#6c757d] mt-3">
          * 다운로드가 시작되지 않으면 우클릭 후 &apos;다른 이름으로 링크
          저장&apos;을 선택하세요.
        </p>
      </section>
    </div>
  );
}
