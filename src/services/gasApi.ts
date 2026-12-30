import { getFallbackPanitiaPin, getGasWebAppUrl, isGasUrlConfigured } from '../config';
import type {
  CheckInResponse,
  LogoResponse,
  NipEligibilityResponse,
  Participant,
  PublicRegisterPayload,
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

const GAS_PERMISSION_HINT =
  'Pastikan Google Apps Script sudah di-deploy ulang memakai google-apps-script/Kode.gs terbaru dengan pengaturan Execute as: "Me" dan Who has access: "Anyone".';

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

function requestJsonp<T>(baseUrl: string, params: Record<string, string>, timeoutMs = 20000): Promise<T> {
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
      reject(new Error(`Koneksi ke Google Apps Script timeout. ${GAS_PERMISSION_HINT}`));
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
      reject(new Error(`Tidak dapat membaca respons Google Apps Script. ${GAS_PERMISSION_HINT}`));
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
      throw new Error(`Server mengembalikan HTTP ${response.status}. ${GAS_PERMISSION_HINT}`);
    }

    const rawText = await response.text();
    try {
      return JSON.parse(rawText) as T;
    } catch {
      throw new Error(`Respons server bukan JSON valid (kemungkinan dialihkan ke halaman login Google). ${GAS_PERMISSION_HINT}`);
    }
  } catch (err) {
    if (err instanceof Error && (err.name === 'AbortError' || /failed to fetch/i.test(err.message))) {
      throw new Error(`Koneksi CORS/jaringan ke Google Apps Script diblokir. ${GAS_PERMISSION_HINT}`);
    }
    throw err instanceof Error ? err : new Error(`Gagal menghubungi Google Apps Script. ${GAS_PERMISSION_HINT}`);
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Untuk aksi baca/verifikasi dari domain eksternal (GitHub Pages), gunakan JSONP lebih dulu
 * karena bebas masalah redirect CORS Google Apps Script, lalu fallback ke POST bila gagal.
 */
async function requestGasJsonpFirst<T>(
  gasMethod: string,
  gasArgs: unknown[],
  params: Record<string, string>,
): Promise<T> {
  if (getGasRunner()) {
    return callGasRun<T>(gasMethod, gasArgs);
  }

  const baseUrl = ensureGasUrl();
  try {
    return await requestJsonp<T>(baseUrl, params);
  } catch (jsonpError) {
    try {
      return await postToGas<T>(params);
    } catch {
      throw jsonpError instanceof Error
        ? jsonpError
        : new Error(`Gagal terhubung ke Google Apps Script. ${GAS_PERMISSION_HINT}`);
    }
  }
}

export async function fetchRegistrationSummary(): Promise<RegistrationSummary> {
  return requestGasJsonpFirst<RegistrationSummary>('getRegistrationSummary', [], { action: 'getsummary' });
}

export async function checkNipEligibility(nip: string): Promise<NipEligibilityResponse> {
  const cleanNip = nip.trim().toUpperCase();
  return requestGasJsonpFirst<NipEligibilityResponse>('checkNipEligibility', [cleanNip], {
    action: 'checknip',
    nip: cleanNip,
  });
}

export async function registerParticipant(payload: RegisterPayload): Promise<RegisterResponse> {
  if (getGasRunner()) {
    return callGasRun<RegisterResponse>('registerParticipant', [payload]);
  }

  const baseUrl = ensureGasUrl();
  try {
    return await postToGas<RegisterResponse>({ action: 'register', payload });
  } catch (postError) {
    // Fallback ke GET JSONP agar pendaftaran tetap berhasil meski POST diblokir CORS
    try {
      return await requestJsonp<RegisterResponse>(baseUrl, {
        action: 'register',
        nip: payload.nip,
        nama: payload.nama,
        namaBib: payload.namaBib,
        gender: payload.gender,
        tglLahir: payload.tglLahir,
        usia: payload.usia,
        wa: payload.wa,
        email: payload.email,
        kategori: payload.kategori,
        jersey: payload.jersey,
        darurat: payload.darurat,
        medis: payload.medis,
      });
    } catch {
      throw postError instanceof Error
        ? postError
        : new Error(`Gagal menyimpan pendaftaran ke Google Sheets. ${GAS_PERMISSION_HINT}`);
    }
  }
}

export async function registerPublicParticipant(
  payload: PublicRegisterPayload,
): Promise<RegisterResponse> {
  if (getGasRunner()) {
    return callGasRun<RegisterResponse>('registerPublicParticipant', [payload]);
  }

  const baseUrl = ensureGasUrl();
  try {
    return await postToGas<RegisterResponse>({ action: 'registerumum', payload });
  } catch (postError) {
    try {
      return await requestJsonp<RegisterResponse>(baseUrl, {
        action: 'registerumum',
        nama: payload.nama,
        namaBib: payload.namaBib,
        gender: payload.gender,
        tglLahir: payload.tglLahir,
        usia: payload.usia,
        wa: payload.wa,
        email: payload.email,
        instansi: payload.instansi || '',
        kategori: payload.kategori,
        jersey: payload.jersey,
        darurat: payload.darurat,
        medis: payload.medis,
      });
    } catch {
      throw postError instanceof Error
        ? postError
        : new Error(`Gagal menyimpan pendaftaran peserta umum ke Google Sheets. ${GAS_PERMISSION_HINT}`);
    }
  }
}

export async function fetchParticipants(): Promise<Participant[]> {
  if (getGasRunner()) {
    const list = await callGasRun<Participant[]>('getParticipants', []);
    return Array.isArray(list) ? list : [];
  }

  const res = await requestGasJsonpFirst<{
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
  return requestGasJsonpFirst<CheckInResponse>('checkInParticipant', [cleanBib], {
    action: 'checkin',
    bib: cleanBib,
  });
}

export async function resendWhatsAppNotification(bib: string): Promise<{
  success: boolean;
  waNotification?: {
    sent: boolean;
    status: string;
    phone?: string;
    qrUrl?: string;
    driveUrl?: string;
    message?: string;
  };
  message?: string;
}> {
  const cleanBib = bib.trim().toUpperCase();
  return requestGasJsonpFirst('resendWhatsAppNotification', [cleanBib], {
    action: 'resendwa',
    bib: cleanBib,
  });
}

export async function fetchCompanyLogoDataUrl(fileId?: string): Promise<LogoResponse> {
  const params: Record<string, string> = { action: 'getlogo' };
  if (fileId) params.fileId = fileId;
  return requestGasJsonpFirst<LogoResponse>('getCompanyLogoDataUrl', [fileId], params);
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
      // Fallback ke PIN bawaan jika deployment Kode.gs belum menyertakan verifypin
    }
  }

  const valid = cleanPin === getFallbackPanitiaPin();
  return {
    success: valid,
    message: valid ? 'Akses panitia terbuka.' : 'PIN Panitia salah. Periksa kembali PIN Anda.',
  };
}
