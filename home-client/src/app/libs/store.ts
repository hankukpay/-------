import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import dayjs from 'dayjs';
import * as _ from 'lodash';
import { IsInRange } from '@/app/libs/utils';
import { DateValue } from 'react-aria-components';
import { SuggestionWord } from '@/app/libs/action/suggest.actions';
import { getScheduleDaySlotsByYearMonth, getScheduleTimeSlotsByDate } from '@/app/libs/action/schedule.actions';
import { cancelAppointment, updateAppointment } from '@/app/libs/action/appointment.actions';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const KST_TIME_ZONE = 'Asia/Seoul';

const formatKstYearMonth = (date: Date) => dayjs(date).tz(KST_TIME_ZONE).format('YYYY-MM');
const formatKstDate = (date: Date) => dayjs(date).tz(KST_TIME_ZONE).format('YYYY-MM-DD');
const formatDateValue = (date: DateValue) =>
  `${date.year}-${date.month.toString().padStart(2, '0')}-${date.day.toString().padStart(2, '0')}`;
// 동의 관련 상태를 객체로 그룹화
export type ConsentState = {
  personalInformation: boolean;
  adult: boolean;
  event: boolean;
  sleepAnesthesia: boolean;
};

type State = {
  searchWord: string | undefined;
  subCategories: SubCategoryProductsModel[];
  selectedAppointment: AppointmentModel | undefined;
  selectedMainCategoryId: number | undefined;
  searchedProducts: ProductModel[];
  selectedProducts: ProductModel[];
  schedule: ScheduleModel | undefined;
  calenderSelectedDate: Date | undefined;
  calendarSelectedTime: string | undefined;
  availableDateList: string[];
  availableTimeList: string[];
  currentDateFetchKey: string | undefined;
  currentTimeFetchKey: string | undefined;
  isLoadingAvailableDates: boolean;
  isLoadingAvailableTimes: boolean;
  cartProducts: ProductModel[];
  name: string | undefined;
  email: string | undefined;
  birthDate: string | undefined;
  mobile: string | undefined;
  countryCode: string | undefined;
  verifyCode: string | undefined;
  verification: VerificationModel | undefined;
  consents: ConsentState;
  isInValidConsent: boolean;
  isInValidDate: boolean;
  isInValidTime: boolean;
  error: string | undefined;
  requestDetails: string | undefined;
  suggestionWord: string | undefined;
  upcomingAppointments: AppointmentModel[];
  upcomingAppointment: AppointmentModel | undefined;
  invalidEmail: boolean;
  invalidBirth: boolean;
};

type Action = {
  setSearchWord: (searchWord: string) => void;
  setSelectedAppointment: (appointment: AppointmentModel) => void;
  setSelectedMainCategoryId: (id: number) => void;
  setSubCategories: (subCategories: SubCategoryProductsModel[]) => void;
  setSearchedProducts: (products: ProductModel[]) => void;
  setSelectedProducts: (products: ProductModel[]) => void;
  removeSelectedProduct: (product: ProductModel) => void;
  addSelectedProduct: (product: ProductModel) => void;
  setName: (name: string | undefined) => void;
  setEmail: (email: string | undefined) => void;
  setBirthDate: (birthDate: string | undefined) => void;
  setMobile: (mobile: string | undefined) => void;
  setCountryCode: (countryCode: string) => void;
  setVerifyCode: (verifyCode: string | undefined) => void;
  setVerification: (verification: VerificationModel | undefined) => void;
  setVerificationStatus: (status: 'SUCCESS' | 'FAIL') => void;
  initVerification: () => void;
  setSchedule: (schedule: ScheduleModel) => void;
  setCalenderSelectedDate: (date: Date | undefined) => void;
  setCalendarSelectedTime: (time: string | undefined) => void;
  setAvailableDateList: (schedule: ScheduleModel | undefined, date: Date | undefined) => Promise<void>;
  setAvailableTimeList: (schedule: ScheduleModel | undefined, date: Date | undefined) => Promise<void>;
  initCalendarDateTime: () => void;
  isEventAll: (date: Date) => boolean;
  isEventSome: (date: Date) => boolean;
  isDateUnavailable: (date: DateValue) => boolean;
  setConsent: (type: keyof ConsentState, value: boolean) => void;
  isInValidRequestAppointment: () => boolean;
  initAppointment: () => void;
  setError: (error: string) => void;
  setRequestDetails: (details: string | undefined) => void;
  setSuggestionWord: (lang: string) => void;
  setUpcomingAppointments: (appointments: AppointmentModel[]) => void;
  removeUpcomingAppointmentsById: (appointmentId: string) => Promise<boolean>;
  updateUpcomingAppointment: (model: AppointmentModel, target: updateAppointmentModel) => Promise<boolean>;
  filterUpcomingAppointmentsById: (appointmentId: string) => void;
  setInvalidEmail: (value: boolean) => void;
  setInvalidBirth: (value: boolean) => void;
  setIsLoadingAvailableDates: (value: boolean) => void;
  setIsLoadingAvailableTimes: (value: boolean) => void;
};

export const useStore = create<State & Action>()(
  immer((set, get) => ({
    searchWord: undefined,
    selectedAppointment: undefined,
    selectedMainCategoryId: undefined,
    subCategories: [],
    searchedProducts: [],
    selectedProducts: [],
    schedule: undefined,
    calenderSelectedDate: undefined,
    calendarSelectedTime: undefined,
    availableDateList: [],
    availableTimeList: [],
    currentDateFetchKey: undefined,
    currentTimeFetchKey: undefined,
    isLoadingAvailableDates: false,
    isLoadingAvailableTimes: false,
    cartProducts: [],
    name: undefined,
    email: undefined,
    birthDate: undefined,
    mobile: undefined,
    countryCode: undefined,
    verifyCode: undefined,
    verification: undefined,
    consents: {
      personalInformation: false,
      adult: false,
      event: false,
      sleepAnesthesia: false,
    },
    isInValidConsent: false,
    isInValidDate: false,
    isInValidTime: false,
    error: undefined,
    requestDetails: undefined,
    suggestionWord: undefined,
    upcomingAppointments: [],
    upcomingAppointment: undefined,
    invalidEmail: false,
    invalidBirth: false,
    setSearchWord: (searchWord) => {
      set((state) => {
        state.searchWord = searchWord;
      });
    },
    setSelectedAppointment: (appointment) => {
      set((state) => {
        state.selectedAppointment = appointment;
      });
    },
    setSelectedMainCategoryId: (id) => {
      set((state) => {
        state.selectedMainCategoryId = id;
      });
    },
    setSubCategories: (subCategories) => {
      set((state) => {
        state.subCategories = subCategories;
      });
    },
    setSearchedProducts: (products) => {
      set((state) => {
        state.searchedProducts = products;
      });
    },
    setSelectedProducts: (products) => {
      set((state) => {
        state.selectedProducts = products;
      });
    },
    removeSelectedProduct: (product) => {
      set((state) => {
        state.selectedProducts = state.selectedProducts.filter((p) => p.id !== product.id);
      });
    },
    addSelectedProduct: (product) => {
      set((state) => {
        state.selectedProducts.push(product);
      });
    },
    setName: (name) => {
      set((state) => {
        state.name = name;
      });
    },
    setEmail: (email) => {
      set((state) => {
        state.email = email;
      });
    },
    setBirthDate: (birthDate) => {
      set((state) => {
        state.birthDate = birthDate;
      });
    },
    setMobile: (mobile) => {
      set((state) => {
        state.mobile = mobile;
      });
    },
    setCountryCode: (countryCode) => {
      set((state) => {
        state.countryCode = countryCode;
      });
    },
    setVerifyCode: (verifyCode) => {
      set((state) => {
        state.verifyCode = verifyCode;
      });
    },
    setVerification: (verification) => {
      set((state) => {
        state.verification = verification;
      });
    },
    setVerificationStatus: (status) => {
      set((state) => {
        if (state.verification) {
          state.verification.status = status;
        }
      });
    },
    initVerification: () => {
      set((state) => {
        state.mobile = undefined;
        state.verifyCode = undefined;
        state.verification = undefined;
      });
    },
    setSchedule: (schedule: ScheduleModel) => {
      set((state) => {
        state.schedule = schedule;
      });
    },
    setAvailableDateList: async (schedule, date): Promise<void> => {
      if (schedule && date) {
        const yearMonth = formatKstYearMonth(date);
        const requestKey = `${schedule.id}_${yearMonth}`;
        set((state) => {
          state.currentDateFetchKey = requestKey;
          state.isLoadingAvailableDates = true;
        });
        try {
          const daySlotModels = await getScheduleDaySlotsByYearMonth(schedule.id, yearMonth);
          if (get().currentDateFetchKey !== requestKey) {
            return;
          }
          set((state) => {
            state.availableDateList = [];
            daySlotModels.filter((s) => s.enabled).map((item) => state.availableDateList.push(item.date));
            state.isLoadingAvailableDates = false;
          });
        } catch (e) {
          if (get().currentDateFetchKey === requestKey) {
            set((state) => {
              state.error = `${e}`;
              state.isLoadingAvailableDates = false;
            });
          }
        }
        return;
      }
      set((state) => {
        state.availableDateList = [];
        state.isLoadingAvailableDates = false;
      });
    },
    setAvailableTimeList: async (schedule, date): Promise<void> => {
      if (schedule && date) {
        const dateStr = formatKstDate(date);
        const requestKey = `${schedule.id}_${dateStr}`;
        set((state) => {
          state.currentTimeFetchKey = requestKey;
          state.isLoadingAvailableTimes = true;
        });
        try {
          const standard = dayjs().tz(KST_TIME_ZONE).add(1, 'hour');
          const SlotDetailByADayModels = await getScheduleTimeSlotsByDate(schedule.id, dateStr);

          const filteredTimes = SlotDetailByADayModels.filter((s) => s.enabled).filter((s) => {
            const dateTime = dayjs.tz(s.dateTime, 'YYYY-MM-DD HH:mm', KST_TIME_ZONE);
            return standard.isBefore(dateTime);
          });

          if (get().currentTimeFetchKey !== requestKey) {
            return;
          }

          set((state) => {
            state.availableTimeList = filteredTimes.map((item) => item.dateTime);
            state.isLoadingAvailableTimes = false;
          });
        } catch (e) {
          console.log(e);
          if (get().currentTimeFetchKey === requestKey) {
            set((state) => {
              state.error = `${e}`;
              state.isLoadingAvailableTimes = false;
            });
          }
        }
        return;
      }
      set((state) => {
        state.availableTimeList = [];
        state.isLoadingAvailableTimes = false;
      });
    },
    isEventAll: (date: Date) => {
      const eventProducts = get().selectedProducts.filter((product) => product.isEventActive);
      if (_.isEmpty(eventProducts)) {
        return false;
      }
      return _.every(eventProducts, (product) => {
        return _.isNil(product.eventEndAt) || IsInRange(date, dayjs(product.eventStartAt).toDate(), dayjs(product.eventEndAt).toDate());
      });
    },
    isEventSome: (date: Date) => {
      const eventProducts = get().selectedProducts.filter((product) => product.isEventActive);
      if (_.isEmpty(eventProducts)) {
        return false;
      }
      return _.some(eventProducts, (product) => {
        return _.isNil(product.eventEndAt) || IsInRange(date, dayjs(product.eventStartAt).toDate(), dayjs(product.eventEndAt).toDate());
      });
    },
    isDateUnavailable: (date: DateValue) => {
      const availableDateList = get().availableDateList;
      return !availableDateList.includes(formatDateValue(date));
    },
    setCalenderSelectedDate: (date) => {
      const invalidDate = get().isInValidDate;
      if (invalidDate) {
        set((state) => {
          state.isInValidDate = false;
        });
      }
      set((state) => {
        state.calenderSelectedDate = date;
      });
    },
    setCalendarSelectedTime: (time) => {
      const invalidTime = get().isInValidTime;
      if (invalidTime) {
        set((state) => {
          state.isInValidTime = false;
        });
      }
      set((state) => {
        state.calendarSelectedTime = time;
      });
    },
    // 통합된 동의 설정 함수
    setConsent: (type, value) => {
      set((state) => {
        state.consents[type] = value;

        // 모든 동의 항목이 체크되었는지 확인하고 isInValidConsent 업데이트
        const allConsented = Object.values({ ...state.consents, [type]: value }).every((consent) => consent === true);
        if (allConsented) {
          state.isInValidConsent = false;
        }
      });
    },
    isInValidRequestAppointment: (): boolean => {
      let isInValid = false;
      const date = get().calenderSelectedDate;
      const time = get().calendarSelectedTime;
      const { consents, invalidEmail, invalidBirth } = get();

      if (invalidEmail || invalidBirth) {
        isInValid = true;
      }

      if (_.isNil(date)) {
        set((state) => {
          state.isInValidDate = true;
        });
        isInValid = true;
      }

      if (_.isNil(time)) {
        set((state) => {
          state.isInValidTime = true;
        });
        isInValid = true;
      }

      // 모든 동의 항목을 한 번에 검사하고 하나라도 false면 isInValidConsent를 true로 설정
      const allConsented = Object.values(consents).every((consent) => consent === true);
      if (!allConsented) {
        set((state) => {
          state.isInValidConsent = true;
        });
        isInValid = true;
      }

      return isInValid;
    },
    initAppointment: () => {
      set((state) => {
        state.mobile = undefined;
        state.verifyCode = undefined;
        state.calenderSelectedDate = undefined;
        state.calendarSelectedTime = undefined;
        state.verification = undefined;
        state.consents = {
          personalInformation: false,
          adult: false,
          event: false,
          sleepAnesthesia: false,
        };
        state.selectedProducts = [];
      });
    },
    setError: (error) => {
      set((state) => {
        state.error = error;
      });
    },
    initCalendarDateTime: () => {
      set((state) => {
        state.calenderSelectedDate = undefined;
        state.calendarSelectedTime = undefined;
        state.availableTimeList = [];
      });
    },
    setRequestDetails: (details) => {
      set((state) => {
        state.requestDetails = details;
      });
    },
    setSuggestionWord: (lang) => {
      set((state) => {
        state.suggestionWord = SuggestionWord(lang);
      });
    },
    setIsLoadingAvailableDates: (value) => {
      set((state) => {
        state.isLoadingAvailableDates = value;
      });
    },
    setIsLoadingAvailableTimes: (value) => {
      set((state) => {
        state.isLoadingAvailableTimes = value;
      });
    },
    setUpcomingAppointments: (appointments) => {
      set((state) => {
        state.upcomingAppointments = appointments;
      });
    },
    removeUpcomingAppointmentsById: async (appointmentId): Promise<boolean> => {
      try {
        await cancelAppointment(appointmentId);
      } catch (e) {
        return false;
      }
      return true;
    },
    updateUpcomingAppointment: async (model: AppointmentModel, target: updateAppointmentModel): Promise<boolean> => {
      const { schedule } = get();
      const upcomingAppointment = model;
      if (_.isNil(target.date) || _.isNil(target.time) || _.isNil(schedule)) {
        return false;
      }

      if (target.date === upcomingAppointment.date && target.time === upcomingAppointment.time) {
        return false;
      }
      try {
        await updateAppointment(upcomingAppointment.appointmentId, {
          languageType: target.languageType,
          scheduleId: schedule.id,
          name: upcomingAppointment.name,
          countryCode: upcomingAppointment.countryCode,
          mobile: upcomingAppointment.mobile,
          email: upcomingAppointment.email,
          referralCode: upcomingAppointment.referralCode,
          sourceURL: upcomingAppointment.sourceURL,
          userAgent: upcomingAppointment.userAgent,
          referer: upcomingAppointment.referer,
          ip: upcomingAppointment.ip,
          // 변경 되는 데이터
          date: target.date,
          time: target.time,
          productIds: target.products.map((product) => product.id),
          requestDetails: target.requestDetails,
          host: target.host,
        });
      } catch (e) {
        return false;
      }
      return true;
    },
    filterUpcomingAppointmentsById: (appointmentId) => {
      set((state) => {
        state.upcomingAppointments = state.upcomingAppointments.filter((appointment) => appointment.appointmentId !== appointmentId);
      });
    },
    setInvalidEmail: (value) => {
      set((state) => {
        state.invalidEmail = value;
      });
    },
    setInvalidBirth: (value) => {
      set((state) => {
        state.invalidBirth = value;
      });
    },
  })),
);
