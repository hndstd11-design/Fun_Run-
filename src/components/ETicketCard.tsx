import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Plus, CheckCircle2, MessageCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';
import { EVENT_CONFIG } from '../config';
import { resendWhatsAppNotification } from '../services/gasApi';
import type { RegisterResponse, ToastType, WhatsAppNotificationResult } from '../types';

interface ETicketCardProps {
  ticket: RegisterResponse;
  logoDataUrl?: string | null;
  onRegisterAnother: () => void;
  registerAnotherLabel?: string;
  onNotify?: (message: string, type: ToastType) => void;
}

function normalizeWaDigits(raw?: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawFallbackLogo(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#047857';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.12, y + h * 0.84);
  ctx.lineTo(x + w * 0.36, y + h * 0.24);
  ctx.lineTo(x + w * 0.56, y + h * 0.62);
  ctx.lineTo(x + w * 0.7, y + h * 0.38);
  ctx.lineTo(x + w * 0.88, y + h * 0.84);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.22, w * 0.11, 0, Math.PI * 2);
  ctx.fill();
}

export function ETicketCard({
  ticket,
  logoDataUrl,
  onRegisterAnother,
  registerAnotherLabel,
  onNotify,
}: ETicketCardProps) {
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [qrFailed, setQrFailed] = useState(false);
  const [waStatus, setWaStatus] = useState<WhatsAppNotificationResult | undefined>(
    ticket.waNotification,
  );
  const [resendingWa, setResendingWa] = useState(false);

  const bibValue = String(ticket.bib || '-');
  const isPublicParticipant = String(ticket.nip || '').trim().toUpperCase() === 'UMUM';

  useEffect(() => {
    setWaStatus(ticket.waNotification);
  }, [ticket.bib, ticket.waNotification]);

  useEffect(() => {
    const canvas = qrCanvasRef.current;
    if (!canvas || !bibValue || bibValue === '-') return;

    QRCode.toCanvas(
      canvas,
      bibValue,
      {
        width: 190,
        margin: 1,
        color: {
          dark: '#022c22',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'H',
      },
      (err) => {
        setQrFailed(Boolean(err));
      },
    );
  }, [bibValue]);

  const qrUrl =
    waStatus?.qrUrl ||
    `https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=12&data=${encodeURIComponent(bibValue)}`;

  const waDigits = normalizeWaDigits(waStatus?.phone || ticket.wa);
  const waShareMessage = [
    '*E-TICKET FUN RUN RAMADHAN 2027*',
    EVENT_CONFIG.theme,
    '',
    `Nomor BIB: *${bibValue}*`,
    `Nama Peserta: *${String(ticket.nama || '-').toUpperCase()}*`,
    isPublicParticipant
      ? 'Kategori: Peserta Umum (Non-Karyawan)'
      : `NIP Karyawan: ${ticket.nip || '-'}`,
    '',
    'QR Code Check-In:',
    qrUrl,
    '',
    'Tunjukkan QR Code & Nomor BIB ini kepada panitia saat pengambilan Race Pack.',
  ].join('\n');

  const waShareUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waShareMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(waShareMessage)}`;

  const handleResendWa = async () => {
    if (bibValue === '-' || resendingWa) return;
    setResendingWa(true);
    try {
      const res = await resendWhatsAppNotification(bibValue);
      if (res.waNotification) {
        setWaStatus(res.waNotification);
      }
      if (res.success && res.waNotification?.sent) {
        onNotify?.(
          res.waNotification.message || `Notifikasi WhatsApp berhasil dikirim ulang ke +${res.waNotification.phone || waDigits}.`,
          'success',
        );
      } else {
        onNotify?.(
          res.waNotification?.message || res.message || 'Gagal mengirim ulang notifikasi WhatsApp.',
          'warning',
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi server WhatsApp.';
      setWaStatus({
        sent: false,
        status: 'error',
        phone: waDigits || undefined,
        qrUrl,
        message: msg,
      });
      onNotify?.(msg, 'error');
    } finally {
      setResendingWa(false);
    }
  };

  const handleDownloadPng = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 440;
    canvas.height = 590;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#022c22';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 185, 22, 70, 52, 12);
    ctx.fill();

    let logoDrawn = false;
    if (logoDataUrl) {
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = logoDataUrl;
        });
        ctx.drawImage(img, 191, 26, 58, 44);
        logoDrawn = true;
      } catch {
        logoDrawn = false;
      }
    }
    if (!logoDrawn) {
      drawFallbackLogo(ctx, 191, 26, 58, 44);
    }

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FUN RUN RAMADHAN 2027', 220, 98);

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '10px sans-serif';
    ctx.fillText(EVENT_CONFIG.theme.toUpperCase(), 220, 116);

    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 85, 134, 270, 270, 20);
    ctx.fill();

    const qrSource = qrCanvasRef.current;
    if (qrSource && !qrFailed) {
      ctx.drawImage(qrSource, 125, 174, 190, 190);
    } else {
      ctx.fillStyle = '#022c22';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(bibValue, 220, 275);
    }

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(bibValue, 220, 452);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(String(ticket.nama || '').toUpperCase(), 220, 486);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(
      isPublicParticipant ? 'PESERTA UMUM (NON-KARYAWAN)' : `NIP: ${ticket.nip || '-'}`,
      220,
      512,
    );

    ctx.fillStyle = '#d1fae5';
    ctx.font = '14px sans-serif';
    ctx.fillText('FUN RUN RAMADHAN 2027', 220, 538);

    const link = document.createElement('a');
    const safeName = String(ticket.nama || 'peserta').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
    link.download = `ETicket_${bibValue}_${safeName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section className="glass-gold rounded-3xl p-6 md:p-10 text-center max-w-xl mx-auto">
      <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold mb-4">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>
          {ticket.duplicatePrevented
            ? 'PESERTA SUDAH TERDAFTAR SEBELUMNYA'
            : 'PENDAFTARAN BERHASIL TERDAFTAR'}
        </span>
      </div>

      <h3 className="text-2xl font-extrabold text-white">E-Ticket &amp; QR Code Registrasi</h3>
      <p className="text-xs text-emerald-100/80 mt-1">
        Simpan atau unduh E-Ticket ini untuk dipindai panitia saat pengambilan Race Pack.
      </p>

      <div className="my-6 p-6 rounded-3xl bg-white text-slate-900 shadow-2xl inline-block w-full max-w-xs">
        <div className="flex items-center justify-center gap-2.5 pb-3 mb-4 border-b border-slate-200">
          <CompanyLogo logoDataUrl={logoDataUrl} sizeClass="w-10 h-10" variant="ticket" alt="Logo Perusahaan" />
          <div className="text-left">
            <p className="text-[10px] font-extrabold tracking-widest text-emerald-800 uppercase leading-none">
              OFFICIAL E-TICKET
            </p>
            <p className="text-xs font-black text-slate-900 mt-0.5">FUN RUN RAMADHAN 2027</p>
          </div>
        </div>

        <div className="flex justify-center">
          {!qrFailed ? (
            <canvas ref={qrCanvasRef} className="w-[190px] h-[190px]" />
          ) : (
            <div className="p-4 rounded-2xl border-2 border-emerald-950 bg-white text-center w-48">
              <div className="text-[10px] font-extrabold tracking-widest text-emerald-800 uppercase mb-1">
                QR CODE BIB
              </div>
              <div className="px-2 py-3 rounded-xl bg-emerald-950 text-amber-300 font-mono font-black text-lg tracking-wider">
                {bibValue}
              </div>
              <div className="text-[10px] text-slate-500 mt-1.5">Tunjukkan kode ini saat Check-In</div>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200">
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
            NOMOR BIB PESERTA
          </p>
          <p className="text-3xl font-black text-slate-900 tracking-tight tabular-nums">{bibValue}</p>
          <p className="text-sm font-bold text-slate-800 mt-1">{String(ticket.nama || '').toUpperCase()}</p>
          <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
            {isPublicParticipant
              ? 'Kategori: Peserta Umum (Non-Karyawan)'
              : `NIP Karyawan: ${ticket.nip || '-'}`}
          </p>
          <p className="text-xs text-slate-500 mt-1">Fun Run Ramadhan 2027</p>
        </div>
      </div>

      {/* Status Notifikasi WhatsApp */}
      <div
        className={`mb-5 p-4 rounded-2xl border text-left text-xs leading-relaxed ${
          waStatus?.sent
            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
            : 'bg-amber-500/15 border-amber-400/40 text-amber-100'
        }`}
      >
        <div className="flex items-start gap-2.5">
          {waStatus?.sent ? (
            <MessageCircle className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="space-y-1">
            <p className={`font-bold ${waStatus?.sent ? 'text-emerald-300' : 'text-amber-300'}`}>
              {waStatus?.sent
                ? 'Notifikasi WhatsApp Otomatis Terkirim'
                : waStatus?.status === 'duplicate_skipped'
                  ? 'Notifikasi WhatsApp Sebelumnya Dilewati'
                  : 'Notifikasi WhatsApp Otomatis Belum Terkirim'}
            </p>
            <p className="opacity-90">
              {waStatus?.sent
                ? `QR Code & Nomor BIB ${bibValue} sudah dikirim otomatis ke WhatsApp +${waStatus.phone || waDigits} tanpa perlu klik manual.`
                : waStatus?.message ||
                  'Gateway WhatsApp otomatis belum merespons. Anda dapat menekan "Kirim Ulang WA", "Kirim ke WhatsApp", atau mengunduh E-Ticket PNG di bawah ini.'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 justify-center">
        <button
          type="button"
          onClick={() => void handleDownloadPng()}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm shadow-lg transition cursor-pointer touch-manipulation"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Unduh E-Ticket (PNG)</span>
        </button>

        {!waStatus?.sent && (
          <a
            href={waShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm shadow-lg transition touch-manipulation"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Kirim ke WhatsApp</span>
          </a>
        )}

        {bibValue !== '-' && (
          <button
            type="button"
            onClick={() => void handleResendWa()}
            disabled={resendingWa}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-100 font-semibold text-sm border border-white/15 transition cursor-pointer touch-manipulation disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${resendingWa ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{resendingWa ? 'Mengirim Ulang...' : 'Kirim Ulang WA'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRegisterAnother}
          className={`inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition cursor-pointer touch-manipulation ${
            waStatus?.sent || bibValue === '-' ? 'sm:col-span-2' : ''
          }`}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{registerAnotherLabel || 'Daftarkan Peserta Lain (Maks. 2/NIP)'}</span>
        </button>
      </div>
    </section>
  );
}
