import { X, RefreshCw } from 'lucide-react';
import { EVENT_CONFIG } from '../config';
import type { RegistrationSummary } from '../types';

interface QuotaModalProps {
  open: boolean;
  onClose: () => void;
  summary: RegistrationSummary | null;
  loading: boolean;
  onRefresh: () => void;
}

export function QuotaModal({ open, onClose, summary, loading, onRefresh }: QuotaModalProps) {
  if (!open) return null;

  const maxTotal = summary?.maxTotalQuota ?? EVENT_CONFIG.maxTotalQuota;
  const registered = summary?.totalRegistered ?? 0;
  const remaining = summary?.remainingQuota ?? maxTotal;
  const deadline = summary?.deadline || EVENT_CONFIG.registrationDeadline;
  const percent = maxTotal > 0 ? Math.min(100, Math.round((registered / maxTotal) * 100)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quota-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#042b22] border border-emerald-400/25 p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-amber-300">Informasi Kuota Pendaftaran</p>
            <h2 id="quota-modal-title" className="text-xl font-bold text-white mt-0.5">
              Fun Run Ramadhan 2027
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup informasi kuota"
            className="p-2 rounded-lg text-emerald-100/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center border-y border-emerald-500/20 py-4">
          <div>
            <p className="text-xs text-emerald-200/70">Total Kuota</p>
            <p className="text-2xl font-extrabold text-white font-mono tabular-nums mt-1">{maxTotal}</p>
            <p className="text-[11px] text-emerald-200/60">Peserta</p>
          </div>
          <div>
            <p className="text-xs text-emerald-200/70">Terdaftar</p>
            <p className="text-2xl font-extrabold text-emerald-300 font-mono tabular-nums mt-1">
              {loading ? '—' : registered}
            </p>
            <p className="text-[11px] text-emerald-200/60">Peserta</p>
          </div>
          <div>
            <p className="text-xs text-amber-200/80">Sisa Kuota</p>
            <p className="text-2xl font-extrabold text-amber-300 font-mono tabular-nums mt-1">
              {loading ? '—' : remaining}
            </p>
            <p className="text-[11px] text-emerald-200/60">Slot</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-emerald-100/80">
            <span>Keterisian kuota</span>
            <span className="font-mono tabular-nums text-amber-300 font-semibold">{percent}%</span>
          </div>
          <div className="h-2 rounded-full bg-emerald-950 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className="text-xs text-emerald-100/80 space-y-1.5 leading-relaxed">
          <p>
            Batas akhir pendaftaran: <strong className="text-amber-300">{deadline}</strong>
          </p>
          <p>
            Kuota maksimal <strong className="text-white">{EVENT_CONFIG.maxQuotaPerNip} peserta per NIP</strong>. Pendaftaran ditutup otomatis jika kuota {maxTotal} peserta terpenuhi.
          </p>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-400/25 hover:bg-white/5 text-emerald-100 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Perbarui
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Lanjutkan ke Pendaftaran
          </button>
        </div>
      </div>
    </div>
  );
}
