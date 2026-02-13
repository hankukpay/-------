'use client';
import { useSessionStore } from '@/app/libs/session-store';
import { useLocalPopupStore } from '@/app/libs/local-store';
import { PopupBaseModule } from './popup-base.module';
import { NowUtc } from '@/app/libs/utils';
import { useLocale } from 'next-intl';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

// dayjs 플러그인 설정
dayjs.extend(utc);
dayjs.extend(timezone);

import React, { useEffect } from 'react';

// 컴포넌트 props 타입 정의
type CombinedPopupModuleProps = {
  popupRedirects: PopupRedirectModel[];
}

export function CombinedPopupModule({ popupRedirects = [] }: CombinedPopupModuleProps) {
  // 팝업 스토어 액션
  const setPopupDismissedUntil = useLocalPopupStore((state) => state.setPopupDismissedUntil);
  const getPopupDismissedUntil = useLocalPopupStore((state) => state.getPopupDismissedUntil);
  
  // 세션 스토어 액션
  const setPopupVisible = useSessionStore((state) => state.setPopupVisible);
  
  // 현재 로케일 가져오기
  const lang = useLocale();
  
  // 현재 한국 시간 기준으로 종료되지 않은 팝업만 필터링 - useMemo로 최적화
  const activePopups = React.useMemo(() => {
    const now = dayjs().tz('Asia/Seoul');
    return popupRedirects.filter(popup => {
      // 종료일이 없으면 항상 활성화
      if (!popup.endDate) return true;
      
      // 종료일이 있으면 현재 한국 시간과 비교
      const endDate = dayjs.tz(`${popup.endDate} 23:59:59`, 'Asia/Seoul');
      return now.isBefore(endDate);
    });
  }, [popupRedirects]);
  
  // 세션 스토어에서 팝업 가시성 상태 가져오기
  const popupVisibility = useSessionStore((state) => state.popupVisibility);
  
  // 팝업 상태 가져오기
  const popupStates = activePopups.map(popup => ({
    popup,
    visible: popupVisibility[popup.uniqueKey]?.visible,
    dismissedUntil: getPopupDismissedUntil(popup.uniqueKey)
  }));
  
  // 컴포넌트 마운트 시 팝업 초기화 - 의존성 배열에서 activePopups 제거
  useEffect(() => {
    // 팝업 가시성 초기화 - 현재 활성화된 팝업 목록 캡처
    const currentActivePopups = [...activePopups];
    
    currentActivePopups.forEach(popup => {
      const dismissedUntil = getPopupDismissedUntil(popup.uniqueKey);
      const shouldShow = dismissedUntil === undefined || NowUtc().isAfter(dayjs.utc(dismissedUntil));
      
      // 팝업이 표시되어야 하는 경우에만 visible을 true로 설정
      if (shouldShow) {
        setPopupVisible(popup.uniqueKey, true);
      }
    });
    
    return () => {
      // 컴포넌트 언마운트 시 팝업 상태 정리
      currentActivePopups.forEach(popup => {
        setPopupVisible(popup.uniqueKey, false);
      });
    };
  }, [activePopups, setPopupVisible, getPopupDismissedUntil]);

  // 팝업이 하나도 없으면 아무것도 렌더링하지 않음
  if (activePopups.length === 0) {
    return null;
  }

  return (
    <>
      {popupStates.map((state, index) => {
        // 이전 팝업이 표시되지 않을 때만 다음 팝업이 첫 번째로 표시됨
        let order: 'first' | 'second' = 'first';
        
        if (index > 0) {
          const prevPopup = popupStates[index - 1];
          const isPrevPopupDismissed = prevPopup.dismissedUntil === undefined || 
                                      NowUtc().isAfter(dayjs.utc(prevPopup.dismissedUntil));
          
          order = isPrevPopupDismissed ? 'second' : 'first';
        }
        
        // 현재 로케일에 맞는 이미지 URL을 사용, 없으면 영어 이미지로 폴백
        const imageUrl = state.popup.imageUrls[lang as keyof PopupImageUrls] || state.popup.imageUrls.ko;
        
        return (
          <PopupBaseModule
            key={state.popup.uniqueKey}
            popupKey={state.popup.uniqueKey}
            isVisible={state.visible}
            setVisible={(visible) => setPopupVisible(state.popup.uniqueKey, visible)}
            dismissedUntil={state.dismissedUntil}
            setDismissedUntil={(date) => setPopupDismissedUntil(state.popup.uniqueKey, date)}
            order={order}
            imageUrl={imageUrl}
            redirectUrl={state.popup.redirectUrl}
          />
        );
      })}
    </>
  );
}
