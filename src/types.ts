export type AppRoute = 'peserta' | 'panitia';

export interface RegistrationSummary {
  success: boolean;
  totalRegistered: number;
  maxTotalQuota: number;
  remainingQuota: number;
  deadline: string;
  isClosed: boolean;
  message?: string;
}

export interface RegisteredNipEntry {
  bib: string;
  nama: string;
  kategori: string;
  jersey: string;
}

export interface NipEligibilityResponse {
  valid: boolean;
  registered: boolean;
  nip?: string;
  namaKaryawan?: string;
  divisi?: string;
  maxQuota?: number;
  usedQuota?: number;
  remainingQuota?: number;
  isQuotaFull?: boolean;
  registeredList?: RegisteredNipEntry[];
  message: string;
}

export interface RegisterPayload {
  nip: string;
  nama: string;
  namaBib: string;
  gender: string;
  tglLahir: string;
  usia: string;
  wa: string;
  email: string;
  kategori: string;
  jersey: string;
  darurat: string;
  medis: string;
}

export interface RegisterResponse {
  success: boolean;
  duplicatePrevented?: boolean;
  bib?: string;
  nip?: string;
  nama?: string;
  namaBib?: string;
  kategori?: string;
  jersey?: string;
  ktpUrl?: string;
  tanggalDaftar?: string;
  message?: string;
}

export interface Participant {
  rowNumber?: number;
  no?: string;
  bib: string;
  tanggalDaftar?: string;
  nip: string;
  nama: string;
  namaBib: string;
  gender: string;
  tglLahir?: string;
  usia: string;
  wa: string;
  email?: string;
  kategori: string;
  jersey: string;
  darurat: string;
  medis: string;
  ktpUrl?: string;
  statusCheckIn: string;
  waktuCheckIn: string;
}

export interface CheckInResponse {
  success: boolean;
  alreadyCheckedIn?: boolean;
  participant?: Participant;
  message?: string;
}

export interface LogoResponse {
  success: boolean;
  mimeType?: string;
  dataUrl?: string;
  message?: string;
}

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}
