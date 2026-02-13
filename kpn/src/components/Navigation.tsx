"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "우리 병원 무이자 조회" },
  { href: "/installments", label: "카드사별 혜택 안내" },
  { href: "/payment-guidebook", label: "개원가 결제 마스터 가이드" },
  { href: "/guide", label: "KPN 설치 가이드" },
  { href: "/koces", label: "KOCES 설치 가이드" },
  { href: "/contact", label: "고객센터" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="메인 네비게이션"
      className="flex justify-center border-b-2 border-[#dee2e6] mb-8"
    >
      <ul className="flex flex-wrap justify-center" role="list">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "block px-4 py-4 md:px-8 text-base md:text-lg font-medium transition-all duration-300 border-b-[3px] -mb-[2px] bg-transparent",
                  isActive
                    ? "text-primary border-primary font-bold"
                    : "text-[#666] border-transparent hover:text-primary"
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
