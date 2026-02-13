import type { GuideStep } from "@/components/GuidePageLayout";
import type { DownloadLink } from "@/components/DownloadButtons";

export const kocesGuideSteps: GuideStep[] = [
  {
    title: "KOCES 에이전트 실행 상태 확인",
    description:
      "바탕화면 우측 하단 트레이 아이콘에서 KOCES 에이전트가 실행 중인지 확인합니다.",
    steps: [
      "작업 표시줄 트레이(시계 옆)에 <strong>'KocseWebService' 로고 아이콘</strong>이 있는지 확인합니다.",
      "아이콘이 없다면 앱을 검색하여 <strong>[KocseWebService]</strong>를 우클릭하여 <strong>[관리자 권한으로 실행]</strong>해 주세요.",
    ],
    images: [
      {
        src: "/images/guide/koces/step1-tray-icon.jpg",
        caption: "트레이 아이콘 확인",
      },
    ],
  },
  {
    title: "장치 관리자 포트(COM) 확인",
    description:
      "PC가 단말기를 올바르게 인식하고 있는지 포트 번호를 확인합니다.",
    steps: [
      "<strong>[장치 관리자]</strong> 실행 후 '포트(COM & LPT)' 항목을 클릭합니다.",
      "KOCES 장치(또는 USB Serial Port)가 잡혀있는 <strong>COM 포트 번호</strong>를 확인합니다.",
      "KOCES 에이전트 환경설정에서 해당 포트 번호와 동일하게 설정되어 있는지 확인합니다.",
    ],
    images: [
      {
        src: "/images/guide/koces/step2-device-manager.jpg",
        caption: "장치 관리자 목록",
      },
      {
        src: "/images/guide/koces/step2-port-settings.jpg",
        caption: "포트 확인",
      },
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
      {
        src: "/images/guide/koces/step3-drpalette.jpg",
        caption: "닥터팔레트 설정 화면",
      },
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
      { src: "/images/guide/koces/step4-cable-damage1.jpg", caption: "파손 부위 확인 1" },
      { src: "/images/guide/koces/step4-cable-damage2.jpg", caption: "파손 부위 확인 2" },
    ],
    imageLayout: "row",
  },
];

export const kocesDownloadLinks: DownloadLink[] = [
  {
    label: "💾 KOCES 에이전트 설치파일",
    href: "/downloads/koces-agent.zip",
  },
  {
    label: "⚙️ USB Serial Port 드라이버 설치파일",
    href: "/downloads/usb-serial-driver.zip",
    variant: "secondary",
  },
];
