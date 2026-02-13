'use client';
import IconSearch from '@/assets/icons/ic-seach.svg';
import IconGlobal from '@/assets/icons/ic-global.svg';
import IconCartIn from '@/assets/icons/ic-cart-in.svg';
import IconCartOut from '@/assets/icons/ic-cart-out.svg';
import IconPerson from '@/assets/icons/ic-person.svg';
import SEYELogoBlack from '@/assets/icons/seye-logo-black.svg';
import * as Headless from '@headlessui/react';
import { Dropdown } from '@/app/component/atom/dropdown';
import clsx from 'clsx';
import { useLocalStore } from '@/app/libs/local-store';
import { Link, routing, usePathname, useRouter } from '@/i18n/routing';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { ReferralPointModule } from '@/app/component/module/referral-point.module';
import { Button, DialogTrigger, Modal, ModalOverlay } from 'react-aria-components';
import { SignOut } from '@/components/auth/sign-out';
import { useSession } from '@/utilities/auth-client';
import Image from 'next/image';
import { useState } from 'react';
import { SignInModalTrigger } from '@/components/auth/sign-in-modal-trigger';

function Search() {
  return (
    <Link href={'/categories'}>
      <IconSearch />
    </Link>
  );
}

function IntroductionDropdown() {
  const t = useTranslations('NavTop');
  const pathname = usePathname();
  return (
    <Dropdown>
      <Headless.MenuButton>
        <div
          className={clsx('text-xs lg:text-sm', {
            'font-bold': pathname.startsWith('/introduction'),
            'font-medium': !pathname.startsWith('/introduction'),
          })}
        >
          {t('introduction')}
        </div>
      </Headless.MenuButton>
      <Headless.MenuItems
        transition
        anchor="bottom end"
        className={clsx(
          '[--anchor-gap:10px] [--anchor-max-height:192px] data-[anchor~=end]:[--anchor-offset:10px]',
          'isolate w-max rounded-[10px] p-[6px]',
          'overflow-y-auto',
          'bg-gray-10',
          'supports-[grid-template-columns:subgrid]:grid',
          'transition data-[closed]:data-[leave]:opacity-0 data-[leave]:duration-100 data-[leave]:ease-in',
          'z-50',
        )}
      >
        <LinkMenuItem href="/introduction/brand-story" text={t('brandStory')} />
        <LinkMenuItem href="/introduction/staff" text={t('staff')} />
      </Headless.MenuItems>
    </Dropdown>
  );
}

function LinkMenuItem({ href, text }: { href: string; text: string }) {
  return (
    <Headless.MenuItem>
      <Link
        className={clsx(
          'cursor-pointer px-3 py-[6px]',
          'text-left text-[15px]/[24px] font-medium text-[#242426]',
          'data-[focus]:rounded-[10px] data-[focus]:bg-[rgb(204,204,204,0.1)] data-[focus]:backdrop-blur-[50px]',
          'col-span-full grid items-center supports-[grid-template-columns:subgrid]:grid-cols-subgrid',
        )}
        href={href}
      >
        {text}
      </Link>
    </Headless.MenuItem>
  );
}

function GlobalMenuItem({ text, locale }: { text: string; locale: (typeof routing.locales)[number] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const href = `${pathname}?${searchParams.toString()}`;

  return (
    <Headless.MenuItem>
      <button
        className={clsx(
          'cursor-pointer px-3 py-[6px]',
          'text-left text-[15px]/[24px] font-medium text-[#242426]',
          'data-[focus]:rounded-[10px] data-[focus]:bg-[rgb(204,204,204,0.1)] data-[focus]:backdrop-blur-[50px]',
          'col-span-full grid items-center supports-[grid-template-columns:subgrid]:grid-cols-subgrid',
        )}
        onClick={() => {
          router.replace(href, { locale, scroll: false });
        }}
      >
        {text}
      </button>
    </Headless.MenuItem>
  );
}

function Global() {
  return (
    <Dropdown>
      <Headless.MenuButton>
        <IconGlobal />
      </Headless.MenuButton>
      <Headless.MenuItems
        transition
        anchor="bottom end"
        className={clsx(
          '[--anchor-gap:10px] [--anchor-max-height:192px] data-[anchor~=end]:[--anchor-offset:10px]',
          'isolate w-max rounded-[10px] p-[6px]',
          'overflow-y-auto',
          'bg-gray-10',
          'supports-[grid-template-columns:subgrid]:grid',
          'transition data-[closed]:data-[leave]:opacity-0 data-[leave]:duration-100 data-[leave]:ease-in',
          'z-50',
        )}
      >
        <GlobalMenuItem text="🇰🇷 한국어" locale="ko" />
        <GlobalMenuItem text="🇺🇸 English" locale="en" />
        <GlobalMenuItem text="🇨🇳 中文" locale="zh" />
        <GlobalMenuItem text="🇯🇵 日本語" locale="ja" />
      </Headless.MenuItems>
    </Dropdown>
  );
}

function Cart() {
  const lang = useLocale();
  const cartProducts = useLocalStore((state) => state.cartProducts);
  const count = cartProducts.filter((product) => product.translations.find((e) => e.languageType === lang)).length;
  return (
    <div className="relative">
      {/*<IconCart />*/}
      <Link href={'/cart'}>
        {count === 0 ? (
          <IconCartOut />
        ) : (
          <>
            <IconCartIn className="fill-current text-black" />
            <div className="absolute right-0 top-px flex h-2.5 w-3 items-center justify-center text-[6px]/[10px] font-bold text-white">{count}</div>
          </>
        )}
      </Link>
    </div>
  );
}

function NavLink(props: { path: string; text: string }) {
  const pathname = usePathname();
  const classes = clsx('text-xs lg:text-sm', {
    'font-bold': props.path === '/' ? pathname === '/' : pathname.startsWith(props.path),
    'font-medium': props.path === '/' ? pathname !== '/' : !pathname.startsWith(props.path),
  });
  return (
    <Link className={classes} href={props.path}>
      {props.text}
    </Link>
  );
}

interface NavItemsProps {
  enableBlog?: boolean;
  phoneVerified?: boolean;
}

function NavItems({ enableBlog, phoneVerified }: NavItemsProps) {
  const t = useTranslations('NavTop');
  return (
    <>
      <NavLink path="/" text={t('home')} />
      <NavLink path="/events" text={t('event')} />
      <NavLink path="/categories" text={t('procedureGuide')} />
      {enableBlog && <NavLink path="/posts" text={t('blog')} />}
      <IntroductionDropdown />
      <NavLink path={phoneVerified ? '/appointments/upcoming' : '/login'} text={t('appointmentChange')} />
    </>
  );
}

function Me() {
  const sessionQuery = useSession();
  const isAuthenticated = Boolean(sessionQuery?.data?.user);
  const user = sessionQuery?.data?.user;
  const [isOpen, setIsOpen] = useState(false);
  if (!isAuthenticated) {
    return (
      <SignInModalTrigger className="flex size-6 items-center justify-center" ariaLabel="Open sign in menu">
        <IconPerson className="size-6 fill-current" />
      </SignInModalTrigger>
    );
  }

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button
        className={clsx('flex size-6 items-center justify-center', {
          'rounded-full ring-2 ring-orange-550': isOpen,
        })}
        aria-label="Open sign out menu"
      >
        {user?.image ? (
          <Image
            src={user.image}
            alt={user?.name ? `${user.name} profile` : 'Profile'}
            width={24}
            height={24}
            className="size-6 rounded-full object-cover"
          />
        ) : (
          <IconPerson className={clsx('size-6', { 'fill-current': !isOpen, 'fill-orange-550': isOpen })} />
        )}
      </Button>
      <ModalOverlay isDismissable className="fixed inset-0 z-50 flex items-center justify-center shadow-lg backdrop-blur-[1px]">
        <Modal className="flex items-center justify-center">
          <SignOut onSuccess={() => setIsOpen(false)} />
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}

interface NavTopProps {
  enableBlog?: boolean;
  phoneVerified?: boolean;
}

export function NavTop({ enableBlog, phoneVerified }: NavTopProps) {
  return (
    <>
      <ReferralPointModule />
      <div className="flex w-full flex-col">
        <div className="flex h-[60px] w-full items-center justify-between px-[24px] lg:px-[100px]">
          <Link href={'/'}>
            <SEYELogoBlack className="h-[22px] w-[110px]"></SEYELogoBlack>
          </Link>
          <div className="hidden justify-between gap-10 px-[10px] lg:flex">
            <NavItems enableBlog={enableBlog} phoneVerified={phoneVerified} />
          </div>
          <div className="flex justify-between gap-x-4 lg:gap-x-5">
            <Search />
            <Global />
            <Cart />
            <Me />
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5 px-[24px] py-[10px] lg:hidden">
          <NavItems enableBlog={enableBlog} phoneVerified={phoneVerified} />
        </div>
      </div>
    </>
  );
}
