import type { GuideStep } from "@/components/GuidePageLayout";
import type { DownloadLink } from "@/components/DownloadButtons";

export const kpnGuideSteps: GuideStep[] = [
  {
    title: "FDK 에이전트 실행 권한 확인",
    description:
      "FDK_Link 앱이 관리자 권한으로 실행되지 않아 발생하는 문제입니다.",
    steps: [
      "앱을 검색하여 우클릭 후 <strong>[관리자 권한으로 실행]</strong>을 클릭합니다.",
      "사용자 계정 컨트롤 알림창에서 <strong>[예]</strong>를 선택합니다.",
      "작업 표시줄 트레이 아이콘에서 앱 실행 여부를 확인합니다.",
    ],
    images: [
      { src: "/images/guide/kpn/step1-admin-run.jpg", caption: "관리자 권한 실행" },
      { src: "/images/guide/kpn/step1-uac-confirm.jpg", caption: "알림창 '예' 클릭" },
      { src: "/images/guide/kpn/step1-tray-icon.jpg", caption: "트레이 아이콘 확인" },
    ],
    imageLayout: "row",
  },
  {
    title: "장치 관리자 - 포트(COM1) 설정",
    description:
      "장치 관리자에서 연결된 장치의 속성에 들어가 COM 포트 번호를 확인합니다.",
    steps: [
      "윈도우 검색창에 '장치 관리자'를 입력하여 실행합니다.",
      "[USB Serial Port] 더블 클릭 → <strong>[포트 설정] 탭 → [고급]</strong> 클릭",
      "COM 포트 번호를 <strong>[COM1]</strong>로 변경하고 확인을 누릅니다.",
    ],
    images: [
      { src: "/images/guide/kpn/step2-device-manager.jpg", caption: "장치 관리자 목록" },
      { src: "/images/guide/kpn/step2-port-settings.jpg", caption: "포트 설정 탭" },
      { src: "/images/guide/kpn/step2-advanced.jpg", caption: "고급 설정 화면" },
    ],
  },
  {
    title: "닥터팔레트 - 단말기 설정",
    description: "프로그램 내 수납 설정이 올바르게 되어 있는지 확인합니다.",
    steps: [
      "닥터팔레트 수납 설정 메뉴 진입",
      "단말기 목록에서 <strong>[한국결제네트워크]</strong> 선택 후 저장",
    ],
    images: [
      { src: "/images/guide/kpn/step3-drpalette.jpg", caption: "닥터팔레트 설정 화면" },
    ],
  },
  {
    title: "전용선 파손 확인 (하드웨어)",
    description: "케이블의 물리적 파손 여부를 확인합니다.",
    steps: [
      "USB 전용선 연결 부위 꺾임 확인",
      "내부 전선 노출 시 케이블 교체 필요",
    ],
    images: [
      { src: "/images/guide/kpn/step4-cable-damage1.jpg", caption: "파손 부위 확인 1" },
      { src: "/images/guide/kpn/step4-cable-damage2.jpg", caption: "파손 부위 확인 2" },
    ],
    imageLayout: "row",
  },
];

export const kpnDownloadLinks: DownloadLink[] = [
  {
    label: "💾 KPN 에이전트 설치파일",
    href: "/downloads/kpn-agent.zip",
  },
  {
    label: "⚙️ USB Serial Port 드라이버 설치파일",
    href: "/downloads/usb-serial-driver.zip",
    variant: "secondary",
  },
];
