'use client';

import SEYELogoBlack from '@/assets/icons/seye-logo-black.svg';
import GoogleIcon from '@/assets/icons/ic-google-logo.svg';
import KakaoIcon from '@/assets/icons/ic-kakaotalk-logo.svg';
import LineIcon from '@/assets/icons/ic-line-logo.svg';
import FacebookIcon from '@/assets/icons/ic-facebook-logo.svg';
import { signIn } from '@/utilities/auth-client';
import { useState } from 'react';

interface SignInProps {
  callbackUrl?: string;
}

export function SignIn({ callbackUrl }: SignInProps) {
  const [loading, setLoading] = useState(false);
  return (
    <div className="w-[300px] sm:w-[480px]">
      <div className="border border-black bg-white px-6 py-12 shadow-xl sm:px-12">
        <SEYELogoBlack className="mx-auto h-10 w-auto"></SEYELogoBlack>

        <div className="mt-10 w-full border-t border-black" />

        <div className="mt-6 grid grid-flow-row gap-4">
          <button
            disabled={loading}
            onClick={async () => {
              await signIn.social(
                {
                  provider: 'google',
                  callbackURL: callbackUrl,
                },
                {
                  onRequest: () => { setLoading(true); },
                  onResponse: () => { setLoading(false); },
                },
              );
            }}
            className="flex w-full items-center justify-center gap-3 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-black hover:enabled:bg-gray-200 focus-visible:ring-transparent disabled:opacity-50"
          >
            <GoogleIcon aria-hidden="true" className="size-5" />
            <span className="text-sm/6 font-semibold">Sign in with Google</span>
          </button>
          {/*TODO Kakao, Line, Wechat*/}
          <button
            disabled={true}
            className="flex w-full items-center justify-center gap-3 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-black hover:enabled:bg-gray-200 focus-visible:ring-transparent disabled:opacity-50"
          >
            <KakaoIcon aria-hidden="true" className="size-5" />
            {/*<span className="text-sm/6 font-semibold">Sign in with Kakao</span>*/}
            <span className="text-sm/6 font-bold">Planned</span>
          </button>
          <button
            disabled={true}
            className="flex w-full items-center justify-center gap-3 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-black hover:enabled:bg-gray-200 focus-visible:ring-transparent disabled:opacity-50"
          >
            <LineIcon aria-hidden="true" className="size-5" />
            {/*<span className="text-sm/6 font-semibold">Sign in with Line</span>*/}
            <span className="text-sm/6 font-bold">Planned</span>
          </button>
          <button
            disabled={true}
            className="flex w-full items-center justify-center gap-3 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-black hover:enabled:bg-gray-200 focus-visible:ring-transparent disabled:opacity-50"
          >
            <FacebookIcon aria-hidden="true" className="size-5" />
            {/*<span className="text-sm/6 font-semibold">Sign in with Facebook</span>*/}
            <span className="text-sm/6 font-bold">Planned</span>
          </button>
        </div>
      </div>
    </div>
  );
}
