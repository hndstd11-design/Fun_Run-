import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, UserPlus, CheckCircle2 } from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';
import { EVENT_CONFIG } from '../config';
import type { RegisterResponse } from '../types';

interface ETicketCardProps {
  ticket: RegisterResponse;
  logoDataUrl?: string | null;
  onRegisterAnother: () => void;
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

export function ETicketCard({ ticket, logoDataUrl, onRegisterAnother }: ETicketCardProps) {
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [qrFailed, setQrFailed] = useState(false);

  const bibValue = String(ticket.bib || '-');

  useEffect(() => {
    const canvas = qrCanvasRef.current;
    if (!canvas || !bibValue || bibValue === '-') return;

    QRCode.toCanvas(
      canvas,
      bibValue,
      {
        width: 196,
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

  const handleDownloadPng = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#022c22';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle top border accent
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, 0, canvas.width, 6);

    // Logo frame
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 200, 28, 80, 58, 14);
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
        ctx.drawImage(img, 208, 34, 64, 46);
        logoDrawn = true;
      } catch {
        logoDrawn = false;
      }
    }
    if (!logoDrawn) {
      drawFallbackLogo(ctx, 208, 34, 64, 46);
    }

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FUN RUN RAMADHAN 2027', 240, 118);

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(EVENT_CONFIG.theme.toUpperCase(), 240, 138);

    // White QR container
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 100, 162, 280, 280, 22);
    ctx.fill();

    const qrSource = qrCanvasRef.current;
    if (qrSource && !qrFailed) {
      ctx.drawImage(qrSource, 132, 194, 216, 216);
    } else {
      ctx.fillStyle = '#022c22';
      ctx.font = 'bold 30px monospace';
      ctx.fillText(bibValue, 240, 312);
    }

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 42px "JetBrains Mono", monospace';
    ctx.fillText(bibValue, 240, 494);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(ticket.nama || '').toUpperCase(), 240, 530);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`NIP: ${ticket.nip || '-'}  ·  BIB: ${ticket.namaBib || '-'}`, 240, 558);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Tunjukkan E-Ticket ini saat pengambilan Race Pack', 240, 594);

    const link = document.createElement('a');
    const safeName = String(ticket.nama || 'peserta').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
    link.download = `ETicket_${bibValue}_${safeName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section className="max-w-xl mx-auto rounded-2xl bg-[#042b22]/90 border border-amber-400/35 p-6 sm:p-8 text-center space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-emerald-300 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {ticket.duplicatePrevented
              ? 'Data sudah terdaftar sebelumnya'
              : 'Pendaftaran berhasil disimpan ke Spreadsheet'}
          </span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">E-Ticket &amp; QR Code Registrasi</h2>
        <p className="text-sm text-emerald-100/75 max-w-md mx-auto">
          Simpan atau unduh E-Ticket ini untuk dipindai panitia saat pengambilan Race Pack.
        </p>
      </div>

      {/* Physical-style white ticket block */}
      <div className="mx-auto w-full max-w-xs rounded-2xl bg-white text-slate-900 p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-center gap-3 pb-3 border-b border-slate-200">
          <CompanyLogo logoDataUrl={logoDataUrl} sizeClass="w-11 h-11" alt="Logo E-Ticket" />
          <div className="text-left">
            <p className="text-[11px] font-bold text-emerald-800 leading-tight">Official E-Ticket</p>
            <p className="text-xs font-extrabold text-slate-900 leading-tight">Fun Run Ramadhan 2027</p>
          </div>
        </div>

        <div className="flex items-center justify-center py-1">
          {!qrFailed ? (
            <canvas ref={qrCanvasRef} className="w-48 h-48 rounded-lg" />
          ) : (
            <div className="w-48 h-48 rounded-xl border-2 border-emerald-950 flex flex-col items-center justify-center p-4">
              <p className="text-xs font-semibold text-emerald-800">Kode BIB</p>
              <p className="font-mono font-extrabold text-2xl text-emerald-950 mt-1">{bibValue}</p>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-200 space-y-1">
          <p className="text-[11px] font-semibold text-emerald-800">Nomor BIB Peserta</p>
          <p className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 tracking-tight">
            {bibValue}
          </p>
          <p className="text-sm font-bold text-slate-900">{String(ticket.nama || '').toUpperCase()}</p>
          <p className="text-xs text-slate-600 tabular-nums">
            NIP {ticket.nip || '-'} · Nama BIB: {ticket.namaBib || '-'}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          Unduh E-Ticket (PNG)
        </button>
        <button
          type="button"
          onClick={onRegisterAnother}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-emerald-400/25 hover:bg-white/5 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <UserPlus className="w-4 h-4" />
          Daftarkan Peserta Lain
        </button>
      </div>
    </section>
  );
}
