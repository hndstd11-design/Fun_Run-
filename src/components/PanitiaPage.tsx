import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Lock,
  RefreshCw,
  Copy,
  Download,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';
import { QrScannerPanel } from './QrScannerPanel';
import { EVENT_CONFIG, getPesertaPageUrl } from '../config';
import {
  checkInParticipant,
  fetchParticipants,
  verifyPanitiaPin,
} from '../services/gasApi';
import type { CheckInResponse, Participant, ToastType } from '../types';

interface PanitiaPageProps {
  logoDataUrl?: string | null;
  onNotify: (message: string, type: ToastType) => void;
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
      onNotify(msg, 'error');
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
      setPinError('Masukkan PIN Panitia terlebih dahulu.');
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
        setPinError(res.message || 'PIN Panitia salah.');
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
            ? `${res.participant.nama} (BIB ${res.participant.bib}) sudah check-in sebelumnya.`
            : `Check-in berhasil: ${res.participant.nama} (BIB ${res.participant.bib}).`,
          res.alreadyCheckedIn ? 'warning' : 'success',
        );
        void loadParticipants();
      } else {
        onNotify(res.message || 'Nomor BIB tidak ditemukan.', 'error');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses check-in.';
      setScanResult({ success: false, message: msg });
      onNotify(msg, 'error');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCopyParticipantLink = async () => {
    const url = getPesertaPageUrl();
    try {
      await navigator.clipboard.writeText(url);
      onNotify(`Link form peserta disalin: ${url}`, 'info');
    } catch {
      onNotify(`Salin manual link form peserta: ${url}`, 'info');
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

  if (!unlocked) {
    return (
      <section className="max-w-md mx-auto mt-8 rounded-2xl bg-[#042b22]/85 border border-emerald-500/25 p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center mx-auto text-amber-300">
          <Lock className="w-5 h-5" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-bold text-white">Akses Dashboard Panitia</h1>
          <p className="text-xs text-emerald-100/75 leading-relaxed">
            Masukkan PIN Panitia untuk membuka Scanner QR Check-In dan rekap data peserta dari Google Sheets (default: <span className="font-mono font-bold text-amber-300">1234</span>).
          </p>
        </div>

        <form onSubmit={(e) => void handleVerifyPin(e)} className="space-y-3">
          <input
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={pinInput}
            onChange={(e) => {
              setPinInput(e.target.value);
              if (pinError) setPinError('');
            }}
            placeholder="PIN Panitia"
            aria-label="PIN Panitia"
            className="w-full px-4 py-3 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white text-center text-lg font-mono font-bold tracking-widest focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
          />
          {pinError && <p className="text-xs font-semibold text-rose-300">{pinError}</p>}
          <button
            type="submit"
            disabled={verifyingPin}
            className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            {verifyingPin ? 'Memverifikasi...' : 'Buka Dashboard'}
          </button>
        </form>
      </section>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header banner */}
      <section className="rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CompanyLogo logoDataUrl={logoDataUrl} sizeClass="w-14 h-14" />
          <div>
            <p className="text-xs font-medium text-amber-300">Panel Panitia · Fun Run Ramadhan 2027</p>
            <h1 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
              Rekap Peserta &amp; Scanner QR Check-In
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleCopyParticipantLink()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-400/25 hover:bg-white/5 text-emerald-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            Salin Link Form
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-400/25 hover:bg-white/5 text-emerald-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={() => void loadParticipants()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Memuat...' : 'Sinkron Data'}
          </button>
        </div>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-5">
          <p className="text-xs text-emerald-200/70">Total Terdaftar</p>
          <p className="text-3xl font-extrabold text-white font-mono tabular-nums mt-1">{stats.total}</p>
          <p className="text-xs text-emerald-200/60 mt-1">Dari kuota {EVENT_CONFIG.maxTotalQuota}</p>
        </div>
        <div className="rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-5">
          <p className="text-xs text-emerald-200/70">Sisa Kuota Global</p>
          <p className="text-3xl font-extrabold text-amber-300 font-mono tabular-nums mt-1">{stats.remainingGlobal}</p>
          <p className="text-xs text-emerald-200/60 mt-1">Batas {EVENT_CONFIG.registrationDeadline}</p>
        </div>
        <div className="rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-5">
          <p className="text-xs text-emerald-200/70">Sudah Check-In</p>
          <p className="text-3xl font-extrabold text-emerald-300 font-mono tabular-nums mt-1">{stats.checked}</p>
          <p className="text-xs text-emerald-200/60 mt-1 font-mono tabular-nums">{stats.percent}% kehadiran</p>
        </div>
        <div className="rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-5">
          <p className="text-xs text-emerald-200/70">Belum Check-In</p>
          <p className="text-3xl font-extrabold text-rose-300 font-mono tabular-nums mt-1">{stats.pending}</p>
          <p className="text-xs text-emerald-200/60 mt-1">Menunggu race pack</p>
        </div>
      </section>

      {/* Scanner & Verification Result Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-6">
          <QrScannerPanel
            onScanCode={(code, fromAuto) => void handleProcessCheckIn(code, fromAuto)}
            checkingIn={checkingIn}
            onNotify={onNotify}
          />
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-6 flex flex-col">
          <h2 className="text-sm font-bold text-white mb-4">Hasil Verifikasi Check-In</h2>

          {!scanResult ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 border border-dashed border-emerald-500/25 rounded-xl text-sm text-emerald-100/65">
              Belum ada QR Code yang dipindai. Aktifkan kamera scanner, unggah foto QR, atau ketik nomor BIB untuk memproses check-in.
            </div>
          ) : !scanResult.success || !scanResult.participant ? (
            <div className="flex-1 rounded-xl bg-rose-950/50 border border-rose-400/40 p-6 flex items-start gap-3 text-rose-100">
              <XCircle className="w-5 h-5 shrink-0 text-rose-300 mt-0.5" />
              <div>
                <p className="font-bold">Check-in gagal</p>
                <p className="text-sm opacity-90 mt-1">{scanResult.message || 'Data peserta tidak ditemukan.'}</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-start gap-3 pb-4 border-b border-emerald-500/20">
                  {scanResult.alreadyCheckedIn ? (
                    <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p
                      className={`text-xs font-bold ${
                        scanResult.alreadyCheckedIn ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                    >
                      {scanResult.alreadyCheckedIn
                        ? 'Sudah check-in sebelumnya'
                        : lastFromAuto
                          ? 'Auto check-in QR berhasil'
                          : 'Check-in berhasil'}
                    </p>
                    <h3 className="text-2xl font-extrabold text-white mt-1">{scanResult.participant.nama}</h3>
                    <p className="text-xs text-emerald-100/75 mt-1 font-mono tabular-nums">
                      BIB {scanResult.participant.bib} ({scanResult.participant.namaBib || '-'}) · NIP {scanResult.participant.nip || '-'}
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <dt className="text-emerald-200/65">Jenis Kelamin / Usia</dt>
                    <dd className="text-white font-semibold mt-0.5">
                      {scanResult.participant.gender || '-'} · {scanResult.participant.usia || '-'} thn
                    </dd>
                  </div>
                  <div>
                    <dt className="text-emerald-200/65">Nomor WhatsApp</dt>
                    <dd className="text-white font-mono font-semibold mt-0.5">{scanResult.participant.wa || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-emerald-200/65">Kontak Darurat</dt>
                    <dd className="text-white font-semibold mt-0.5">{scanResult.participant.darurat || '-'}</dd>
                  </div>
                </dl>

                {hasMedicalNote(scanResult.participant.medis) ? (
                  <div className="rounded-xl bg-rose-950/60 border border-rose-400/45 p-3.5 text-xs text-rose-100">
                    <span className="font-bold text-rose-300">Perhatian medis: </span>
                    {scanResult.participant.medis}
                  </div>
                ) : (
                  <p className="text-xs text-emerald-200/75">
                    Riwayat medis: <strong className="text-white">Normal / Tidak ada catatan khusus</strong>
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-emerald-500/15 flex items-center justify-between text-xs text-emerald-200/65 font-mono tabular-nums">
                <span>Waktu Check-In</span>
                <span className="text-white">{scanResult.participant.waktuCheckIn || '-'}</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Participant Data Table */}
      <section className="rounded-2xl bg-[#042b22]/75 border border-emerald-500/20 p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <h2 className="text-base font-bold text-white whitespace-nowrap">Daftar Peserta</h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#021c16] border border-emerald-500/20">
              {([
                { id: 'all', label: `Semua (${stats.total})` },
                { id: 'checked', label: `Check-In (${stats.checked})` },
                { id: 'pending', label: `Menunggu (${stats.pending})` },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    statusFilter === tab.id
                      ? 'bg-amber-400 text-emerald-950 font-bold'
                      : 'text-emerald-100/70 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-emerald-200/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, NIP, atau BIB..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#021c16] border border-emerald-400/25 text-white placeholder:text-emerald-100/35 text-xs focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {loadError && !loading && (
          <div className="rounded-xl bg-rose-950/45 border border-rose-400/35 p-4 text-xs text-rose-100">
            {loadError}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-emerald-500/25 text-emerald-200/75">
                <th className="py-3 pr-3 font-semibold">BIB</th>
                <th className="py-3 px-3 font-semibold">NIP</th>
                <th className="py-3 px-3 font-semibold">Nama Peserta</th>
                <th className="py-3 px-3 font-semibold">Gender / Usia</th>
                <th className="py-3 px-3 font-semibold">Riwayat Medis</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 pl-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/15">
              {loading && participants.length === 0 ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="py-3.5">
                      <div className="h-5 rounded bg-emerald-500/10 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : filteredParticipants.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-emerald-200/65">
                    {searchQuery || statusFilter !== 'all'
                      ? 'Tidak ada peserta yang sesuai dengan filter.'
                      : 'Belum ada data peserta pada sheet Data_Peserta.'}
                  </td>
                </tr>
              ) : (
                filteredParticipants.map((p) => {
                  const done = isCheckedIn(p.statusCheckIn);
                  const medisAlert = hasMedicalNote(p.medis);
                  return (
                    <tr key={`${p.bib}-${p.nip}-${p.nama}`} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3 pr-3 font-mono font-bold tabular-nums text-amber-300 whitespace-nowrap">
                        {p.bib}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-emerald-100/85 whitespace-nowrap">
                        {p.nip || '-'}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-white">{p.nama}</p>
                        <p className="text-[11px] text-emerald-200/60 tabular-nums">
                          BIB: {p.namaBib || '-'} · {p.wa || '-'}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-emerald-100/85 whitespace-nowrap">
                        {p.gender || '-'} · {p.usia || '-'} thn
                      </td>
                      <td className="py-3 px-3">
                        {medisAlert ? (
                          <span className="text-rose-300 font-semibold">{p.medis}</span>
                        ) : (
                          <span className="text-emerald-200/55">Normal</span>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {done ? (
                          <span className="text-emerald-300 font-semibold">Sudah Check-In</span>
                        ) : (
                          <span className="text-amber-300/90 font-medium">Menunggu</span>
                        )}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => void handleProcessCheckIn(p.bib, false)}
                          disabled={checkingIn}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                            done
                              ? 'border border-emerald-400/20 text-emerald-100/80 hover:bg-white/5'
                              : 'bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-bold'
                          }`}
                        >
                          {done ? 'Detail' : 'Check-In'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
