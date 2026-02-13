import { LocalDate } from '@js-joda/core';

export interface DrpaletteMetaResponse {
  type: 'HOMEPAGE';
  appointeeName: string;
  appointeeEmail: string;
  appointeeCountryCode: string;
  appointeeMobile: string;
  appointeeLanguage: string;
  referralCode: string | undefined;
  requestDetails: string | undefined;
  productCodes: string;
  productAmountTotal: number;
  sourceURL: string | undefined;
  userAgent: string | undefined;
  referer: string | undefined;
  ip: string | undefined;
  createdAt: string;
  host?: string;
}

export interface DrPaletteMakeAppointmentResponse {
  appointmentId: string;
  hospitalId: string;
  status: 'BOOKED' | 'ARRIVED' | 'CANCELLED';
  appointmentDate: string; // YYYY-MM-DD
  appointmentTime: string; // HH:mm
  scheduleTag?: string;
  scheduleTagSubTypes?: string[];
  memo?: string;
  meta?: DrpaletteMetaResponse;
  createdAt: LocalDate;
}

export enum EDrpalettePlanStatus {
  REQUESTED = 'REQUESTED',
  CONFIRMED = 'CONFIRMED',
  ENCOUNTERED = 'ENCOUNTERED',
  CANCELED = 'CANCELED',
  COMPLETED = 'COMPLETED',
}

export interface DrpalettePlanCancelInfoResponse {
  isNoShow: boolean;
  reason: string;
  canceledAt: string;
}

export interface DrPalettePlanResponse {
  id: string;
  partnerPatientId: string;
  scheduleId: string;
  dateTime: string;
  status: EDrpalettePlanStatus;
  treatments: string[];
  requestMessage?: string;
  cancelInfo?: DrpalettePlanCancelInfoResponse;
  createdAt: string;
  updatedAt: string;
  meta?: DrpaletteMetaResponse;
}

export interface DrPaletteResponse<T> {
  statusCode: number;
  body: T;
}

export enum EDrPaletteSlotMinute {
  MIN_30 = 'MIN_30',
  MIN_60 = 'MIN_60',
}

export interface DrPaletteScheduleResponse {
  id: string;
  name: string;
  slotMinute: EDrPaletteSlotMinute;
}
