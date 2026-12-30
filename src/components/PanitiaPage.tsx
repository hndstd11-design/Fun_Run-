import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Lock,
  RefreshCw,
  Link2,
  Camera,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  X,
  Download,
  MessageCircle,
} from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';
import { QrScannerPanel } from './QrScannerPanel';
import { EVENT_CONFIG, getPesertaPageUrl, getUmumPageUrl } from '../config';
import {
  checkInParticipant,
  fetchParticipants,
  resendWhatsAppNotification,
  verifyPanitiaPin,
} from '../services/gasApi';
import type { CheckInResponse, Participant, ToastMessage, ToastType } from '../types';

interface PanitiaPageProps {
  logoDataUrl?: string | null;
  onNotify: (message: string, type: ToastType) => void;
  toast: ToastMessage | null;
  onCloseToast: () => void;
}

type StatusFilter = 'all' | 'checked' | 'pending';

function isCheckedIn(status: string): boolean {
  return String(status || '').toLowerCase().includes('sudah');
}

function hasMedicalNote(medis: string): boolean {
  const clean = String(medis || '').trim().toLowerCase();
  return Boolean(clean && clean !== 'tidak ada' && clean !== '-' && clean !== 'normal');
}

function csvEscape(value: string): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function PanitiaPage({
  logoDataUrl,
  onNotify,
  toast,
  onCloseToast,
}: PanitiaPageProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [checkingIn, setCheckingIn] = useState(false);
  const [resendingWa, setResendingWa] = useState(false);
  const [scanResult, setScanResult] = useState<CheckInResponse | null>(null);
  const [lastFromAuto, setLastFromAuto] = useState(false);

  const loadParticipants = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const list = await fetchParticipants();
      setParticipants(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengambil data dari Spreadsheet.';
      setLoadError(msg);
      onNotify(`Gagal membaca data dari Google Sheets: ${msg}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    if (unlocked) {
      void loadParticipants();
    }
  }, [unlocked, loadParticipants]);

  const handleVerifyPin = async (e: FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) {
      setPinError('PIN Panitia salah! Silakan masukkan PIN yang benar (1234).');
      return;
    }
    setVerifyingPin(true);
    setPinError('');
    try {
      const res = await verifyPanitiaPin(pinInput);
      if (res.success) {
        setUnlocked(true);
        setPinInput('');
      } else {
        setPinError(res.message || 'PIN Panitia salah! Silakan masukkan PIN yang benar (1234).');
      }
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleProcessCheckIn = async (bibCode: string, fromAutoScan: boolean) => {
    const clean = bibCode.trim().toUpperCase();
    if (!clean) return;

    setCheckingIn(true);
    setLastFromAuto(fromAutoScan);
    try {
      const res = await checkInParticipant(clean);
      setScanResult(res);
      if (res.success && res.participant) {
        onNotify(
          res.alreadyCheckedIn
            ? `${res.participant.nama} (BIB: ${res.participant.bib}) sudah check-in sebelumnya.`
            : fromAutoScan
              ? `Auto Check-In Berhasil: ${res.participant.nama} (BIB: ${res.participant.bib})`
              : `Check-In Berhasil: ${res.participant.nama} (BIB: ${res.participant.bib})`,
          res.alreadyCheckedIn ? 'warning' : 'success',
        );
        void loadParticipants();
      } else {
        onNotify(res.message || 'Nomor BIB tidak ditemukan.', 'error');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal terhubung ke server.';
      setScanResult({ success: false, message: msg });
      onNotify(msg, 'error');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleResendWa = async (bibCode: string) => {
    const clean = bibCode.trim().toUpperCase();
    if (!clean || resendingWa) return;
    setResendingWa(true);
    try {
      const res = await resendWhatsAppNotification(clean);
      if (res.success && res.waNotification?.sent) {
        onNotify(
          res.waNotification.message || `QR Code & BIB ${clean} berhasil dikirim ulang ke WhatsApp peserta.`,
          'success',
        );
      } else {
        onNotify(
          res.waNotification?.message || res.message || `Gagal mengirim ulang WhatsApp untuk BIB ${clean}.`,
          'warning',
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi server WhatsApp.';
      onNotify(msg, 'error');
    } finally {
      setResendingWa(false);
    }
  };

  const handleCopyParticipantLink = async () => {
    const url = getPesertaPageUrl();
    try {
      await navigator.clipboard.writeText(url);
      onNotify(`Link Form Peserta (Karyawan) berhasil disalin: ${url}`, 'info');
    } catch {
      onNotify(`Link Form Peserta (Karyawan): ${url}`, 'info');
    }
  };

  const handleCopyUmumLink = async () => {
    const url = getUmumPageUrl();
    try {
      await navigator.clipboard.writeText(url);
      onNotify(`Link Form Peserta Umum (Tanpa NIP) berhasil disalin: ${url}`, 'info');
    } catch {
      onNotify(`Link Form Peserta Umum (Tanpa NIP): ${url}`, 'info');
    }
  };

  const handleExportCsv = () => {
    if (participants.length === 0) {
      onNotify('Belum ada data peserta untuk diekspor.', 'warning');
      return;
    }
    const headers = [
      'No BIB',
      'NIP',
      'Nama Lengkap',
      'Nama di BIB',
      'Jenis Kelamin',
      'Usia',
      'No WhatsApp',
      'Email',
      'Kontak Darurat',
      'Riwayat Medis',
      'Status Check-In',
      'Waktu Check-In',
    ];
    const rows = participants.map((p) => [
      p.bib,
      p.nip,
      p.nama,
      p.namaBib,
      p.gender,
      p.usia,
      p.wa,
      p.email || '',
      p.darurat,
      p.medis,
      p.statusCheckIn || 'Belum Check-in',
      p.waktuCheckIn || '',
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Rekap_Peserta_FunRun_Ramadhan_2027.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const total = participants.length;
    const checked = participants.filter((p) => isCheckedIn(p.statusCheckIn)).length;
    const pending = total - checked;
    const remainingGlobal = Math.max(0, EVENT_CONFIG.maxTotalQuota - total);
    const percent = total > 0 ? Math.round((checked / total) * 100) : 0;
    return { total, checked, pending, remainingGlobal, percent };
  }, [participants]);

  const filteredParticipants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return participants.filter((p) => {
      const done = isCheckedIn(p.statusCheckIn);
      if (statusFilter === 'checked' && !done) return false;
      if (statusFilter === 'pending' && done) return false;
      if (!q) return true;
      return (
        String(p.bib || '').toLowerCase().includes(q) ||
        String(p.nip || '').toLowerCase().includes(q) ||
        String(p.nama || '').toLowerCase().includes(q) ||
        String(p.namaBib || '').toLowerCase().includes(q)
      );
    });
  }, [participants, searchQuery, statusFilter]);

  const toastStyles: Record<ToastType, string> = {
    success: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
    info: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
    error: 'bg-rose-500/20 border-rose-400/50 text-rose-200',
    warning: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
  };

  return (
    <>
      {/* Header Khusus Panitia + Logo Perusahaan (exact match Panitia.html) */}
      <header className="glass rounded-3xl p-6 md:p-8 mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <CompanyLogo logoDataUrl={logoDataUrl} sizeClass="w-16 h-16 md:w-20 md:h-20" />
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold tracking-wider uppercase mb-2">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PANEL KHUSUS PANITIA • FUN RUN RAMADHAN 2027</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              Dashboard Rekap &amp; Auto-Scanner QR Check-In
            </h1>
            <p className="text-emerald-100/70 text-xs md:text-sm mt-1">
              {EVENT_CONFIG.theme.toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center md:justify-end gap-2">
          {unlocked && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-emerald-200 transition cursor-pointer touch-manipulation inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ekspor CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleCopyParticipantLink()}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-amber-300 transition cursor-pointer touch-manipulation inline-flex items-center gap-1.5"
          >
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Link Karyawan</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCopyUmumLink()}
            className="px-4 py-2.5 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/35 text-xs font-bold text-emerald-200 transition cursor-pointer touch-manipulation inline-flex items-center gap-1.5"
          >
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Link Umum (Non-NIP)</span>
          </button>
        </div>
      </header>

      {/* Notifikasi Inline Panitia */}
      {toast && (
        <div
          role="status"
          className={`mb-6 p-4 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-3 ${toastStyles[toast.type]}`}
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

      {/* PIN Gate Panitia */}
      {!unlocked ? (
        <div className="glass rounded-3xl p-8 max-w-md mx-auto text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300 mx-auto mb-4">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-white">Verifikasi Akses Panitia</h2>
          <p className="text-xs text-emerald-200/75 mt-1 mb-5">
            Masukkan PIN Panitia untuk membuka Scanner QR &amp; Data Peserta (Default:{' '}
            <strong>1234</strong>).
          </p>
          <form onSubmit={(e) => void handleVerifyPin(e)} className="flex gap-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                if (pinError) setPinError('');
              }}
              placeholder="PIN (1234)"
              aria-label="PIN Panitia"
              className="w-full px-4 py-3 rounded-xl input-glass text-center text-lg font-bold tracking-widest"
            />
            <button
              type="submit"
              disabled={verifyingPin}
              className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm shrink-0 cursor-pointer touch-manipulation disabled:opacity-60"
            >
              {verifyingPin ? '...' : 'Masuk'}
            </button>
          </form>
          {pinError && (
            <p className="text-xs text-rose-300 font-semibold mt-3">{pinError}</p>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass rounded-2xl p-5">
              <p className="text-xs text-emerald-200/70 font-medium">Total Terdaftar</p>
              <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">{stats.total}</p>
              <p className="text-[11px] text-amber-300 mt-1">
                Dari Kuota {EVENT_CONFIG.maxTotalQuota} Peserta
              </p>
            </div>
            <div className="glass rounded-2xl p-5">
              <p className="text-xs text-emerald-200/70 font-medium">Sisa Kuota Global</p>
              <p className="text-3xl font-extrabold text-amber-300 mt-1 tabular-nums">
                {stats.remainingGlobal}
              </p>
              <p className="text-[11px] text-emerald-200/70 mt-1">
                Batas: {EVENT_CONFIG.registrationDeadline}
              </p>
            </div>
            <div className="glass rounded-2xl p-5">
              <p className="text-xs text-emerald-200/70 font-medium">Sudah Check-In</p>
              <p className="text-3xl font-extrabold text-emerald-400 mt-1 tabular-nums">
                {stats.checked}
              </p>
              <p className="text-[11px] text-emerald-200/70 mt-1 tabular-nums">
                {stats.percent}% Kehadiran
              </p>
            </div>
            <div className="glass rounded-2xl p-5">
              <p className="text-xs text-emerald-200/70 font-medium">Belum Check-In</p>
              <p className="text-3xl font-extrabold text-rose-300 mt-1 tabular-nums">
                {stats.pending}
              </p>
              <p className="text-[11px] text-emerald-200/70 mt-1">
                Menunggu pengambilan Race Pack
              </p>
            </div>
          </div>

          {/* Scanner QR Otomatis & Verifikasi Check-In */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 glass rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Camera className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  <span>Auto-Scanner QR Check-In</span>
                </h3>
                <button
                  type="button"
                  onClick={() => void loadParticipants()}
                  disabled={loading}
                  className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-amber-300 font-semibold touch-manipulation cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{loading ? 'Memuat...' : 'Sinkron Data'}</span>
                </button>
              </div>

              <QrScannerPanel
                onScanCode={(code, fromAuto) => void handleProcessCheckIn(code, fromAuto)}
                checkingIn={checkingIn}
                onNotify={onNotify}
              />
            </div>

            {/* Hasil Scan & Detail Verifikasi Peserta */}
            <div className="lg:col-span-7 glass rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white mb-4">Hasil Verifikasi Peserta</h3>
                {!scanResult ? (
                  <div className="p-6 rounded-2xl bg-emerald-950/60 border border-white/10 text-center text-sm text-emerald-200/70">
                    Belum ada QR Code yang dipindai. Aktifkan <strong>"Live Auto-Scan"</strong> untuk
                    check-in otomatis saat QR diarahkan ke kamera, atau masukkan Nomor BIB (mis.{' '}
                    <strong>10001</strong> / <strong>10002</strong>).
                  </div>
                ) : !scanResult.success || !scanResult.participant ? (
                  <div className="p-4 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-rose-200 font-bold flex items-center justify-center gap-2 text-sm">
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{scanResult.message || 'Data tidak ditemukan.'}</span>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-emerald-950/60 border border-white/10 text-left space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                      <div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                            scanResult.alreadyCheckedIn
                              ? 'bg-amber-400/20 text-amber-300'
                              : 'bg-emerald-500/25 text-emerald-300'
                          }`}
                        >
                          {scanResult.alreadyCheckedIn ? (
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {scanResult.alreadyCheckedIn
                            ? 'SUDAH CHECK-IN SEBELUMNYA'
                            : lastFromAuto
                              ? 'AUTO CHECK-IN QR BERHASIL'
                              : 'CHECK-IN BERHASIL'}
                        </span>
                        <h4 className="text-xl font-extrabold text-white mt-2">
                          {scanResult.participant.nama}
                        </h4>
                        <p className="text-xs text-emerald-200/75 tabular-nums">
                          BIB: <strong className="text-amber-300">{scanResult.participant.bib}</strong> (
                          {scanResult.participant.namaBib}) •{' '}
                          {String(scanResult.participant.nip || '').toUpperCase() === 'UMUM' ? (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-400/20 border border-emerald-400/40 text-emerald-200 font-bold">
                              UMUM
                            </span>
                          ) : (
                            <>
                              NIP: <strong>{scanResult.participant.nip || '-'}</strong>
                            </>
                          )}{' '}
                          • {scanResult.participant.gender}, {scanResult.participant.usia} Thn
                        </p>
                      </div>
                    </div>

                    {hasMedicalNote(scanResult.participant.medis) ? (
                      <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-bold">
                        PERHATIAN MEDIS: {scanResult.participant.medis} | Kontak Darurat:{' '}
                        {scanResult.participant.darurat}
                      </div>
                    ) : (
                      <div className="text-xs text-emerald-200/80">
                        <strong>Kontak Darurat:</strong> {scanResult.participant.darurat} •{' '}
                        <strong>Medis:</strong> Normal
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-2 border-t border-white/10">
                      <span className="text-emerald-200/60 tabular-nums">
                        Waktu Check-In: {scanResult.participant.waktuCheckIn || '-'}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleResendWa(scanResult.participant!.bib)}
                        disabled={resendingWa}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs transition cursor-pointer touch-manipulation disabled:opacity-60"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{resendingWa ? 'Mengirim WA...' : 'Kirim Ulang WA (QR + BIB)'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabel Daftar Peserta */}
          <div className="glass rounded-3xl p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-base font-bold text-white">Daftar Peserta Terdaftar</h3>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-emerald-950/70 border border-white/10">
                  {([
                    { id: 'all', label: `Semua (${stats.total})` },
                    { id: 'checked', label: `Check-In (${stats.checked})` },
                    { id: 'pending', label: `Menunggu (${stats.pending})` },
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer tabular-nums whitespace-nowrap ${
                        statusFilter === tab.id
                          ? 'bg-amber-400 text-emerald-950 font-bold'
                          : 'text-emerald-200/75 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, NIP, atau BIB..."
                className="px-4 py-2 rounded-xl input-glass text-xs w-full md:w-72"
              />
            </div>

            {loadError && !loading && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-200 font-semibold">
                {loadError}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-white/10 text-amber-300 uppercase">
                  <tr>
                    <th className="px-3 py-3 rounded-l-xl">No. BIB</th>
                    <th className="px-3 py-3">NIP</th>
                    <th className="px-3 py-3">Nama Lengkap</th>
                    <th className="px-3 py-3">Jenis Kelamin</th>
                    <th className="px-3 py-3">Riwayat Medis</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 rounded-r-xl text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {loading && participants.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-emerald-200/70">
                        Memuat data peserta dari Google Sheets...
                      </td>
                    </tr>
                  ) : filteredParticipants.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-emerald-200/70">
                        {searchQuery || statusFilter !== 'all'
                          ? `Tidak ada peserta yang cocok dengan filter.`
                          : 'Belum ada data peserta di sheet Data_Peserta.'}
                      </td>
                    </tr>
                  ) : (
                    filteredParticipants.map((p) => {
                      const isDone = isCheckedIn(p.statusCheckIn);
                      const hasMedis = hasMedicalNote(p.medis);
                      return (
                        <tr key={`${p.bib}-${p.nip}-${p.nama}`} className="hover:bg-white/5 transition">
                          <td className="px-3 py-3 font-extrabold text-amber-300 tabular-nums whitespace-nowrap">
                            {p.bib}
                          </td>
                          <td className="px-3 py-3 font-mono text-xs text-emerald-200 tabular-nums whitespace-nowrap">
                            {String(p.nip || '').toUpperCase() === 'UMUM' ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-400/40 text-emerald-200 font-sans font-bold text-[10px] tracking-wide">
                                UMUM
                              </span>
                            ) : (
                              p.nip || '-'
                            )}
                          </td>
                          <td className="px-3 py-3">
                            <div className="font-bold text-white">{p.nama}</div>
                            <div className="text-[11px] text-emerald-200/60 tabular-nums">
                              BIB: {p.namaBib || '-'} • {p.wa || '-'}
                            </div>
                          </td>
                          <td className="px-3 py-3 text-emerald-100 whitespace-nowrap">
                            {p.gender || '-'} ({p.usia || '-'} Thn)
                          </td>
                          <td className="px-3 py-3">
                            {hasMedis ? (
                              <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 font-semibold">
                                {p.medis}
                              </span>
                            ) : (
                              <span className="text-emerald-200/50">Normal</span>
                            )}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {isDone ? (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                                Check-In
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                                Menunggu
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => void handleProcessCheckIn(p.bib, false)}
                              disabled={checkingIn}
                              className={`px-3 py-1.5 rounded-lg touch-manipulation cursor-pointer disabled:opacity-50 ${
                                isDone
                                  ? 'bg-white/10 text-slate-300'
                                  : 'bg-emerald-500 text-emerald-950 font-bold'
                              }`}
                            >
                              {isDone ? 'Detail' : 'Check-In'}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
