import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Palette } from 'lucide-react';
import { useI18n } from '../i18n';

export type MapStyleId = 'pastel' | 'peach' | 'mint' | 'classic';

interface MapStyleSwitcherProps {
  activeStyle: MapStyleId;
  onChange: (style: MapStyleId) => void;
}

const STYLE_OPTIONS: Array<{ id: MapStyleId; swatch: string }> = [
  { id: 'pastel', swatch: '#E9E2FA' },
  { id: 'peach', swatch: '#FCDDC7' },
  { id: 'mint', swatch: '#C9EFE2' },
  { id: 'classic', swatch: '#E2E8F0' },
];

export function MapStyleSwitcher({
  activeStyle,
  onChange,
}: MapStyleSwitcherProps): React.ReactElement {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 rounded-full border border-purple-100 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-700 shadow-sm backdrop-blur transition hover:border-brand-teal"
      >
        <Palette className="h-3.5 w-3.5 text-brand-teal" />
        <span>{t.map.mapStyles[activeStyle]}</span>
        <ChevronDown
          className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-1.5 w-40 overflow-hidden rounded-2xl border border-purple-100 bg-white/95 p-1 shadow-xl backdrop-blur">
          {STYLE_OPTIONS.map((opt) => {
            const isSelected = activeStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold transition ${
                  isSelected
                    ? 'bg-pastel-mint text-brand-teal-dark'
                    : 'text-slate-700 hover:bg-pastel-lavender/60'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300/70"
                  style={{ backgroundColor: opt.swatch }}
                />
                <span>{t.map.mapStyles[opt.id]}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
