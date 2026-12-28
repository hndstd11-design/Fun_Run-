import { useState, type FormEvent } from 'react';
import { Search, AlertTriangle, CheckCircle2, ArrowRight, RefreshCw, Lock } from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';
import { ETicketCard } from './ETicketCard';
import { EVENT_CONFIG } from '../config';
import { checkNipEligibility, registerParticipant } from '../services/gasApi';
import type {
  NipEligibilityResponse,
  RegisterResponse,
  RegistrationSummary,
  ToastType,
} from '../types';

interface ParticipantPageProps {
  summary: RegistrationSummary | null;
  summaryLoading: boolean;
  onRefreshSummary: () => void;
  logoDataUrl?: string | null;
  onNotify: (message: string, type: ToastType) => void;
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
  logoDataUrl,
  onNotify,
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
    if (!calculatedAge) missing.push('Usia');
    if (!wa.trim()) missing.push('Nomor WhatsApp');
    if (!email.trim()) missing.push('Alamat Email');
    if (!darurat.trim()) missing.push('Kontak Darurat');
    if (!medis.trim()) missing.push('Riwayat Medis');
    if (!agreement) missing.push('Persetujuan pernyataan');

    if (missing.length > 0) {
      onNotify(`Lengkapi kolom wajib berikut: ${missing.join(', ')}.`, 'error');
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
        onNotify(res?.message || 'Gagal menyimpan data pendaftaran ke Spreadsheet.', 'error');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gangguan koneksi.';
      onNotify(`Gagal menyimpan pendaftaran: ${message}`, 'error');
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
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Hero section */}
      <section className="rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          <CompanyLogo logoDataUrl={logoDataUrl} sizeClass="w-20 h-20" />
          <div className="flex-1 space-y-2.5">
            <p className="text-xs font-medium text-amber-300">
              Portal Pendaftaran Karyawan &amp; Keluarga · 2027
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight text-balance">
              Berlari Menjemput Berkah, Melangkah Menuju Ramadhan
            </h1>
            <p className="text-sm text-emerald-100/75">
              Maksimal {EVENT_CONFIG.maxQuotaPerNip} peserta per NIP · Batas akhir {deadline} · Nomor BIB otomatis mulai {EVENT_CONFIG.bibStartNumber}
            </p>
          </div>
        </div>

        {/* Clean hairline quota metrics strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 mt-6 border-t border-emerald-500/15">
          <div>
            <p className="text-xs text-emerald-200/70">Total Kuota</p>
            <p className="text-2xl font-bold text-white font-mono tabular-nums mt-0.5">{maxTotal}</p>
          </div>
          <div>
            <p className="text-xs text-emerald-200/70">Sudah Daftar</p>
            <p className="text-2xl font-bold text-emerald-300 font-mono tabular-nums mt-0.5">
              {summaryLoading ? '—' : totalRegistered}
            </p>
          </div>
          <div>
            <p className="text-xs text-emerald-200/70">Sisa Slot</p>
            <p
              className={`text-2xl font-bold font-mono tabular-nums mt-0.5 ${
                isQuotaClosed ? 'text-rose-300' : 'text-amber-300'
              }`}
            >
              {summaryLoading ? '—' : remainingQuota}
            </p>
          </div>
          <div className="flex flex-col justify-between items-start">
            <p className="text-xs text-emerald-200/70">Batas Akhir</p>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-sm font-bold text-white">{deadline}</p>
              <button
                type="button"
                onClick={onRefreshSummary}
                aria-label="Segarkan kuota"
                className="text-emerald-200/70 hover:text-amber-300 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${summaryLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {ticket ? (
        <ETicketCard
          ticket={ticket}
          logoDataUrl={logoDataUrl}
          onRegisterAnother={resetForAnotherParticipant}
        />
      ) : isQuotaClosed ? (
        <section className="rounded-2xl bg-[linear-gradient(145deg,rgba(76,5,25,0.45),rgba(4,43,34,0.85))] border border-rose-400/40 p-8 sm:p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-400/45 flex items-center justify-center mx-auto text-rose-300">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
              Pendaftaran Ditutup
            </p>
            <h2 className="text-2xl font-extrabold text-white">
              Kuota {maxTotal} Peserta Sudah Terpenuhi
            </h2>
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              Terima kasih atas antusiasme Anda. Seluruh slot Fun Run Ramadhan 2027 ({totalRegistered}/{maxTotal}) telah terisi sehingga formulir pendaftaran dikunci otomatis.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={onRefreshSummary}
              disabled={summaryLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-emerald-400/25 hover:bg-white/5 text-emerald-100 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${summaryLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{summaryLoading ? 'Memeriksa...' : 'Cek Ulang Status Kuota'}</span>
            </button>
          </div>
        </section>
      ) : (
        <div className="rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-6 sm:p-8 space-y-8">
          {/* Step 1: Verifikasi NIP */}
          <section className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-300">01. Verifikasi Karyawan</p>
              <h2 className="text-xl font-bold text-white">Cek NIP &amp; Kuota Tersedia</h2>
              <p className="text-sm text-emerald-100/75">
                Masukkan NIP karyawan untuk memvalidasi database Daftar Karyawan (maksimal {EVENT_CONFIG.maxQuotaPerNip} peserta per NIP).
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
                placeholder="Masukkan NIP (contoh: EMP001 atau 9299)"
                aria-label="NIP Karyawan"
                className="flex-1 px-4 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white placeholder:text-emerald-100/35 text-sm font-mono font-semibold uppercase tracking-wide focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-colors"
              />
              <button
                type="button"
                onClick={() => void handleCheckNip()}
                disabled={checkingNip}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4" />
                {checkingNip ? 'Memeriksa...' : 'Cek NIP & Kuota'}
              </button>
            </div>

            {/* NIP Status Result */}
            {nipResult && (
              <div
                className={`rounded-xl border p-4 space-y-3 text-sm ${
                  !nipResult.valid || !nipResult.registered
                    ? 'bg-rose-950/50 border-rose-400/40 text-rose-100'
                    : nipResult.isQuotaFull
                      ? 'bg-amber-950/45 border-amber-400/45 text-amber-100'
                      : 'bg-emerald-950/60 border-emerald-400/40 text-emerald-50'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    {!nipResult.valid || !nipResult.registered || nipResult.isQuotaFull ? (
                      <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-300" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-300" />
                    )}
                    <div>
                      <p className="font-bold">
                        {!nipResult.valid || !nipResult.registered
                          ? 'Akses registrasi ditolak'
                          : nipResult.isQuotaFull
                            ? `Kuota NIP penuh (${nipResult.usedQuota}/${nipResult.maxQuota})`
                            : `${nipResult.namaKaryawan || 'Karyawan Terdaftar'}`}
                      </p>
                      <p className="text-xs opacity-85 mt-0.5">
                        {nipResult.valid && nipResult.registered
                          ? `NIP ${nipResult.nip} · ${nipResult.divisi || 'Karyawan'} · Sisa kuota ${nipResult.remainingQuota} dari ${nipResult.maxQuota}`
                          : nipResult.message}
                      </p>
                    </div>
                  </div>
                </div>

                {nipResult.registeredList && nipResult.registeredList.length > 0 && (
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <p className="text-xs font-semibold text-amber-300">
                      Peserta terdaftar pada NIP {nipResult.nip}:
                    </p>
                    <div className="divide-y divide-white/10">
                      {nipResult.registeredList.map((item, idx) => (
                        <div key={`${item.bib}-${idx}`} className="py-1.5 flex items-center justify-between text-xs gap-4">
                          <span className="font-semibold text-white">
                            {idx + 1}. {item.nama}
                          </span>
                          <span className="font-mono tabular-nums text-emerald-200/85">
                            BIB {item.bib}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Step 2: Biodata Form */}
          {isNipVerified && (
            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="pt-8 border-t border-emerald-500/20 space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-emerald-300">02. Biodata Peserta</p>
                <h2 className="text-xl font-bold text-white">Lengkapi Data Peserta</h2>
                <p className="text-sm text-emerald-100/75">
                  Seluruh kolom bertanda bintang (<span className="text-amber-300">*</span>) wajib diisi.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="regNama" className="block text-xs font-semibold text-emerald-100">
                    Nama Lengkap (Sesuai KTP) <span className="text-amber-300">*</span>
                  </label>
                  <input
                    id="regNama"
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Novia Hendri"
                    className="w-full px-4 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white placeholder:text-emerald-100/35 text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="regNamaBib" className="text-xs font-semibold text-emerald-100">
                      Nama di BIB (Maks. 12 Karakter) <span className="text-amber-300">*</span>
                    </label>
                    <span className="text-xs font-mono tabular-nums text-amber-300">{namaBib.length}/12</span>
                  </div>
                  <input
                    id="regNamaBib"
                    type="text"
                    maxLength={12}
                    value={namaBib}
                    onChange={(e) => setNamaBib(e.target.value.toUpperCase())}
                    placeholder="Contoh: HENDRI"
                    className="w-full px-4 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white placeholder:text-emerald-100/35 text-sm font-mono font-bold uppercase tracking-wider focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="regGender" className="block text-xs font-semibold text-emerald-100">
                    Jenis Kelamin <span className="text-amber-300">*</span>
                  </label>
                  <select
                    id="regGender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                  >
                    <option value="">Pilih jenis kelamin</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2 space-y-1.5">
                    <label htmlFor="regTglLahir" className="block text-xs font-semibold text-emerald-100">
                      Tanggal Lahir <span className="text-amber-300">*</span>
                    </label>
                    <input
                      id="regTglLahir"
                      type="date"
                      value={tglLahir}
                      onChange={(e) => handleDobChange(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="regUsia" className="block text-xs font-semibold text-emerald-100">
                      Usia
                    </label>
                    <input
                      id="regUsia"
                      type="text"
                      readOnly
                      value={usia ? `${usia} thn` : ''}
                      placeholder="Auto"
                      className="w-full px-3 py-3 rounded-xl bg-white/5 border border-emerald-400/15 text-amber-300 font-mono font-bold tabular-nums text-sm text-center cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="regWa" className="block text-xs font-semibold text-emerald-100">
                    Nomor WhatsApp Aktif <span className="text-amber-300">*</span>
                  </label>
                  <input
                    id="regWa"
                    type="tel"
                    value={wa}
                    onChange={(e) => setWa(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full px-4 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white placeholder:text-emerald-100/35 text-sm font-mono focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="regEmail" className="block text-xs font-semibold text-emerald-100">
                    Alamat Email Aktif <span className="text-amber-300">*</span>
                  </label>
                  <input
                    id="regEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@perusahaan.co.id"
                    className="w-full px-4 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white placeholder:text-emerald-100/35 text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="regDarurat" className="block text-xs font-semibold text-emerald-100">
                    Kontak Darurat (Nama &amp; No. HP) <span className="text-amber-300">*</span>
                  </label>
                  <input
                    id="regDarurat"
                    type="text"
                    value={darurat}
                    onChange={(e) => setDarurat(e.target.value)}
                    placeholder="Contoh: Arsy (081298765432)"
                    className="w-full px-4 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white placeholder:text-emerald-100/35 text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="regMedis" className="block text-xs font-semibold text-emerald-100">
                    Riwayat Medis / Kondisi Kesehatan <span className="text-amber-300">*</span>
                  </label>
                  <input
                    id="regMedis"
                    type="text"
                    value={medis}
                    onChange={(e) => setMedis(e.target.value)}
                    placeholder="Contoh: Tidak ada / Asma ringan / Alergi obat"
                    className="w-full px-4 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white placeholder:text-emerald-100/35 text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={agreement}
                  onChange={(e) => setAgreement(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded accent-amber-400 shrink-0"
                />
                <span className="text-xs text-emerald-100/80 leading-relaxed">
                  Saya menyatakan data yang diisi benar, peserta merupakan karyawan atau keluarga inti karyawan terkait, dan dalam kondisi sehat jasmani untuk mengikuti <strong>Fun Run Ramadhan 2027</strong>. <span className="text-amber-300">*</span>
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold text-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>{submitting ? 'Menyimpan ke Spreadsheet...' : 'Daftar & Buat QR Code E-Ticket'}</span>
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
