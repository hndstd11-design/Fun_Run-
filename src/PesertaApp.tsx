import { useCallback, useEffect, useState } from 'react';
import { QuotaModal } from './components/QuotaModal';
import { ParticipantPage } from './components/ParticipantPage';
import { EVENT_CONFIG } from './config';
import { fetchCompanyLogoDataUrl, fetchRegistrationSummary } from './services/gasApi';
import type { RegistrationSummary, ToastMessage, ToastType } from './types';

export default function PesertaApp() {
  const [summary, setSummary] = useState<RegistrationSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [quotaModalOpen, setQuotaModalOpen] = useState(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((message: string, type: ToastType) => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const data = await fetchRegistrationSummary();
      setSummary(data);
    } catch {
      // Tetap biarkan angka default hingga endpoint merespons
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const loadLogo = useCallback(async () => {
    try {
      const res = await fetchCompanyLogoDataUrl(EVENT_CONFIG.logoFileId);
      if (res?.success && res.dataUrl) {
        setLogoDataUrl(res.dataUrl);
      }
    } catch {
      // CompanyLogo memakai fallback Drive URL dan SVG
    }
  }, []);

  useEffect(() => {
    void refreshSummary();
    void loadLogo();
  }, [refreshSummary, loadLogo]);

  const toastClasses: Record<ToastType, string> = {
    success: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
    info: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
    warning: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
    error: 'bg-rose-500/20 border-rose-400/50 text-rose-200',
  };

  return (
    <div className="min-h-screen selection:bg-amber-400 selection:text-emerald-950 relative">
      {/* Ambient Glowing Orbs (matching Apps Script Peserta.html) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-6 md:py-10 space-y-6">
        <ParticipantPage
          summary={summary}
          summaryLoading={summaryLoading}
          onRefreshSummary={() => void refreshSummary()}
          onOpenQuotaModal={() => {
            setQuotaModalOpen(true);
            void refreshSummary();
          }}
          logoDataUrl={logoDataUrl}
          onNotify={notify}
          toast={toast}
          toastClasses={toastClasses}
          onCloseToast={() => setToast(null)}
        />
      </div>

      <QuotaModal
        open={quotaModalOpen}
        onClose={() => setQuotaModalOpen(false)}
        summary={summary}
        loading={summaryLoading}
        onRefresh={() => void refreshSummary()}
      />
    </div>
  );
}
