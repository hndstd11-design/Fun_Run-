import { useState, type FormEvent } from 'react';
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Lock,
  RefreshCw,
  Sparkles,
  Moon,
  X,
} from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';
import { ETicketCard } from './ETicketCard';
import { EVENT_CONFIG } from '../config';
import { checkNipEligibility, registerParticipant } from '../services/gasApi';
import type {
  NipEligibilityResponse,
  RegisterResponse,
  RegistrationSummary,
  ToastMessage,
  ToastType,
} from '../types';

interface ParticipantPageProps {
  summary: RegistrationSummary | null;
  summaryLoading: boolean;
  onRefreshSummary: () => void;
  onOpenQuotaModal: () => void;
  logoDataUrl?: string | null;
  onNotify: (message: string, type: ToastType) => void;
  toast: ToastMessage | null;
  toastClasses: Record<ToastType, string>;
  onCloseToast: () => void;
}

function parseDobDate(rawVal: string): Date | null {
  const s = rawVal.trim();
  if (!s) return null;

  const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const y = parseInt(isoMatch[1], 10);
    const m = parseInt(isoMatch[2], 10) - 1;
    const d = parseInt(isoMatch[3], 10);
    const dt = new Date(y, m, d);
    if (dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d) return dt;
  }
  return null;
}

function computeAge(dobStr: string): string {
  const dob = parseDobDate(dobStr);
  if (!dob) return '';
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 ? String(age) : '0';
}

export function ParticipantPage({
  summary,
  summaryLoading,
  onRefreshSummary,
  onOpenQuotaModal,
  logoDataUrl,
  onNotify,
  toast,
  toastClasses,
  onCloseToast,
}: ParticipantPageProps) {
  const [nipInput, setNipInput] = useState('');
  const [checkingNip, setCheckingNip] = useState(false);
  const [nipResult, setNipResult] = useState<NipEligibilityResponse | null>(null);

  // Biodata fields
  const [nama, setNama] = useState('');
  const [namaBib, setNamaBib] = useState('');
  const [gender, setGender] = useState('');
  const [tglLahir, setTglLahir] = useState('');
  const [usia, setUsia] = useState('');
  const [wa, setWa] = useState('');
  const [email, setEmail] = useState('');
  const [darurat, setDarurat] = useState('');
  const [medis, setMedis] = useState('');
  const [agreement, setAgreement] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState<RegisterResponse | null>(null);

  const isNipVerified = Boolean(nipResult?.valid && nipResult?.registered && !nipResult?.isQuotaFull);

  const handleNipInputChange = (value: string) => {
    const upper = value.toUpperCase();
    setNipInput(upper);
    if (nipResult && nipResult.nip !== upper.trim()) {
      setNipResult(null);
    }
  };

  const handleCheckNip = async () => {
    const clean = nipInput.trim().toUpperCase();
    if (!clean) {
      onNotify('Silakan masukkan NIP Karyawan terlebih dahulu.', 'warning');
      return;
    }

    setCheckingNip(true);
    try {
      const res = await checkNipEligibility(clean);
      setNipResult(res);
      if (!res.valid || !res.registered) {
        onNotify(res.message || 'NIP tidak terdaftar.', 'error');
      } else if (res.isQuotaFull) {
        onNotify(res.message || 'Kuota NIP sudah penuh.', 'warning');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gangguan koneksi ke Google Sheets.';
      onNotify(`Gagal memverifikasi NIP: ${message}`, 'error');
    } finally {
      setCheckingNip(false);
    }
  };

  const handleDobChange = (value: string) => {
    setTglLahir(value);
    setUsia(computeAge(value));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!isNipVerified || !nipResult?.nip) {
      onNotify('Silakan verifikasi NIP Karyawan terlebih dahulu dan pastikan kuota masih tersedia.', 'error');
      return;
    }

    const calculatedAge = tglLahir ? computeAge(tglLahir) : usia;
    if (calculatedAge && calculatedAge !== usia) {
      setUsia(calculatedAge);
    }

    const missing: string[] = [];
    if (!nama.trim()) missing.push('Nama Lengkap');
    if (!namaBib.trim()) missing.push('Nama di BIB');
    if (!gender.trim()) missing.push('Jenis Kelamin');
    if (!tglLahir.trim()) missing.push('Tanggal Lahir');
    if (!calculatedAge) missing.push('Usia (pilih tanggal lahir valid)');
    if (!wa.trim()) missing.push('Nomor WhatsApp');
    if (!email.trim()) missing.push('Alamat Email');
    if (!darurat.trim()) missing.push('Kontak Darurat');
    if (!medis.trim()) missing.push('Riwayat Medis');
    if (!agreement) missing.push('Centang Persetujuan Pernyataan');

    if (missing.length > 0) {
      onNotify(`Lengkapi kolom wajib berikut sebelum mendaftar: ${missing.join(', ')}.`, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerParticipant({
        nip: nipResult.nip,
        nama: nama.trim(),
        namaBib: namaBib.trim().toUpperCase().slice(0, 12),
        gender,
        tglLahir,
        usia: calculatedAge,
        wa: wa.trim(),
        email: email.trim(),
        kategori: 'Fun Run',
        jersey: '-',
        darurat: darurat.trim(),
        medis: medis.trim(),
      });

      if (res && res.success) {
        setTicket(res);
        onRefreshSummary();
        onNotify(
          res.duplicatePrevented
            ? `Data atas nama ${res.nama} sudah terdaftar (BIB ${res.bib}).`
            : `Pendaftaran berhasil! Nomor BIB Anda: ${res.bib}.`,
          'success',
        );
      } else {
        onNotify(res?.message || 'Terjadi kesalahan saat menyimpan ke Spreadsheet.', 'error');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gangguan jaringan.';
      onNotify(`Gagal menyimpan data: ${message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForAnotherParticipant = () => {
    const savedNip = nipResult?.nip || nipInput;
    setTicket(null);
    setNama('');
    setNamaBib('');
    setGender('');
    setTglLahir('');
    setUsia('');
    setWa('');
    setEmail('');
    setDarurat('');
    setMedis('');
    setAgreement(false);
    setNipInput(savedNip);
    if (savedNip) {
      void (async () => {
        setCheckingNip(true);
        try {
          const updated = await checkNipEligibility(savedNip);
          setNipResult(updated);
        } catch {
          setNipResult(null);
        } finally {
          setCheckingNip(false);
        }
      })();
    }
  };

  const maxTotal = summary?.maxTotalQuota ?? EVENT_CONFIG.maxTotalQuota;
  const totalRegistered = summary?.totalRegistered ?? 0;
  const remainingQuota = summary?.remainingQuota ?? maxTotal;
  const deadline = summary?.deadline || EVENT_CONFIG.registrationDeadline;
  const isQuotaClosed = Boolean(summary?.isClosed || (summary && remainingQuota <= 0));

  return (
    <>
      {/* Header Banner Khusus Peserta + Logo Perusahaan (exact match Peserta.html) */}
      <header className="glass rounded-3xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="shrink-0 flex flex-col items-center">
            <CompanyLogo logoDataUrl={logoDataUrl} sizeClass="w-20 h-20 md:w-24 md:h-24" />
            <span className="text-[10px] font-bold tracking-widest uppercase text-amber-300 mt-2">
              OFFICIAL EVENT
            </span>
          </div>

          <div className="text-center md:text-left flex-1">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-3">
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PORTAL PENDAFTARAN KARYAWAN &amp; KELUARGA • 2027</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
              BERLARI MENJEMPUT BERKAH,
              <br className="hidden md:inline" />{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300">
                MELANGKAH MENUJU RAMADHAN
              </span>
            </h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-3">
              <span className="text-xs text-emerald-100/80">
                Maksimal <strong>{EVENT_CONFIG.maxQuotaPerNip} Peserta per NIP</strong> • Batas Akhir:{' '}
                <strong className="text-amber-300">{deadline}</strong>
              </span>
              <button
                type="button"
                onClick={onOpenQuotaModal}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition cursor-pointer touch-manipulation tabular-nums ${
                  isQuotaClosed
                    ? 'bg-rose-500/20 hover:bg-rose-500/30 border-rose-400/45 text-rose-200'
                    : 'bg-amber-400/20 hover:bg-amber-400/30 border-amber-400/40 text-amber-300'
                }`}
              >
                <BarChart3 className="w-3 h-3" aria-hidden="true" />
                <span>
                  {isQuotaClosed
                    ? `Kuota Penuh (${maxTotal}/${maxTotal})`
                    : `Cek Sisa Kuota (${summaryLoading && !summary ? '...' : remainingQuota}/${maxTotal})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Notifikasi Inline Global */}
      {toast && (
        <div
          role="status"
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-3 ${toastClasses[toast.type]}`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={onCloseToast}
            aria-label="Tutup notifikasi"
            className="text-white/70 hover:text-white px-2 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {ticket ? (
        <ETicketCard
          ticket={ticket}
          logoDataUrl={logoDataUrl}
          onRegisterAnother={resetForAnotherParticipant}
          onNotify={onNotify}
        />
      ) : isQuotaClosed ? (
        <section className="glass-modal-closed rounded-3xl p-8 md:p-10 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center mx-auto text-rose-300">
            <Lock className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-extrabold uppercase tracking-wider">
              PENDAFTARAN DITUTUP
            </span>
            <h2 className="text-2xl font-extrabold text-white">
              Kuota {maxTotal} Peserta Sudah Terpenuhi
            </h2>
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              Terima kasih atas antusiasme Anda. Seluruh slot Fun Run Ramadhan 2027 ({totalRegistered}/{maxTotal}) telah terisi sehingga formulir pendaftaran dikunci otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshSummary}
            disabled={summaryLoading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${summaryLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{summaryLoading ? 'Memeriksa...' : 'Cek Ulang Status Kuota'}</span>
          </button>
        </section>
      ) : (
        <div className="glass rounded-3xl p-6 md:p-10 space-y-6">
          {/* LANGKAH 1: VERIFIKASI NIP KARYAWAN */}
          <div className="p-5 md:p-6 rounded-2xl bg-emerald-950/75 border border-amber-400/40 space-y-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-400 text-emerald-950 text-[11px] font-extrabold uppercase">
                Langkah 1 • Wajib
              </span>
              <h2 className="text-lg font-bold text-white mt-1">Verifikasi NIP Karyawan</h2>
              <p className="text-xs text-emerald-200/75">
                Masukkan NIP Karyawan untuk mengecek status kepesertaan &amp; sisa kuota (Maks.{' '}
                <strong>{EVENT_CONFIG.maxQuotaPerNip} orang/NIP</strong>).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={nipInput}
                onChange={(e) => handleNipInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleCheckNip();
                  }
                }}
                placeholder="Masukkan NIP Karyawan (Contoh: EMP001 atau 9299)"
                aria-label="NIP Karyawan"
                className="w-full px-4 py-3.5 rounded-xl input-glass text-sm uppercase font-bold tracking-wider"
              />
              <button
                type="button"
                onClick={() => void handleCheckNip()}
                disabled={checkingNip}
                className="px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold text-sm shrink-0 shadow-lg transition cursor-pointer touch-manipulation inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>{checkingNip ? 'Memeriksa NIP...' : 'Cek NIP & Kuota'}</span>
              </button>
            </div>

            {/* NIP Verification Status Panel */}
            {nipResult && (
              <div className="pt-2">
                {!nipResult.valid || !nipResult.registered ? (
                  <div className="p-4 rounded-2xl bg-rose-500/20 border border-rose-400/50 text-rose-100 space-y-1.5">
                    <div className="flex items-center gap-2 font-extrabold text-rose-300 text-sm">
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>AKSES REGISTRASI DITOLAK</span>
                    </div>
                    <p className="text-xs leading-relaxed">
                      {nipResult.message || 'NIP tidak valid atau gagal terhubung ke database.'}
                    </p>
                    <p className="text-[11px] text-rose-200/75">
                      Pastikan NIP yang dimasukkan benar atau hubungi bagian HR / Panitia jika NIP Anda belum tercantum.
                    </p>
                  </div>
                ) : (
                  <div
                    className={`p-4 rounded-2xl border space-y-2 ${
                      nipResult.isQuotaFull
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-100'
                        : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span
                          className={`text-xs font-extrabold uppercase inline-flex items-center gap-1.5 ${
                            nipResult.isQuotaFull ? 'text-amber-300' : 'text-emerald-300'
                          }`}
                        >
                          {nipResult.isQuotaFull ? (
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {nipResult.isQuotaFull
                            ? `KUOTA NIP SUDAH PENUH (${nipResult.usedQuota}/${nipResult.maxQuota})`
                            : 'NIP TERVERIFIKASI'}
                        </span>
                        <p className="text-sm font-bold text-white mt-0.5">
                          {nipResult.namaKaryawan}{' '}
                          <span className="text-xs font-normal text-emerald-200/75">
                            • {nipResult.isQuotaFull ? nipResult.nip : nipResult.divisi || 'Karyawan'}
                          </span>
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                          nipResult.isQuotaFull
                            ? 'bg-rose-500/30 border border-rose-400/50 text-rose-200'
                            : 'bg-amber-400 text-emerald-950'
                        }`}
                      >
                        {nipResult.isQuotaFull
                          ? 'Sisa Kuota: 0'
                          : `Sisa Kuota: ${nipResult.remainingQuota} dari ${nipResult.maxQuota}`}
                      </span>
                    </div>

                    <p className="text-[11px] opacity-85 leading-relaxed">
                      {nipResult.isQuotaFull
                        ? nipResult.message
                        : `Maksimal kuota pendaftaran adalah ${EVENT_CONFIG.maxQuotaPerNip} peserta per NIP. Nomor BIB diberikan otomatis berurutan mulai dari ${EVENT_CONFIG.bibStartNumber}.`}
                    </p>

                    {nipResult.registeredList && nipResult.registeredList.length > 0 ? (
                      <div className="mt-3 pt-3 border-t border-white/10">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-2">
                          Daftar Peserta Terdaftar pada NIP {nipResult.nip} ({nipResult.usedQuota}/
                          {nipResult.maxQuota}):
                        </p>
                        <div className="space-y-1.5">
                          {nipResult.registeredList.map((item, idx) => (
                            <div
                              key={`${item.bib}-${idx}`}
                              className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 font-bold flex items-center justify-center text-[11px]">
                                  {idx + 1}
                                </span>
                                <span className="font-bold text-white">{item.nama}</span>
                              </div>
                              <span className="text-[11px] text-emerald-200/80 font-mono">
                                BIB: {item.bib}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 pt-3 border-t border-white/10 text-xs text-emerald-200/75">
                        Belum ada peserta yang didaftarkan menggunakan NIP <strong>{nipResult.nip}</strong>.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* LANGKAH 2: BIODATA PESERTA */}
          {isNipVerified && (
            <div className="space-y-6 pt-2 border-t border-white/10">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-extrabold uppercase">
                  Langkah 2 • Semua Kolom Wajib Diisi
                </span>
                <h2 className="text-xl font-bold text-white mt-1">Biodata Peserta</h2>
                <p className="text-xs text-emerald-200/70 mt-0.5">
                  Seluruh kolom di bawah ini bersifat wajib (<span className="text-amber-400">*</span>).
                </p>
              </div>

              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="regNama" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                      Nama Lengkap Peserta (Sesuai KTP) <span className="text-amber-400">*</span>
                    </label>
                    <input
                      id="regNama"
                      type="text"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Contoh: NOVIA HENDRI"
                      className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="regNamaBib" className="block text-xs font-semibold text-emerald-200">
                        Nama di BIB (Maks. 12 Karakter) <span className="text-amber-400">*</span>
                      </label>
                      <span className="text-[11px] text-amber-300 font-mono tabular-nums">
                        {namaBib.length}/12
                      </span>
                    </div>
                    <input
                      id="regNamaBib"
                      type="text"
                      maxLength={12}
                      value={namaBib}
                      onChange={(e) => setNamaBib(e.target.value.toUpperCase())}
                      placeholder="Contoh: HENDRI"
                      className="w-full px-4 py-3 rounded-xl input-glass text-sm uppercase font-bold tracking-wider"
                    />
                  </div>

                  <div>
                    <label htmlFor="regGender" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                      Jenis Kelamin <span className="text-amber-400">*</span>
                    </label>
                    <select
                      id="regGender"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                    >
                      <option value="">-- Pilih Jenis Kelamin --</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="regTglLahir" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                      Tanggal Lahir <span className="text-amber-400">*</span>
                    </label>
                    <input
                      id="regTglLahir"
                      type="date"
                      value={tglLahir}
                      onChange={(e) => handleDobChange(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="regUsia" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                      Usia (Otomatis) <span className="text-amber-400">*</span>
                    </label>
                    <input
                      id="regUsia"
                      type="number"
                      readOnly
                      value={usia}
                      placeholder="Terisi otomatis dari tanggal lahir"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-amber-300 font-bold text-sm cursor-not-allowed tabular-nums"
                    />
                  </div>

                  <div>
                    <label htmlFor="regWa" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                      Nomor WhatsApp Aktif <span className="text-amber-400">*</span>
                    </label>
                    <input
                      id="regWa"
                      type="tel"
                      value={wa}
                      onChange={(e) => setWa(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="regEmail" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                      Alamat Email Aktif <span className="text-amber-400">*</span>
                    </label>
                    <input
                      id="regEmail"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@perusahaan.co.id"
                      className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="regDarurat" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                      Kontak Darurat (Nama &amp; No. HP) <span className="text-amber-400">*</span>
                    </label>
                    <input
                      id="regDarurat"
                      type="text"
                      value={darurat}
                      onChange={(e) => setDarurat(e.target.value)}
                      placeholder="Contoh: ARSY (081298765432)"
                      className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="regMedis" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                      Riwayat Medis / Kondisi Kesehatan <span className="text-amber-400">*</span>
                    </label>
                    <input
                      id="regMedis"
                      type="text"
                      value={medis}
                      onChange={(e) => setMedis(e.target.value)}
                      placeholder="Wajib diisi (Contoh: Tidak ada / Asma ringan / Alergi obat)"
                      className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreement}
                    onChange={(e) => setAgreement(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded accent-amber-400 shrink-0"
                  />
                  <span className="text-xs text-emerald-100/80 leading-relaxed">
                    Saya menyatakan bahwa data yang diinput benar, peserta merupakan karyawan atau keluarga inti karyawan bersangkutan, dan dalam kondisi sehat jasmani untuk mengikuti{' '}
                    <strong>Fun Run Ramadhan 2027</strong>. <span className="text-amber-400">*</span>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-emerald-950 font-extrabold text-base shadow-xl shadow-amber-500/20 transition transform active:scale-[0.99] touch-manipulation cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>
                    {submitting
                      ? 'Menyimpan ke Spreadsheet...'
                      : 'Daftar Sekarang & Dapatkan QR Code E-Ticket'}
                  </span>
                  {!submitting && <Sparkles className="w-4 h-4" aria-hidden="true" />}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
}
