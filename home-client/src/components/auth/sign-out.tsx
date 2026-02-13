'use client';

import SEYELogoBlack from '@/assets/icons/seye-logo-black.svg';
import { signOut } from '@/utilities/auth-client';
import { useState } from 'react';

interface SignOutProps {
  onSuccess?: () => void;
}

export function SignOut({ onSuccess }: SignOutProps) {
  const [loading, setLoading] = useState(false);

  return (
    <div className="w-[300px] sm:w-[480px]">
      <div className="border border-black bg-white px-6 py-12 shadow-xl sm:px-12">
        <SEYELogoBlack className="mx-auto h-10 w-auto"></SEYELogoBlack>

        <div className="mt-10 w-full border-t border-black" />

        <p className="mt-6 text-center text-sm font-semibold text-gray-900">
          Sign out of your account?
        </p>

        <div className="mt-6 grid grid-flow-row gap-4">
          <button
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                await signOut({
                  fetchOptions: {
                    onSuccess,
                  },
                });
              } catch (error) {
                console.error(error);
              } finally {
                setLoading(false);
              }
            }}
            className="flex w-full items-center justify-center gap-3 bg-black px-3 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-black hover:enabled:bg-gray-900 focus-visible:ring-transparent disabled:opacity-50"
          >
            <span className="text-sm/6 font-semibold">Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
