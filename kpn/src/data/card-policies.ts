export interface CardPolicy {
  id: string;
  name: string;
  color: string;
  customerService: string;
  website: string;
}

export const cardPolicies: CardPolicy[] = [
  {
    id: "samsung",
    name: "삼성카드",
    color: "#0066b3",
    customerService: "1588-8700",
    website: "https://www.samsungcard.com",
  },
  {
    id: "hyundai",
    name: "현대카드",
    color: "#000000",
    customerService: "1577-6000",
    website: "https://www.hyundaicard.com",
  },
  {
    id: "kb",
    name: "KB국민카드",
    color: "#ffbc00",
    customerService: "1588-1688",
    website: "https://card.kbcard.com",
  },
  {
    id: "shinhan",
    name: "신한카드",
    color: "#0046ff",
    customerService: "1544-7000",
    website: "https://www.shinhancard.com",
  },
  {
    id: "lotte",
    name: "롯데카드",
    color: "#ed1c24",
    customerService: "1588-8100",
    website: "https://www.lottecard.co.kr",
  },
  {
    id: "bc",
    name: "BC카드",
    color: "#e4002b",
    customerService: "1588-4000",
    website: "https://www.bccard.com",
  },
  {
    id: "hana",
    name: "하나카드",
    color: "#009490",
    customerService: "1800-1111",
    website: "https://www.hanacard.co.kr",
  },
  {
    id: "woori",
    name: "우리카드",
    color: "#0072bc",
    customerService: "1588-9955",
    website: "https://pc.wooricard.com",
  },
  {
    id: "nh",
    name: "NH농협카드",
    color: "#00703c",
    customerService: "1644-4000",
    website: "https://card.nonghyup.com",
  },
];
