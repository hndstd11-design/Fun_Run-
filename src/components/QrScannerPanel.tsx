import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import jsQR from 'jsqr';
import { Camera, Square, Zap, ImagePlus } from 'lucide-react';

interface QrScannerPanelProps {
  onScanCode: (code: string, fromAutoScan: boolean) => void;
  checkingIn: boolean;
  onNotify: (message: string, type: 'info' | 'warning' | 'error' | 'success') => void;
}

function playBeep(success: boolean) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(success ? 880 : 320, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.14);
  } catch {
    // Abaikan jika audio diblokir browser
  }
}

function decodeVariantWithJsQr(
  img: HTMLImageElement,
  opts: { cropRatio: number; contrast: number; threshold: boolean; maxDim: number },
): string | null {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) return null;

  const cropW = Math.max(64, Math.floor(srcW * opts.cropRatio));
  const cropH = Math.max(64, Math.floor(srcH * opts.cropRatio));
  const sx = Math.max(0, Math.floor((srcW - cropW) / 2));
  const sy = Math.max(0, Math.floor((srcH - cropH) / 2));

  const scale = Math.min(1, opts.maxDim / Math.max(cropW, cropH));
  const targetW = Math.max(1, Math.floor(cropW * scale));
  const targetH = Math.max(1, Math.floor(cropH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.filter = `contrast(${opts.contrast}) brightness(${opts.threshold ? 1.08 : 1.0})`;
  ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, targetW, targetH);
  ctx.filter = 'none';

  const imageData = ctx.getImageData(0, 0, targetW, targetH);
  const data = imageData.data;

  if (opts.threshold) {
    for (let p = 0; p < data.length; p += 4) {
      const gray = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
      const val = gray > 135 ? 255 : 0;
      data[p] = val;
      data[p + 1] = val;
      data[p + 2] = val;
    }
  }

  const decoded = jsQR(data, targetW, targetH, { inversionAttempts: 'attemptBoth' });
  return decoded?.data ? String(decoded.data).trim() : null;
}

export function QrScannerPanel({ onScanCode, checkingIn, onNotify }: QrScannerPanelProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileDecoderRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastScanRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });

  const [isLiveScanning, setIsLiveScanning] = useState(false);
  const [liveStatus, setLiveStatus] = useState('');
  const [manualBib, setManualBib] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoStatus, setPhotoStatus] = useState('');

  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const startLiveScanner = async () => {
    if (isLiveScanning) return;
    setLiveStatus('Mengaktifkan kamera untuk auto-scan QR...');
    setIsLiveScanning(true);

    await new Promise((resolve) => window.setTimeout(resolve, 60));

    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('liveQrReader');
      }

      await scannerRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 12,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1.333334,
        },
        (decodedText) => {
          const cleanCode = String(decodedText || '').trim().toUpperCase();
          if (!cleanCode) return;

          const now = Date.now();
          if (cleanCode === lastScanRef.current.code && now - lastScanRef.current.at < 3500) {
            return;
          }
          lastScanRef.current = { code: cleanCode, at: now };

          setManualBib(cleanCode);
          setLiveStatus(`QR Terdeteksi (${cleanCode}) — Memproses Check-In otomatis...`);
          playBeep(true);
          onScanCode(cleanCode, true);
        },
        () => {},
      );

      setLiveStatus('Kamera aktif! Arahkan QR Code peserta ke kotak pemindai untuk check-in otomatis.');
    } catch {
      setIsLiveScanning(false);
      setLiveStatus('Izin kamera live dibatasi browser/iframe. Gunakan tombol "Buka Kamera Foto" di bawah.');
      onNotify(
        'Kamera live tidak dapat dibuka langsung. Gunakan tombol "Buka Kamera Foto" untuk langsung memotret & auto check-in.',
        'warning',
      );
    }
  };

  const stopLiveScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch {
        // Abaikan error stop
      }
    }
    setIsLiveScanning(false);
    setLiveStatus('');
  };

  const handlePhotoCapture = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoStatus('Memindai QR & memproses check-in otomatis...');
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = String(ev.target?.result ?? '');
      setPhotoPreview(dataUrl);

      let decodedText: string | null = null;
      try {
        if (!fileDecoderRef.current) {
          fileDecoderRef.current = new Html5Qrcode('hiddenQrFileDecoder');
        }
        const result = await fileDecoderRef.current.scanFile(file, true);
        if (result && result.trim()) {
          decodedText = result.trim();
        }
      } catch {
        // Fallback ke jsQR
      }

      if (!decodedText && dataUrl) {
        try {
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = reject;
            el.src = dataUrl;
          });

          const variants = [
            { cropRatio: 1.0, contrast: 1.0, threshold: false, maxDim: 1600 },
            { cropRatio: 1.0, contrast: 1.65, threshold: false, maxDim: 1600 },
            { cropRatio: 1.0, contrast: 2.1, threshold: true, maxDim: 1400 },
            { cropRatio: 0.75, contrast: 1.5, threshold: false, maxDim: 1400 },
            { cropRatio: 0.55, contrast: 1.9, threshold: true, maxDim: 1200 },
          ];

          for (const v of variants) {
            const found = decodeVariantWithJsQr(img, v);
            if (found) {
              decodedText = found;
              break;
            }
          }
        } catch {
          decodedText = null;
        }
      }

      if (decodedText) {
        const clean = decodedText.trim().toUpperCase();
        setManualBib(clean);
        setPhotoStatus(`QR Terbaca (${clean}) — Auto Check-In!`);
        playBeep(true);
        onScanCode(clean, true);
      } else {
        setPhotoStatus('QR tidak terdeteksi pada foto. Silakan foto ulang lebih dekat & fokus.');
        playBeep(false);
      }

      e.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleManualSubmit = () => {
    const clean = manualBib.trim().toUpperCase();
    if (!clean) {
      onNotify('Masukkan nomor BIB terlebih dahulu.', 'warning');
      return;
    }
    onScanCode(clean, false);
  };

  return (
    <div className="space-y-4">
      {/* 1. LIVE AUTO-SCANNER QR */}
      <div className="p-4 rounded-2xl bg-emerald-950/85 border border-emerald-400/45 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-extrabold text-emerald-300 uppercase tracking-wide inline-flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Live Auto-Scan QR (Otomatis Check-In)</span>
            </h4>
            <p className="text-[11px] text-emerald-200/75 mt-0.5">
              Arahkan QR E-Ticket ke kamera, sistem langsung check-in otomatis.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
              isLiveScanning
                ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-300 font-extrabold animate-pulse'
                : 'bg-white/10 text-slate-300'
            }`}
          >
            {isLiveScanning ? 'LIVE AUTO' : 'OFF'}
          </span>
        </div>

        {isLiveScanning && (
          <div className="overflow-hidden rounded-xl border border-amber-400/50 bg-black/50 p-1">
            <div id="liveQrReader" className="w-full" />
          </div>
        )}

        <div className="flex gap-2">
          {!isLiveScanning ? (
            <button
              type="button"
              onClick={() => void startLiveScanner()}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:from-emerald-300 hover:to-teal-200 text-emerald-950 font-extrabold text-xs shadow-lg flex items-center justify-center gap-2 transition touch-manipulation cursor-pointer"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Aktifkan Live Auto-Scan</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void stopLiveScanner()}
              className="flex-1 py-3 px-4 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-white font-bold text-xs transition touch-manipulation cursor-pointer flex items-center justify-center gap-2"
            >
              <Square className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Stop</span>
            </button>
          )}
        </div>

        {liveStatus && (
          <p className="text-[11px] font-semibold text-amber-300">{liveStatus}</p>
        )}
      </div>

      {/* 2. ALTERNATIF: FOTO QR VIA KAMERA BAWAAN HP */}
      <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-amber-300 inline-flex items-center gap-1.5">
            <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Alternatif: Foto QR Code Langsung</span>
          </span>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold text-[11px] transition touch-manipulation cursor-pointer whitespace-nowrap"
          >
            Buka Kamera Foto
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => void handlePhotoCapture(e)}
          className="hidden"
        />

        {photoPreview && (
          <div className="pt-2 border-t border-white/10 flex items-center gap-3">
            <img
              src={photoPreview}
              alt="Hasil Tangkap Kamera"
              className="h-12 w-12 rounded-lg object-cover bg-white p-0.5 border border-amber-400/50 shrink-0"
            />
            <p className="text-[11px] font-bold text-amber-300 min-w-0 flex-1">{photoStatus}</p>
          </div>
        )}
      </div>

      {/* 3. INPUT MANUAL NOMOR BIB / BARCODE SCANNER GUN */}
      <div className="pt-2 border-t border-white/10">
        <label htmlFor="manualBibInput" className="block text-xs font-semibold text-emerald-200 mb-1.5">
          Input Manual Nomor BIB / Barcode Gun
        </label>
        <div className="flex gap-2">
          <input
            id="manualBibInput"
            type="text"
            value={manualBib}
            onChange={(e) => setManualBib(e.target.value.toUpperCase())}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleManualSubmit();
              }
            }}
            placeholder="Contoh: 10001 atau 10002"
            className="w-full px-3.5 py-2.5 rounded-xl input-glass text-sm uppercase font-bold"
          />
          <button
            type="button"
            onClick={handleManualSubmit}
            disabled={checkingIn}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs shrink-0 touch-manipulation cursor-pointer disabled:opacity-60"
          >
            {checkingIn ? 'Proses...' : 'Check-In'}
          </button>
        </div>
      </div>

      <div id="hiddenQrFileDecoder" className="hidden" />
    </div>
  );
}
