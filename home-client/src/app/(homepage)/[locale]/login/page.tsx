import React from 'react';
import { LoginModule } from '@/app/component/module/login.module';

export default async function Page() {
  return (
    <div className="relative min-h-[calc(100vh-334px)] w-full bg-gray-10 lg:min-h-[calc(100vh-182px)] lg:pb-[60px]">
      <LoginModule></LoginModule>
    </div>
  );
}
