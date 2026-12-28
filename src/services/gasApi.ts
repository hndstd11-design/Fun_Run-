import { getFallbackPanitiaPin, getGasWebAppUrl, isGasUrlConfigured } from '../config';
import type {
  CheckInResponse,
  LogoResponse,
  NipEligibilityResponse,
  Participant,
  RegisterPayload,
  RegisterResponse,
  RegistrationSummary,
} from '../types';

type GasRunFn = (...args: unknown[]) => void;

interface GasWindow {
  google?: {
    script?: {
      run?: {
        withSuccessHandler: (cb: (res: unknown) => void) => {
          withFailureHandler: (errCb: (err: unknown) => void) => Record<string, GasRunFn>;
        };
      };
    };
  };
}

function getGasRunner() {
  const g = window as unknown as GasWindow;
  return g.google?.script?.run;
}

function callGasRun<T>(method: string, args: unknown[] = []): Promise<T> {
  const runner = getGasRunner();
  if (!runner) {
    return Promise.reject(new Error('Google Apps Script runtime tidak tersedia.'));
  }
  return new Promise<T>((resolve, reject) => {
    try {
      const chain = runner
        .withSuccessHandler((res) => resolve(res as T))
        .withFailureHandler((err) => {
          const message = err instanceof Error ? err.message : String(err || 'Gangguan server Apps Script');
          reject(new Error(message));
        });
      const fn = chain[method];
      if (typeof fn !== 'function') {
        reject(new Error(`Fungsi ${method} tidak ditemukan pada Apps Script.`));
        return;
      }
      fn(...args);
    } catch (e) {
      reject(e instanceof Error ? e : new Error(String(e)));
    }
  });
}

function ensureGasUrl(): string {
  const url = getGasWebAppUrl();
  if (!url || !isGasUrlConfigured()) {
    throw new Error(
      'Endpoint Google Apps Script belum dipasang. Isi VITE_GAS_WEBAPP_URL pada repositori GitHub atau di src/config.ts.',
    );
  }
  return url;
}

function buildUrlWithParams(baseUrl: string, params: Record<string, string>): string {
  const url = new URL(baseUrl);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });
  return url.toString();
}

function requestJsonp<T>(baseUrl: string, params: Record<string, string>, timeoutMs = 15000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const callbackName = `__frr_cb_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      try {
        delete (window as unknown as Record<string, unknown>)[callbackName];
      } catch {
        (window as unknown as Record<string, unknown>)[callbackName] = undefined;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Koneksi ke Google Apps Script melewati batas waktu.'));
    }, timeoutMs);

    (window as unknown as Record<string, unknown>)[callbackName] = (data: T) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(data);
    };

    script.src = buildUrlWithParams(baseUrl, { ...params, callback: callbackName });
    script.async = true;
    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      reject(new Error('Gagal terhubung ke Google Apps Script. Pastikan akses deployment diset "Anyone".'));
    };

    document.body.appendChild(script);
  });
}

async function postToGas<T>(body: Record<string, unknown>, timeoutMs = 25000): Promise<T> {
  const baseUrl = ensureGasUrl();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Server mengembalikan status HTTP ${response.status}.`);
    }

    const rawText = await response.text();
    try {
      return JSON.parse(rawText) as T;
    } catch {
      throw new Error('Respons server bukan JSON valid.');
    }
  } finally {
    window.clearTimeout(timer);
  }
}

async function requestGas<T>(
  gasMethod: string,
  gasArgs: unknown[],
  params: Record<string, string>,
): Promise<T> {
  if (getGasRunner()) {
    return callGasRun<T>(gasMethod, gasArgs);
  }

  const baseUrl = ensureGasUrl();
  try {
    return await postToGas<T>(params);
  } catch (postError) {
    try {
      return await requestJsonp<T>(baseUrl, params);
    } catch {
      throw postError instanceof Error
        ? postError
        : new Error('Gagal terhubung ke Google Apps Script.');
    }
  }
}

export async function fetchRegistrationSummary(): Promise<RegistrationSummary> {
  return requestGas<RegistrationSummary>('getRegistrationSummary', [], { action: 'getsummary' });
}

export async function checkNipEligibility(nip: string): Promise<NipEligibilityResponse> {
  const cleanNip = nip.trim().toUpperCase();
  return requestGas<NipEligibilityResponse>('checkNipEligibility', [cleanNip], {
    action: 'checknip',
    nip: cleanNip,
  });
}

export async function registerParticipant(payload: RegisterPayload): Promise<RegisterResponse> {
  if (getGasRunner()) {
    return callGasRun<RegisterResponse>('registerParticipant', [payload]);
  }
  return postToGas<RegisterResponse>({ action: 'register', payload });
}

export async function fetchParticipants(): Promise<Participant[]> {
  if (getGasRunner()) {
    const list = await callGasRun<Participant[]>('getParticipants', []);
    return Array.isArray(list) ? list : [];
  }

  const res = await requestGas<{
    success: boolean;
    participants?: Participant[];
    message?: string;
  }>('getParticipants', [], { action: 'getparticipants' });

  if (!res || !res.success) {
    throw new Error(res?.message || 'Gagal membaca data peserta dari Spreadsheet.');
  }
  return Array.isArray(res.participants) ? res.participants : [];
}

export async function checkInParticipant(bib: string): Promise<CheckInResponse> {
  const cleanBib = bib.trim().toUpperCase();
  return requestGas<CheckInResponse>('checkInParticipant', [cleanBib], {
    action: 'checkin',
    bib: cleanBib,
  });
}

export async function fetchCompanyLogoDataUrl(fileId?: string): Promise<LogoResponse> {
  const params: Record<string, string> = { action: 'getlogo' };
  if (fileId) params.fileId = fileId;
  return requestGas<LogoResponse>('getCompanyLogoDataUrl', [fileId], params);
}

export async function verifyPanitiaPin(pin: string): Promise<{ success: boolean; message: string }> {
  const cleanPin = pin.trim();

  if (isGasUrlConfigured()) {
    try {
      const res = await postToGas<{ success: boolean; message?: string }>({
        action: 'verifypin',
        pin: cleanPin,
      }, 10000);
      if (typeof res?.success === 'boolean' && res.message) {
        return { success: res.success, message: res.message };
      }
    } catch {
      // Fallback ke PIN bawaan jika deployment Kode.gs lama belum menyertakan verifypin
    }
  }

  const valid = cleanPin === getFallbackPanitiaPin();
  return {
    success: valid,
    message: valid ? 'Akses panitia terbuka.' : 'PIN Panitia salah. Periksa kembali PIN Anda.',
  };
}
