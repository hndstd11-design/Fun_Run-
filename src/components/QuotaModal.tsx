import { Calendar, Megaphone, Sparkles, Lock } from 'lucide-react';
import { EVENT_CONFIG } from '../config';
import type { RegistrationSummary } from '../types';

interface QuotaModalProps {
  open: boolean;
  onClose: () => void;
  summary: RegistrationSummary | null;
  loading: boolean;
  onRefresh: () => void;
}

export function QuotaModal({ open, onClose, summary, loading }: QuotaModalProps) {
  if (!open) return null;

  const maxTotal = summary?.maxTotalQuota ?? EVENT_CONFIG.maxTotalQuota;
  const registered = summary ? summary.totalRegistered : null;
  const remaining = summary ? summary.remainingQuota : null;
  const deadline = summary?.deadline || EVENT_CONFIG.registrationDeadline;
  const isClosed = Boolean(summary?.isClosed || (remaining !== null && remaining <= 0));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quota-modal-title"
    >
      <div
        className={`rounded-3xl p-6 md:p-8 max-w-md w-full text-center space-y-5 relative overflow-hidden border shadow-[0_25px_60px_rgba(0,0,0,0.65)] backdrop-blur-2xl ${
          isClosed
            ? 'border-rose-400/50 bg-[linear-gradient(145deg,rgba(76,5,25,0.88),rgba(2,44,34,0.95))]'
            : 'border-amber-400/45 bg-[linear-gradient(145deg,rgba(6,78,59,0.88),rgba(2,44,34,0.94))]'
        }`}
      >
        {isClosed ? (
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-extrabold uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>PENDAFTARAN DITUTUP</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/45 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
            <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>INFORMASI KUOTA PENDAFTARAN</span>
          </div>
        )}

        <h2
          id="quota-modal-title"
          className="text-xl md:text-2xl font-extrabold text-white leading-snug"
        >
          Fun Run Ramadhan 2027
        </h2>

        {/* Statistik Kuota Global (200 Peserta) */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded-2xl bg-white/10 border border-white/15">
            <p className="text-[11px] text-emerald-200/80 font-medium">Total Kuota</p>
            <p className="text-2xl font-black text-white tabular-nums mt-0.5">{maxTotal}</p>
            <p className="text-[10px] text-emerald-300">Peserta</p>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40">
            <p className="text-[11px] text-emerald-200 font-medium">Sudah Daftar</p>
            <p className="text-2xl font-black text-emerald-300 tabular-nums mt-0.5">
              {loading && registered === null ? '...' : (registered ?? 0)}
            </p>
            <p className="text-[10px] text-emerald-200/80">Peserta</p>
          </div>
          <div
            className={`p-3 rounded-2xl border ${
              isClosed
                ? 'bg-rose-500/20 border-rose-400/45'
                : 'bg-amber-400/20 border-amber-400/45'
            }`}
          >
            <p className={`text-[11px] font-medium ${isClosed ? 'text-rose-200' : 'text-amber-200'}`}>
              Sisa Kuota
            </p>
            <p className={`text-2xl font-black tabular-nums mt-0.5 ${isClosed ? 'text-rose-300' : 'text-amber-300'}`}>
              {loading && remaining === null ? '...' : (remaining ?? maxTotal)}
            </p>
            <p className={`text-[10px] ${isClosed ? 'text-rose-200/80' : 'text-amber-200/80'}`}>
              {isClosed ? 'Kuota Penuh' : 'Slot Tersedia'}
            </p>
          </div>
        </div>

        {/* Informasi Batas Akhir / Penutupan Otomatis */}
        <div
          className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
            isClosed
              ? 'bg-black/40 border-rose-400/40'
              : 'bg-black/35 border-amber-400/35'
          }`}
        >
          {isClosed ? (
            <>
              <p className="text-rose-200 font-semibold uppercase tracking-wider text-[10px]">
                Status Pendaftaran
              </p>
              <p className="text-base font-extrabold text-rose-300">
                Kuota {maxTotal} Peserta Terpenuhi
              </p>
              <p className="text-[11px] text-emerald-100/80 pt-0.5 leading-relaxed">
                Terima kasih atas antusiasme Anda. Pendaftaran Fun Run Ramadhan 2027 telah ditutup otomatis karena seluruh slot sudah terisi.
              </p>
            </>
          ) : (
            <>
              <p className="text-emerald-200/80 font-semibold uppercase tracking-wider text-[10px]">
                Batas Akhir Pendaftaran
              </p>
              <p className="text-base font-extrabold text-amber-300 inline-flex items-center justify-center gap-1.5">
                <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{deadline}</span>
              </p>
              <p className="text-[11px] text-emerald-100/75 pt-0.5">
                Kuota maksimal <strong className="text-white">{EVENT_CONFIG.maxQuotaPerNip} orang per NIP</strong>. Pendaftaran ditutup otomatis jika kuota {maxTotal} peserta terpenuhi.
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className={`w-full py-3.5 rounded-2xl font-extrabold text-sm shadow-lg transition cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 ${
            isClosed
              ? 'bg-white/10 hover:bg-white/20 border border-white/20 text-white focus-visible:ring-rose-300'
              : 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-emerald-950 focus-visible:ring-amber-300'
          }`}
        >
          <span>{isClosed ? 'Tutup Informasi' : 'Lanjutkan ke Pendaftaran'}</span>
          {!isClosed && <Sparkles className="w-4 h-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
