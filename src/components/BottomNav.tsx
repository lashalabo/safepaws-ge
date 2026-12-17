import React from 'react';
import {
  BookOpen,
  Dog,
  Home,
  MapPin,
  Stethoscope,
} from 'lucide-react';
import { useI18n } from '../i18n';
import type { TabId } from '../types/domain';

interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  activeAlertCount: number;
}

export function BottomNav({
  activeTab,
  onChange,
  activeAlertCount,
}: BottomNavProps): React.ReactElement {
  const { t } = useI18n();

  const items: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'map', label: t.tabs.map, icon: MapPin, badge: activeAlertCount },
    { id: 'dogs', label: t.tabs.dogs, icon: Dog },
    { id: 'foster', label: t.tabs.foster, icon: Home },
    { id: 'vets', label: t.tabs.vets, icon: Stethoscope },
    { id: 'guide', label: t.tabs.guide, icon: BookOpen },
  ];

  return (
    <nav
      className="no-print relative z-[600] shrink-0 border-t border-purple-100/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      aria-label="Primary Navigation"
    >
      <div className="mx-auto grid max-w-4xl grid-cols-5 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold transition ${
                isActive
                  ? 'text-brand-teal-dark'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <div
                className={`relative rounded-2xl px-3.5 py-1 transition ${
                  isActive ? 'bg-pastel-mint shadow-sm' : ''
                }`}
              >
                <Icon className="h-5 w-5" />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-crimson px-1 text-[10px] font-bold text-white shadow-sm">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
