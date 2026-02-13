import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getProductsByIds } from '@/app/libs/action/product.actions';
import * as _ from 'lodash';

type LocalState = {
  cartProducts: ProductModel[];
};

type LocalAction = {
  setCartProducts: (products: ProductModel[]) => void;
  removeCartProduct: (product: ProductModel) => void;
  removeCartProductsByIds: (ids: number[]) => void;
  syncCartProducts: () => void;
  clearCartProducts: () => void;
};

export const useLocalStore = create<LocalState & LocalAction>()(
  persist(
    immer((set, get) => ({
      cartProducts: [],
      setCartProducts: (products) => {
        const CONSULT_CODE = 'XX00001';

        // 전체 상품이 2개 이상일 때, XX로 시작하는 예약 상품은 상담(XX00001)을 제외하고 필터링
        const finalProducts =
          products.length >= 2
            ? products.filter((p) => !p.code?.startsWith('XX') || p.code === CONSULT_CODE)
            : products;

        set((state) => {
          state.cartProducts = finalProducts;
        });
      },
      removeCartProduct: (product) => {
        set((state) => {
          state.cartProducts = state.cartProducts.filter((p) => p.id !== product.id);
        });
      },
      removeCartProductsByIds: (ids) => {
        set((state) => {
          state.cartProducts = state.cartProducts.filter((p) => !ids.includes(p.id));
        });
      },
      clearCartProducts: () => {
        set((state) => {
          state.cartProducts = [];
        });
      },
      syncCartProducts: async () => {
        const cartProducts = get().cartProducts;
        if (!_.isEmpty(cartProducts)) {
          const ids = _.uniq(cartProducts.map((p) => p.id));
          const products = await getProductsByIds(ids);
          set((state) => {
            state.cartProducts = products;
          });
        }
      },
    })),
    {
      name: 'cart-products',
    },
  ),
);

type PopupDismissalInfo = {
  dismissedUntil: Date | undefined;
};

type LocalPopupState = {
  popupDismissals: Record<string, PopupDismissalInfo>;
};

type LocalPopupAction = {
  setPopupDismissedUntil: (popupKey: string, date: Date) => void;
  getPopupDismissedUntil: (popupKey: string) => Date | undefined;
};

export const useLocalPopupStore = create<LocalPopupState & LocalPopupAction>()(
  persist(
    immer((set, get) => ({
      popupDismissals: {},
      setPopupDismissedUntil: (popupKey, date) => {
        set((state) => {
          if (!state.popupDismissals[popupKey]) {
            state.popupDismissals[popupKey] = { dismissedUntil: undefined };
          }
          state.popupDismissals[popupKey].dismissedUntil = date;
        });
      },
      getPopupDismissedUntil: (popupKey) => {
        const state = get();
        return state.popupDismissals[popupKey]?.dismissedUntil;
      },
    })),
    {
      name: 'pop-up',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
