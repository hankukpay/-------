export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    id: "faq-1",
    question: "Q1. 부가가치세 자료 요청은 어떻게 하나요?",
    answer: `<strong>010-8251-4987</strong>로 받으실 이메일 주소를 문자로 남겨주세요. 확인 후 발송해 드립니다.<br>
<span style="color: #dc3545; font-size: 0.875em;">(참고: 과세/비과세 분리 자료는 팩스(FAX) 전송이 불가하므로 반드시 이메일을 이용해 주세요.)</span>`,
  },
  {
    id: "faq-2",
    question: "Q2. 결제 취소가 안 될 때는 어떻게 하나요?",
    answer: `<ul style="margin: 0; padding-left: 1.5rem;">
<li>고액 결제 건의 경우, 보안상 단말기 즉시 취소가 제한될 수 있으니 해당 카드사 고객센터로 직접 문의해 주셔야 합니다.</li>
<li style="margin-top: 0.5rem;">또한, <strong>각종 페이(간편결제)</strong>는 실물 카드가 아닌 결제하셨던 앱(App)을 구동하여 단말기에 대주셔야 취소 처리가 가능합니다.</li>
</ul>`,
  },
  {
    id: "faq-3",
    question:
      "Q3. 카카오페이, 토스페이, 제로페이 등은 별도 가맹점 신청이 필요한가요?",
    answer: `<p><strong>삼성페이, 애플페이, 네이버페이</strong>는 별도 신청 없이 단말기에서 즉시 결제가 가능합니다.</p>
<p style="margin-bottom: 0;">단, <strong>카카오페이, 토스페이, 제로페이, 지역화폐</strong>는 별도로 가맹점 신청을 완료해 주셔야 결제가 가능합니다.</p>`,
  },
  {
    id: "faq-4",
    question: "Q4. 가맹점 신청시 필수서류",
    answer: `<h5 style="font-weight: 700; color: #0056b3; margin-bottom: 0.75rem;">병/의원 카드단말기 가맹점 신청 서류</h5>
<p style="color: #6c757d; margin-bottom: 1rem;">원활한 카드사 심사를 위해 아래 서류를 준비하여 문자(또는 팩스)로 전송 부탁드립니다.</p>

<div style="background-color: #f8f9fa; padding: 1rem; border-radius: 0.5rem; margin-bottom: 0.75rem;">
<h6 style="font-weight: 700; margin-bottom: 0.5rem;">1. 개인 병원 (개인사업자)</h6>
<p style="font-size: 0.875em; color: #6c757d; margin-bottom: 0.5rem;">대부분의 동네 의원, 치과, 한의원 등이 해당됩니다.</p>
<ul style="font-size: 0.875em; padding-left: 1.25rem; margin: 0;">
<li>사업자등록증 사본 1부</li>
<li>대표 원장님 신분증 (앞면)</li>
<li>입금 받으실 통장 사본 (대표자 명의)</li>
<li>의료기관 개설신고필증 (필수)</li>
<li>병원 간판 사진 2장</li>
<li>병원 내부 사진 2장</li>
<li>병원 전화번호 / 병원 이메일 주소</li>
<li style="color: #dc3545;">※ 공동대표(공동원장)일 경우: 공동대표 전원의 신분증이 필요합니다.</li>
</ul>
</div>

<div style="background-color: #f8f9fa; padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem;">
<h6 style="font-weight: 700; margin-bottom: 0.5rem;">2. 의료법인 / 병원 (법인사업자)</h6>
<p style="font-size: 0.875em; color: #6c757d; margin-bottom: 0.5rem;">서류의 유효기간(발급일 3개월 이내)을 꼭 확인해 주세요.</p>
<ul style="font-size: 0.875em; padding-left: 1.25rem; margin: 0;">
<li>사업자등록증 사본 1부</li>
<li>법인 등기부등본 (말소사항 포함 / 3개월 이내)</li>
<li>법인 인감증명서 (3개월 이내)</li>
<li>주주 명부 (3개월 이내)</li>
<li>대표자 신분증 / 법인 통장 사본</li>
<li>의료기관 개설신고필증</li>
<li>병원 간판 사진 2장 / 병원 내부 사진 2장</li>
<li>병원 전화번호 / 병원 이메일 주소</li>
<li style="color: #dc3545;">※ 공동대표(공동원장)일 경우: 공동대표 전원의 신분증이 필요합니다.</li>
</ul>
</div>

<h6 style="font-weight: 700; margin-bottom: 0.5rem;">병원 필수 사진 가이드</h6>
<p style="font-size: 0.875em; color: #6c757d; margin-bottom: 0.5rem;">심사 승인을 위해 병원의 실체가 명확히 확인되어야 합니다.</p>
<ul style="font-size: 0.875em; padding-left: 1.25rem; margin-bottom: 1rem;">
<li><strong>외부 간판:</strong> 병원 상호가 보이는 외부 간판 또는 건물 층별 안내판</li>
<li><strong>접수대(데스크):</strong> 고객 접수가 이루어지는 안내 데스크 전경</li>
<li><strong>진료실/내부:</strong> 진료실 내부 또는 의료 기기가 비치된 공간</li>
</ul>

<div style="background-color: #cfe2ff; padding: 1rem; border-radius: 0.5rem; border: 0;">
<h6 style="font-weight: 700; margin-bottom: 0.5rem;">서류 보내주실 곳</h6>
<p style="font-size: 0.875em; margin-bottom: 0.5rem;">준비된 서류는 사진을 찍어 아래 번호 혹은 이메일로 보내주시면 즉시 접수됩니다.</p>
<hr style="margin: 0.5rem 0;">
<p style="margin-bottom: 0.25rem;"><strong>담당자 직통 :</strong> 010-8251-4987</p>
<p style="margin-bottom: 0;"><strong>이메일 주소 :</strong> info@hankukpay.com</p>
</div>`,
  },
];
