import { useState, type FormEvent } from 'react';
import {
  BarChart3,
  Lock,
  RefreshCw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';
import { ETicketCard } from './ETicketCard';
import { EVENT_CONFIG } from '../config';
import { registerPublicParticipant } from '../services/gasApi';
import type {
  RegisterResponse,
  RegistrationSummary,
  ToastMessage,
  ToastType,
} from '../types';

interface PublicParticipantPageProps {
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

export function PublicParticipantPage({
  summary,
  summaryLoading,
  onRefreshSummary,
  onOpenQuotaModal,
  logoDataUrl,
  onNotify,
  toast,
  toastClasses,
  onCloseToast,
}: PublicParticipantPageProps) {
  const [nama, setNama] = useState('');
  const [namaBib, setNamaBib] = useState('');
  const [gender, setGender] = useState('');
  const [tglLahir, setTglLahir] = useState('');
  const [usia, setUsia] = useState('');
  const [wa, setWa] = useState('');
  const [email, setEmail] = useState('');
  const [instansi, setInstansi] = useState('');
  const [darurat, setDarurat] = useState('');
  const [medis, setMedis] = useState('');
  const [agreement, setAgreement] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState<RegisterResponse | null>(null);

  const handleDobChange = (value: string) => {
    setTglLahir(value);
    setUsia(computeAge(value));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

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
      const res = await registerPublicParticipant({
        nama: nama.trim(),
        namaBib: namaBib.trim().toUpperCase().slice(0, 12),
        gender,
        tglLahir,
        usia: calculatedAge,
        wa: wa.trim(),
        email: email.trim(),
        instansi: instansi.trim(),
        kategori: 'Umum (Non-Karyawan)',
        jersey: instansi.trim() || '-',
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

  const resetForm = () => {
    setTicket(null);
    setNama('');
    setNamaBib('');
    setGender('');
    setTglLahir('');
    setUsia('');
    setWa('');
    setEmail('');
    setInstansi('');
    setDarurat('');
    setMedis('');
    setAgreement(false);
  };

  const maxTotal = summary?.maxTotalQuota ?? EVENT_CONFIG.maxTotalQuota;
  const totalRegistered = summary?.totalRegistered ?? 0;
  const remainingQuota = summary?.remainingQuota ?? maxTotal;
  const deadline = summary?.deadline || EVENT_CONFIG.registrationDeadline;
  const isQuotaClosed = Boolean(summary?.isClosed || (summary && remainingQuota <= 0));

  return (
    <>
      {/* Header Banner Khusus Peserta Umum (Tanpa NIP) */}
      <header className="glass rounded-3xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="shrink-0 flex flex-col items-center">
            <CompanyLogo logoDataUrl={logoDataUrl} sizeClass="w-20 h-20 md:w-24 md:h-24" />
            <span className="text-[10px] font-bold tracking-widest uppercase text-amber-300 mt-2">
              OFFICIAL EVENT
            </span>
          </div>

          <div className="text-center md:text-left flex-1">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/35 text-emerald-200 text-xs font-semibold tracking-wider uppercase mb-3">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PORTAL PESERTA UMUM / NON-KARYAWAN • 2027</span>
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
                Pendaftaran <strong>Tanpa Perlu NIP</strong> • Batas Akhir:{' '}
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

      {/* Notifikasi Inline */}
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
          onRegisterAnother={resetForm}
          registerAnotherLabel="Daftarkan Peserta Umum Lain"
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
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-extrabold uppercase">
              Formulir Peserta Umum • Tanpa NIP
            </span>
            <h2 className="text-xl font-bold text-white mt-1.5">Biodata Peserta</h2>
            <p className="text-xs text-emerald-200/70 mt-0.5">
              Khusus peserta non-karyawan. Lengkapi seluruh kolom bertanda (<span className="text-amber-400">*</span>) untuk mendapatkan Nomor BIB &amp; QR Code E-Ticket.
            </p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="pubNama" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Nama Lengkap Peserta (Sesuai KTP) <span className="text-amber-400">*</span>
                </label>
                <input
                  id="pubNama"
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: AHMAD FAUZI"
                  className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label htmlFor="pubNamaBib" className="block text-xs font-semibold text-emerald-200">
                    Nama di BIB (Maks. 12 Karakter) <span className="text-amber-400">*</span>
                  </label>
                  <span className="text-[11px] text-amber-300 font-mono tabular-nums">
                    {namaBib.length}/12
                  </span>
                </div>
                <input
                  id="pubNamaBib"
                  type="text"
                  maxLength={12}
                  value={namaBib}
                  onChange={(e) => setNamaBib(e.target.value.toUpperCase())}
                  placeholder="Contoh: FAUZI"
                  className="w-full px-4 py-3 rounded-xl input-glass text-sm uppercase font-bold tracking-wider"
                />
              </div>

              <div>
                <label htmlFor="pubGender" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Jenis Kelamin <span className="text-amber-400">*</span>
                </label>
                <select
                  id="pubGender"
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
                <label htmlFor="pubTglLahir" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Tanggal Lahir <span className="text-amber-400">*</span>
                </label>
                <input
                  id="pubTglLahir"
                  type="date"
                  value={tglLahir}
                  onChange={(e) => handleDobChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                />
              </div>

              <div>
                <label htmlFor="pubUsia" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Usia (Otomatis) <span className="text-amber-400">*</span>
                </label>
                <input
                  id="pubUsia"
                  type="number"
                  readOnly
                  value={usia}
                  placeholder="Terisi otomatis dari tanggal lahir"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-amber-300 font-bold text-sm cursor-not-allowed tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="pubWa" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Nomor WhatsApp Aktif <span className="text-amber-400">*</span>
                </label>
                <input
                  id="pubWa"
                  type="tel"
                  value={wa}
                  onChange={(e) => setWa(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                />
              </div>

              <div>
                <label htmlFor="pubEmail" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Alamat Email Aktif <span className="text-amber-400">*</span>
                </label>
                <input
                  id="pubEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                />
              </div>

              <div>
                <label htmlFor="pubInstansi" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Asal / Instansi / Komunitas <span className="text-emerald-200/50 font-normal">(Opsional)</span>
                </label>
                <input
                  id="pubInstansi"
                  type="text"
                  value={instansi}
                  onChange={(e) => setInstansi(e.target.value)}
                  placeholder="Contoh: Komunitas Lari / Tamu Undangan"
                  className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="pubDarurat" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Kontak Darurat (Nama &amp; No. HP) <span className="text-amber-400">*</span>
                </label>
                <input
                  id="pubDarurat"
                  type="text"
                  value={darurat}
                  onChange={(e) => setDarurat(e.target.value)}
                  placeholder="Contoh: SITI (081298765432)"
                  className="w-full px-4 py-3 rounded-xl input-glass text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="pubMedis" className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Riwayat Medis / Kondisi Kesehatan <span className="text-amber-400">*</span>
                </label>
                <input
                  id="pubMedis"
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
                Saya menyatakan bahwa data yang diinput benar dan dalam kondisi sehat jasmani untuk mengikuti{' '}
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
    </>
  );
}
