import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center text-center px-4">
      <div className="bg-white p-10 rounded-[15px] shadow-card max-w-md w-full border border-black/5">
        <div className="text-6xl mb-4">404</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          페이지를 찾을 수 없습니다
        </h2>
        <p className="text-gray-600 mb-6">
          요청하신 페이지가 존재하지 않거나
          <br />
          이동되었을 수 있습니다.
        </p>
        <div className="flex gap-3 justify-center">
          <Button asChild className="bg-primary hover:bg-[#004494]">
            <Link href="/">홈으로 이동</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">문의하기</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
