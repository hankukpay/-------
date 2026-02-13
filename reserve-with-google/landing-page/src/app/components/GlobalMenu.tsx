'use client';

import { Button, Menu, MenuItem, MenuTrigger, Popover } from 'react-aria-components';
import IcGlobal from '@/assets/icons/ic-global.svg';
import React from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useSearchParams } from 'next/navigation';

export function GlobalMenu() {
  return (
    <MenuTrigger>
      <Button className="relative inline-flex items-center justify-center cursor-pointer before:absolute before:-inset-2 before:content-[''] before:rounded-sm">
        <IcGlobal />
      </Button>
      <Popover placement="bottom right" className="bg-[#F7F7F7] transition p-[6px] rounded-[10px]">
        <Menu>
          <GlobalMenuItem text="🇰🇷 한국어" locale="ko" />
          <GlobalMenuItem text="🇺🇸 English" locale="en" />
          <GlobalMenuItem text="🇨🇳 中文" locale="zh" />
          <GlobalMenuItem text="🇯🇵 日本語" locale="ja" />
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

function GlobalMenuItem({ text, locale }: { text: string, locale: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const href = `${pathname}?${searchParams.toString()}`;
  const onAction = (locale: string) => {
    router.replace(href, { locale, scroll: false });
  };
  return (
    <MenuItem
      className="cursor-pointer px-3 py-[6px] text-[15px]/[24px] font-medium text-[#242426] data-[focused]:rounded-[10px] data-[focused]:bg-[rgb(204,204,204,0.1)] data-[focused]:backdrop-blur-[50px]"
      onAction={() => onAction(locale)}
    >
      {text}
    </MenuItem>);
}
