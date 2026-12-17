import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Clock,
  MapPin,
  Phone,
  Search,
  Siren,
} from 'lucide-react';
import { useI18n } from '../i18n';
import type { VetCategory, VetEntry } from '../types/domain';
import { buildGoogleMapsDirectionsUrl } from '../utils/geo';

interface VetsScreenProps {
  vets: VetEntry[];
}

export function VetsScreen({ vets }: VetsScreenProps): React.ReactElement {
  const { lang, t } = useI18n();
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | VetCategory>(
    'all',
  );
  const [emergencyOnly, setEmergencyOnly] = useState(false);

  const cities = useMemo(
    () => Array.from(new Set(vets.map((v) => v.city))).sort(),
    [vets],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vets.filter((v) => {
      if (cityFilter !== 'all' && v.city !== cityFilter) return false;
      if (categoryFilter !== 'all' && v.category !== categoryFilter)
        return false;
      if (emergencyOnly && !v.is24hEmergency) return false;
      if (!q) return true;
      return (
        v.name.ka.toLowerCase().includes(q) ||
        v.name.en.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.address.ka.toLowerCase().includes(q) ||
        v.address.en.toLowerCase().includes(q) ||
        v.services.ka.toLowerCase().includes(q) ||
        v.services.en.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, cityFilter, emergencyOnly, query, vets]);

  const categoryBadgeClass = (cat: VetCategory): string => {
    switch (cat) {
      case 'vet_clinic':
        return 'bg-pastel-sky text-sky-900';
      case 'sterilization':
        return 'bg-pastel-mint text-brand-teal-dark';
      case 'trainer':
        return 'bg-pastel-lavender text-purple-900';
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-3 pb-8 pt-4">
      <div>
        <h2 className="text-lg font-extrabold text-slate-800">
          {t.vets.title}
        </h2>
        <p className="text-xs text-slate-500">{t.vets.subtitle}</p>
      </div>

      {/* Filters */}
      <div className="space-y-2.5 rounded-3xl border border-purple-100/80 bg-white/95 p-3 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.vets.searchPlaceholder}
            className="w-full rounded-2xl border border-purple-100 bg-brand-bg py-2 pl-9 pr-3 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-xl border border-purple-100 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="all">{t.vets.allCities}</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'all' | VetCategory)
            }
            className="rounded-xl border border-purple-100 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="all">{t.vets.allCategories}</option>
            <option value="vet_clinic">{t.vets.categories.vet_clinic}</option>
            <option value="sterilization">
              {t.vets.categories.sterilization}
            </option>
            <option value="trainer">{t.vets.categories.trainer}</option>
          </select>

          <button
            type="button"
            onClick={() => setEmergencyOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              emergencyOnly
                ? 'border-rose-300 bg-pastel-rose text-rose-900'
                : 'border-purple-100 bg-brand-bg text-slate-700'
            }`}
          >
            <Siren className="h-3.5 w-3.5" />
            <span>{t.vets.emergencyOnly}</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-purple-200 bg-white p-8 text-center text-sm text-slate-500">
          {t.vets.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {filtered.map((vet) => (
            <article
              key={vet.id}
              className="flex flex-col justify-between rounded-3xl border border-purple-100/80 bg-white p-4 shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-xl px-2.5 py-0.5 text-[10px] font-extrabold ${categoryBadgeClass(vet.category)}`}
                  >
                    {t.vets.categories[vet.category]}
                  </span>
                  {vet.is24hEmergency && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-pastel-rose px-2.5 py-0.5 text-[10px] font-extrabold text-rose-900">
                      <Siren className="h-3 w-3" />
                      {t.vets.emergencyBadge}
                    </span>
                  )}
                  {vet.lowCostSterilization && (
                    <span className="rounded-full bg-pastel-mint px-2.5 py-0.5 text-[10px] font-bold text-brand-teal-dark">
                      {t.vets.lowCostBadge}
                    </span>
                  )}
                  {vet.isVerified && (
                    <BadgeCheck className="h-4 w-4 text-brand-teal" />
                  )}
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    {vet.name[lang]}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">
                    {vet.city} · {vet.district} — {vet.address[lang]}
                  </p>
                </div>

                <p className="rounded-2xl bg-brand-bg p-2.5 text-xs leading-relaxed text-slate-700">
                  {vet.services[lang]}
                </p>

                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span>{vet.hours[lang]}</span>
                </p>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={`tel:${vet.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-brand-teal px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{t.vets.callBtn}</span>
                </a>
                <a
                  href={buildGoogleMapsDirectionsUrl(vet.lat, vet.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-purple-100 bg-pastel-lavender/45 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-pastel-lavender"
                >
                  <MapPin className="h-3.5 w-3.5 text-brand-teal" />
                  <span>{t.vets.directionsBtn}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
