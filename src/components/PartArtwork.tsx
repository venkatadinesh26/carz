import React, { useState } from 'react';
import { Wrench } from 'lucide-react';

interface PartArtworkProps {
  imageUrl?: string;
  imageKind?: string;
  alt: string;
  className?: string;
}

export const PartArtwork: React.FC<PartArtworkProps> = ({
  imageUrl,
  imageKind = 'part',
  alt,
  className = 'w-full h-full object-cover',
}) => {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={className}
      />
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(#0b132b 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      />
      <PartSvgSchematic kind={imageKind} />
      <span className="mt-3 text-[11px] font-mono tracking-wider text-slate-500 uppercase">
        OEM Spec Schematic
      </span>
    </div>
  );
};

const PartSvgSchematic: React.FC<{ kind: string }> = ({ kind }) => {
  const stroke = '#0B132B';
  const accent = '#EA580C';

  switch (kind) {
    case 'mirror':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20" fill="none" aria-hidden="true">
          <path d="M18 65 L35 65 L40 50 L24 50 Z" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M38 52 C42 30, 62 20, 95 22 C104 22, 108 32, 104 46 C100 58, 86 64, 58 62 L38 52 Z" stroke={stroke} strokeWidth="2.5" fill="white" />
          <path d="M46 48 C50 32, 66 26, 92 28 C98 28, 100 35, 97 44 C94 52, 82 56, 58 55 Z" stroke="#64748B" strokeWidth="1.5" />
          <path d="M46 56 L82 57" stroke={accent} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'wiper':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20" fill="none" aria-hidden="true">
          <path d="M15 62 Q60 22 105 56" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <path d="M18 66 Q60 28 102 60" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <rect x="52" y="34" width="16" height="9" rx="2" fill={accent} />
          <circle cx="60" cy="38.5" r="2" fill="white" />
        </svg>
      );
    case 'bumper':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20" fill="none" aria-hidden="true">
          <path d="M12 45 C14 30, 32 24, 60 24 C88 24, 106 30, 108 45 L104 64 C90 68, 30 68, 16 64 Z" stroke={stroke} strokeWidth="2.5" fill="white" />
          <path d="M36 42 L84 42 L80 56 L40 56 Z" stroke="#64748B" strokeWidth="2" />
          <circle cx="24" cy="48" r="5" stroke={accent} strokeWidth="2" />
          <circle cx="96" cy="48" r="5" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'steering':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20" fill="none" aria-hidden="true">
          <circle cx="60" cy="44" r="28" stroke={stroke} strokeWidth="5" />
          <circle cx="60" cy="44" r="9" stroke={stroke} strokeWidth="2.5" fill="white" />
          <path d="M34 44 L51 44 M69 44 L86 44 M60 53 L60 70" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <path d="M54 17 L66 17" stroke={accent} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'switch':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20" fill="none" aria-hidden="true">
          <rect x="26" y="20" width="68" height="50" rx="8" stroke={stroke} strokeWidth="2.5" fill="white" />
          <rect x="36" y="30" width="18" height="14" rx="2" stroke={stroke} strokeWidth="2" />
          <rect x="64" y="30" width="18" height="14" rx="2" stroke={accent} strokeWidth="2" />
          <rect x="36" y="50" width="18" height="12" rx="2" stroke="#64748B" strokeWidth="1.8" />
          <rect x="64" y="50" width="18" height="12" rx="2" stroke="#64748B" strokeWidth="1.8" />
        </svg>
      );
    case 'filter':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20" fill="none" aria-hidden="true">
          <rect x="22" y="22" width="76" height="46" rx="4" stroke={stroke} strokeWidth="2.5" fill="white" />
          {[32, 42, 52, 62, 72, 82, 92].map((x) => (
            <line key={x} x1={x} y1="25" x2={x} y2="65" stroke="#64748B" strokeWidth="1.8" />
          ))}
          <rect x="22" y="22" width="76" height="6" fill={accent} />
        </svg>
      );
    case 'tpms':
    case 'ambient':
    case 'safety':
    case 'taillight':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20" fill="none" aria-hidden="true">
          <rect x="24" y="24" width="72" height="42" rx="8" stroke={stroke} strokeWidth="2.5" fill="white" />
          <circle cx="46" cy="45" r="10" stroke={accent} strokeWidth="2.5" />
          <path d="M64 38 L86 38 M64 46 L86 46 M64 54 L78 54" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
          <Wrench className="w-8 h-8 text-[#0B132B]" />
        </div>
      );
  }
};
