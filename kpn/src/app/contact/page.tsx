import type { Metadata } from "next";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ContactForm } from "@/components/ContactForm";
import { SafeHtml } from "@/components/SafeHtml";
import { faqItems } from "@/data/faq";
import { SUPPORT_PHONE } from "@/lib/constants";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "고객센터 - 기술지원 문의 및 자주 묻는 질문",
  description:
    "결제 단말기 오류, 무이자 할부 문의 등 궁금한 점을 빠르게 해결하세요. 전문 상담원의 전화 상담 및 1:1 온라인 문의가 가능합니다. 자주 묻는 질문(FAQ)에서 정확하고 빠른 답변을 찾아보세요.",
  openGraph: {
    title: "고객센터 - 기술지원 문의 및 자주 묻는 질문",
    description:
      "결제 단말기 오류, 무이자 할부 문의 등 궁금한 점을 빠르게 해결하세요. 전문 상담원의 전화 상담 및 1:1 온라인 문의가 가능합니다. 자주 묻는 질문(FAQ)에서 정확하고 빠른 답변을 찾아보세요.",
    url: "./",
    images: [
      {
        url: `${env.SITE_URL}/images/og/default.png`,
        width: 1200,
        height: 630,
        alt: "한국결제시스템 고객센터",
      },
    ],
  },
};

// Strip HTML tags for JSON-LD
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: stripHtml(item.answer),
    },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "홈",
      item: env.SITE_URL,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "고객센터",
      item: `${env.SITE_URL}/contact`,
    },
  ],
};

export default function ContactPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="contact-info-box">
        <div className="contact-icon" role="img" aria-label="고객지원">🎧</div>
        <h3 className="text-[1.75rem] font-medium mb-2">무엇을 도와드릴까요?</h3>
        <p className="mb-1 text-xl">
          <strong>기술지원 센터:</strong> {SUPPORT_PHONE}
        </p>
      </div>

      <h4 className="font-bold mb-3 ml-2 text-2xl" aria-label="자주 묻는 질문">
        <span role="img" aria-hidden="true">💬</span> 자주 묻는 질문 (FAQ)
      </h4>
      <Accordion type="single" collapsible defaultValue="faq-1" className="accordion-bootstrap mb-12">
        {faqItems.map((item) => (
          <AccordionItem key={item.id} value={item.id} className="accordion-item-bootstrap">
            <AccordionTrigger className="accordion-button-bootstrap hover:no-underline">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="accordion-body-bootstrap">
              <SafeHtml html={item.answer} />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <h4 className="font-bold mb-3 ml-2 text-2xl">
        <span role="img" aria-hidden="true">📧</span> 1:1 온라인 문의
      </h4>
      <ContactForm />
    </div>
  );
}
