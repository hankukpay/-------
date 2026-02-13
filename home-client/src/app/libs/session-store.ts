import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type PopupVisibility = {
  visible: boolean | undefined;
};

type SessionState = {
  popupVisibility: Record<string, PopupVisibility>;
  referralCode: string | undefined;
  sourceURL: string | undefined;
  userAgent: string | undefined;
  referer: string | undefined;
  ip: string | undefined;
};

type SessionAction = {
  setPopupVisible: (popupKey: string, visible: boolean) => void;
  getPopupVisible: (popupKey: string) => boolean | undefined;
  setReferralCode: (referralCode: string) => void;
  setSourceURL: (sourceURL: string) => void;
  setUserAgent: (userAgent: string) => void;
  setReferer: (referer: string) => void;
  setIP: (ip: string) => void;
};

export const useSessionStore = create<SessionState & SessionAction>()(
  persist(
    immer((set, get) => ({
      popupVisibility: {},
      referralCode: undefined,
      sourceURL: undefined,
      userAgent: undefined,
      referer: undefined,
      ip: undefined,
      setPopupVisible: (popupKey, visible) => {
        set((state) => {
          if (!state.popupVisibility[popupKey]) {
            state.popupVisibility[popupKey] = { visible: false };
          }
          state.popupVisibility[popupKey].visible = visible;
        });
      },
      getPopupVisible: (popupKey) => {
        const state = get();
        return state.popupVisibility[popupKey]?.visible;
      },
      setReferralCode: (referralCode) => {
        set((state) => {
          state.referralCode = referralCode;
        });
      },
      setSourceURL: (sourceURL) => {
        set((state) => {
          state.sourceURL = sourceURL;
        });
      },
      setUserAgent: (userAgent) => {
        set((state) => {
          state.userAgent = userAgent;
        });
      },
      setReferer: (referer) => {
        set((state) => {
          state.referer = referer;
        });
      },
      setIP: (ip) => {
        set((state) => {
          state.ip = ip;
        });
      },
    })),
    {
      name: 'referral-point',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
