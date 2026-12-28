import { useState } from 'react';
import { LOGO_CANDIDATE_URLS } from '../config';

interface CompanyLogoProps {
  logoDataUrl?: string | null;
  sizeClass?: string;
  alt?: string;
  variant?: 'header' | 'ticket';
}

export function CompanyLogo({
  logoDataUrl,
  sizeClass = 'w-20 h-20 md:w-24 md:h-24',
  alt = 'Logo Perusahaan Fun Run Ramadhan 2027',
  variant = 'header',
}: CompanyLogoProps) {
  const [attempt, setAttempt] = useState(0);
  const [useFallbackSvg, setUseFallbackSvg] = useState(false);

  const src = logoDataUrl || LOGO_CANDIDATE_URLS[attempt] || '';

  const handleError = () => {
    if (logoDataUrl) {
      setUseFallbackSvg(true);
      return;
    }
    if (attempt + 1 < LOGO_CANDIDATE_URLS.length) {
      setAttempt((prev) => prev + 1);
    } else {
      setUseFallbackSvg(true);
    }
  };

  const containerClass =
    variant === 'ticket'
      ? `${sizeClass} shrink-0 rounded-lg bg-emerald-950 flex items-center justify-center p-1 overflow-hidden`
      : `${sizeClass} shrink-0 rounded-2xl bg-white/95 p-2 shadow-xl border-2 border-amber-400/60 flex items-center justify-center overflow-hidden`;

  return (
    <div className={containerClass}>
      {!useFallbackSvg && src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
          onError={handleError}
        />
      ) : (
        <svg viewBox="0 0 120 120" className="w-full h-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="frrCorpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="100%" stopColor="#022c22" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="108" height="108" rx="22" fill="url(#frrCorpGrad)" />
          <path d="M34 78 L54 34 L68 62 L80 44 L92 78 Z" fill="#fbbf24" />
          <circle cx="80" cy="30" r="8" fill="#34d399" />
          <text
            x="60"
            y="99"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="13"
            letterSpacing="1.5"
          >
            CORPORATE
          </text>
        </svg>
      )}
    </div>
  );
}
