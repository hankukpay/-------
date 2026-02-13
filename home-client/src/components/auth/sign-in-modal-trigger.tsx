'use client';

import type { ReactNode } from 'react';
import { Button, DialogTrigger, Modal, ModalOverlay } from 'react-aria-components';
import { SignIn } from '@/components/auth/sign-in';
import { useCallbackUrl } from '@/hooks/use-callback-url';
import { cn } from '@/utilities/cn';

type SignInModalTriggerProps = {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
};

export function SignInModalTrigger({
  children,
  className,
  ariaLabel = 'Open sign in menu',
}: SignInModalTriggerProps) {
  const callbackUrl = useCallbackUrl();

  return (
    <DialogTrigger>
      <Button className={cn('focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500', className)} aria-label={ariaLabel}>
        {children}
      </Button>
      <ModalOverlay isDismissable className="fixed inset-0 z-50 flex items-center justify-center shadow-lg backdrop-blur-[1px]">
        <Modal className="flex items-center justify-center">
          <SignIn callbackUrl={callbackUrl} />
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}

