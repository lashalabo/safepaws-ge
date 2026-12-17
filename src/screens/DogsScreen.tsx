import React, { useMemo, useState } from 'react';
import {
  PlayCircle,
  Plus,
  Printer,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { DogDetailModal } from '../components/DogDetailModal';
import { DogFormModal } from '../components/DogFormModal';
import { useI18n } from '../i18n';
import type { UpsertDogInput } from '../services/dataService';
import type { BehavioralTier, DogPassport, DogStatus } from '../types/domain';
import { validateExternalVideoLink } from '../utils/videoLinks';

interface DogsScreenProps {
  dogs: DogPassport[];
  selectedDogId: string | null;
  onSelectDog: (id: string | null) => void;
  onSaveDog: (input: UpsertDogInput) => Promise<{ ok: boolean; error?: string }>;
  onPrintDossier: (dog: DogPassport) => void;
}

export function DogsScreen({
  dogs,
  selectedDogId,
  onSelectDog,
  onSaveDog,
  onPrintDossier,
}: DogsScreenProps): React.ReactElement {
  const { lang, t } = useI18n();
  const [query, setQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | DogStatus>('all');
  const [tierFilter, setTierFilter] = useState<'all' | BehavioralTier>('all');
  const [editingDog, setEditingDog] = useState<DogPassport | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const districts = useMemo(
    () => Array.from(new Set(dogs.map((d) => d.district))).sort(),
    [dogs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dogs.filter((d) => {
      if (districtFilter !== 'all' && d.district !== districtFilter) return false;
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (tierFilter !== 'all' && d.behavioralTier !== tierFilter) return false;
      if (!q) return true;
      return (
        d.name.ka.toLowerCase().includes(q) ||
        d.name.en.toLowerCase().includes(q) ||
        d.earTagId.toLowerCase().includes(q) ||
        (d.microchipId?.toLowerCase().includes(q) ?? false) ||
        (d.distinctiveMarks?.toLowerCase().includes(q) ?? false) ||
        (d.vetClinicName?.toLowerCase().includes(q) ?? false) ||
        d.district.toLowerCase().includes(q)
      );
    });
  }, [dogs, districtFilter, query, statusFilter, tierFilter]);

  const activeDog = useMemo(
    () => dogs.find((d) => d.id === selectedDogId) ?? null,
    [dogs, selectedDogId],
  );

  const tierBadgeClass = (tier: BehavioralTier): string => {
    switch (tier) {
      case 'gentle_apartment':
        return 'bg-pastel-mint text-brand-teal-dark';
      case 'shy_enclosed_yard':
        return 'bg-pastel-peach text-amber-900';
      case 'needs_trainer':
        return 'bg-pastel-lavender text-purple-900';
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-3 pb-8 pt-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800">
            {t.dogs.title}
          </h2>
          <p className="text-xs text-slate-500">{t.dogs.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingDog(null);
            setFormOpen(true);
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-brand-teal px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
        >
          <Plus className="h-4 w-4" />
          <span>{t.dogs.addDogBtn}</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-2 rounded-3xl border border-purple-100/80 bg-white/95 p-3 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.dogs.searchPlaceholder}
            className="w-full rounded-2xl border border-purple-100 bg-brand-bg py-2 pl-9 pr-3 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-xl border border-purple-100 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="all">{t.dogs.allDistricts}</option>
            {districts.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | DogStatus)
            }
            className="rounded-xl border border-purple-100 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="all">{t.dogs.allStatuses}</option>
            <option value="on_street">{t.dogs.statuses.on_street}</option>
            <option value="in_temporary_foster">
              {t.dogs.statuses.in_temporary_foster}
            </option>
            <option value="adopted">{t.dogs.statuses.adopted}</option>
            <option value="taken_to_shelter_missing">
              {t.dogs.statuses.taken_to_shelter_missing}
            </option>
          </select>

          <select
            value={tierFilter}
            onChange={(e) =>
              setTierFilter(e.target.value as 'all' | BehavioralTier)
            }
            className="rounded-xl border border-purple-100 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="all">{t.dogs.allTiers}</option>
            <option value="gentle_apartment">
              {t.dogs.tiers.gentle_apartment}
            </option>
            <option value="shy_enclosed_yard">
              {t.dogs.tiers.shy_enclosed_yard}
            </option>
            <option value="needs_trainer">{t.dogs.tiers.needs_trainer}</option>
          </select>
        </div>
      </div>

      {/* Dog Passport Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-purple-200 bg-white p-8 text-center text-sm text-slate-500">
          {t.dogs.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {filtered.map((dog) => {
            const videoCheck = dog.externalVideoUrl
              ? validateExternalVideoLink(dog.externalVideoUrl)
              : null;
            return (
              <article
                key={dog.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-purple-100/80 bg-white shadow-sm transition hover:border-teal-200 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelectDog(dog.id)}
                  className="text-left"
                >
                  <div className="relative h-40 w-full bg-pastel-lavender/40">
                    {dog.photos[0] && (
                      <img
                        src={dog.photos[0]}
                        alt={dog.name[lang]}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute left-3 top-3 rounded-xl bg-white/90 px-2.5 py-0.5 font-mono text-xs font-extrabold text-slate-800 shadow-sm backdrop-blur">
                      {dog.earTagId}
                    </span>
                    {dog.urgentRescue && (
                      <span className="absolute right-3 top-3 rounded-full bg-brand-amber px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                        {t.dogs.urgentRescue}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">
                          {dog.name[lang]}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {dog.city} · {dog.district}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          dog.status === 'taken_to_shelter_missing'
                            ? 'bg-pastel-rose text-rose-900'
                            : 'bg-pastel-sky text-sky-900'
                        }`}
                      >
                        {t.dogs.statuses[dog.status]}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-xs text-slate-600">
                      {dog.notes[lang]}
                    </p>

                    <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                      <span
                        className={`rounded-xl px-2.5 py-0.5 ${tierBadgeClass(dog.behavioralTier)}`}
                      >
                        {t.dogs.tiers[dog.behavioralTier]}
                      </span>
                      {dog.vaccinated && (
                        <span className="inline-flex items-center gap-0.5 rounded-xl bg-pastel-mint px-2 py-0.5 text-brand-teal-dark">
                          <ShieldCheck className="h-3 w-3" />
                          {t.dogs.vaccinated}
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-purple-50 bg-brand-bg/70 px-4 py-2.5">
                  {videoCheck?.ok ? (
                    <a
                      href={videoCheck.value.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-teal hover:underline"
                    >
                      <PlayCircle className="h-4 w-4" />
                      <span>{videoCheck.value.label}</span>
                    </a>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400">
                      {dog.sterilized ? `✓ ${t.dogs.sterilized}` : ''}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onPrintDossier(dog)}
                    className="inline-flex items-center gap-1 rounded-xl border border-purple-100 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-pastel-lavender/60"
                  >
                    <Printer className="h-3.5 w-3.5 text-brand-teal" />
                    <span>PDF</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <DogDetailModal
        dog={activeDog}
        onEdit={(d) => {
          onSelectDog(null);
          setEditingDog(d);
          setFormOpen(true);
        }}
        onPrintDossier={onPrintDossier}
        onClose={() => onSelectDog(null)}
      />

      <DogFormModal
        isOpen={formOpen}
        initialDog={editingDog}
        onSave={onSaveDog}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
