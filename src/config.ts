export const EVENT_CONFIG = {
  title: 'Fun Run Ramadhan 2027',
  theme: 'Berlari Menjemput Berkah, Melangkah Menuju Ramadhan',
  spreadsheetId: '1TFSy5crjYzA2UXdSoB1U1lR-jSCDfPP1eCnJ8R2fBr8',
  logoFileId: '1VDKMvo8RxAwy2pILzdkZM2s3oIYDXXPp',
  maxTotalQuota: 200,
  maxQuotaPerNip: 2,
  registrationDeadline: '02 Januari 2027',
  bibStartNumber: 10001,
} as const;

export const LOGO_CANDIDATE_URLS: string[] = [
  `https://lh3.googleusercontent.com/d/${EVENT_CONFIG.logoFileId}`,
  `https://drive.google.com/uc?export=view&id=${EVENT_CONFIG.logoFileId}`,
  `https://drive.google.com/thumbnail?id=${EVENT_CONFIG.logoFileId}&sz=w512`,
];

/**
 * URL Web App Google Apps Script (/exec) yang langsung terhubung tanpa UI pengaturan.
 * Isi lewat GitHub Variable / .env (VITE_GAS_WEBAPP_URL) atau langsung pada nilai fallback di bawah.
 */
const DEFAULT_GAS_WEBAPP_URL =
  'https://script.google.com/macros/s/AKfycby8_F3u4vBL9Ff-JSluH02B2tAt_bD9r6d2UqwwnHDib7ZxqBKGZ9YBAQnKtsVHbDTb/exec';

export const GAS_WEBAPP_URL = String(
  import.meta.env.VITE_GAS_WEBAPP_URL || DEFAULT_GAS_WEBAPP_URL,
).trim();

export function getGasWebAppUrl(): string {
  return GAS_WEBAPP_URL;
}

export function isGasUrlConfigured(): boolean {
  if (!GAS_WEBAPP_URL) return false;
  try {
    const parsed = new URL(GAS_WEBAPP_URL);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('google.com');
  } catch {
    return false;
  }
}

export function getFallbackPanitiaPin(): string {
  const envPin = String(import.meta.env.VITE_PANITIA_PIN ?? '').trim();
  return envPin || '1234';
}

export function getPesertaPageUrl(): string {
  const { origin, pathname } = window.location;
  const cleanPath = pathname.replace(/(panitia|umum)\.html$/i, '');
  return `${origin}${cleanPath}`;
}

export function getUmumPageUrl(): string {
  const base = getPesertaPageUrl();
  return base.endsWith('/') ? `${base}umum.html` : `${base}/umum.html`;
}
