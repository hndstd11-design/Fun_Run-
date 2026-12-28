import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import jsQR from 'jsqr';
import { Camera, Square, Upload, Keyboard } from 'lucide-react';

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
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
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
    setLiveStatus('Mengaktifkan kamera belakang...');
    setIsLiveScanning(true);

    // Tunggu DOM #liveQrReader muncul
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
          setLiveStatus(`QR terdeteksi: ${cleanCode}`);
          playBeep(true);
          onScanCode(cleanCode, true);
        },
        () => {
          // Abaikan frame tanpa QR
        },
      );

      setLiveStatus('Kamera aktif. Arahkan QR Code peserta ke kotak pemindai.');
    } catch {
      setIsLiveScanning(false);
      setLiveStatus('Izin kamera dibatasi browser atau iframe. Gunakan opsi Foto QR atau input manual.');
      onNotify(
        'Kamera live tidak dapat diakses di lingkungan ini. Gunakan tombol "Foto QR Langsung" atau input BIB manual.',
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

    setPhotoStatus('Memindai QR dari foto...');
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
        // Fallback ke jsQR multi-contrast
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
        setPhotoStatus(`QR terbaca: ${clean}`);
        playBeep(true);
        onScanCode(clean, true);
      } else {
        setPhotoStatus('QR tidak terdeteksi. Foto ulang lebih dekat dan pastikan pencahayaan cukup.');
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
    <div className="space-y-5">
      {/* Live Camera Auto-Scanner */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">Live Auto-Scan QR</h3>
            <p className="text-xs text-emerald-100/70">Arahkan QR E-Ticket ke kamera untuk check-in otomatis.</p>
          </div>
          {isLiveScanning && (
            <span className="text-xs font-mono font-semibold text-emerald-300">Aktif</span>
          )}
        </div>

        {isLiveScanning && (
          <div className="rounded-xl overflow-hidden border border-amber-400/40 bg-black/60 p-1">
            <div id="liveQrReader" className="w-full" />
          </div>
        )}

        <div className="flex gap-2">
          {!isLiveScanning ? (
            <button
              type="button"
              onClick={() => void startLiveScanner()}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              Aktifkan Kamera Scanner
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void stopLiveScanner()}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5" />
              Hentikan Kamera
            </button>
          )}
        </div>

        {liveStatus && (
          <p className="text-xs text-amber-300">{liveStatus}</p>
        )}
      </div>

      {/* Photo QR Fallback */}
      <div className="pt-4 border-t border-emerald-500/20 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-white">Alternatif: Foto / Unggah QR</p>
            <p className="text-[11px] text-emerald-100/65">Gunakan kamera bawaan ponsel atau unggah gambar E-Ticket.</p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-400/40 hover:bg-amber-400/10 text-amber-300 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            Foto QR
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
          <div className="flex items-center gap-3 pt-1">
            <img
              src={photoPreview}
              alt="Pratinjau foto QR"
              className="w-12 h-12 rounded-lg object-cover bg-white p-0.5 border border-emerald-400/30 shrink-0"
            />
            <p className="text-xs text-emerald-100/85">{photoStatus}</p>
          </div>
        )}
      </div>

      {/* Manual BIB / Barcode Scanner Gun */}
      <div className="pt-4 border-t border-emerald-500/20 space-y-2">
        <label htmlFor="manualBibInput" className="flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
          <Keyboard className="w-3.5 h-3.5 text-amber-300" />
          Input Manual BIB / Barcode Gun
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
            placeholder="Contoh: 10001"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white placeholder:text-emerald-100/35 text-sm font-mono font-bold uppercase focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
          />
          <button
            type="button"
            onClick={handleManualSubmit}
            disabled={checkingIn}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {checkingIn ? 'Proses...' : 'Check-In'}
          </button>
        </div>
      </div>

      <div id="hiddenQrFileDecoder" className="hidden" />
    </div>
  );
}
