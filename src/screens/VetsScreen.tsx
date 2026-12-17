import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  CalendarClock,
  Clock,
  Flag,
  HeartHandshake,
  MapPin,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  Search,
  Siren,
} from 'lucide-react';
import { VetOfferModal } from '../components/VetOfferModal';
import { useI18n } from '../i18n';
import type { CreateVetOfferInput } from '../services/dataService';
import type { VetCategory, VetEntry, VetOffer } from '../types/domain';
import { buildGoogleMapsDirectionsUrl } from '../utils/geo';

interface VetsScreenProps {
  vets: VetEntry[];
  vetOffers: VetOffer[];
  currentUserId?: string;
  onOpenAuth: () => void;
  onCreateOffer: (
    input: CreateVetOfferInput,
  ) => Promise<{ ok: boolean; error?: string }>;
  onToggleOfferActive: (
    offerId: string,
    nextActive: boolean,
  ) => Promise<void>;
  onReportOfferEnded: (offerId: string) => Promise<void>;
}

/**
 * Searchable offline-first directory of Georgian veterinary clinics,
 * spay/neuter centers, and verified free-care community clinic campaigns.
 */
export function VetsScreen({
  vets,
  vetOffers,
  currentUserId,
  onOpenAuth,
  onCreateOffer,
  onToggleOfferActive,
  onReportOfferEnded,
}: VetsScreenProps): React.ReactElement {
  const { lang, t } = useI18n();
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | VetCategory>(
    'all',
  );
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [freeCareOnly, setFreeCareOnly] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const cities = useMemo(
    () => Array.from(new Set(vets.map((v) => v.city))).sort(),
    [vets],
  );

  const activeOfferByVetId = useMemo(() => {
    const map = new Map<string, VetOffer>();
    for (const offer of vetOffers) {
      if (offer.vetId && offer.isActive && offer.isVerified) {
        map.set(offer.vetId, offer);
      }
    }
    return map;
  }, [vetOffers]);

  const filteredOffers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vetOffers.filter((offer) => {
      if (cityFilter !== 'all' && offer.city !== cityFilter) return false;
      if (!q) return true;
      return (
        offer.clinicName.toLowerCase().includes(q) ||
        offer.city.toLowerCase().includes(q) ||
        offer.scheduleNote.ka.toLowerCase().includes(q) ||
        offer.scheduleNote.en.toLowerCase().includes(q)
      );
    });
  }, [cityFilter, query, vetOffers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vets.filter((v) => {
      if (cityFilter !== 'all' && v.city !== cityFilter) return false;
      if (categoryFilter !== 'all' && v.category !== categoryFilter)
        return false;
      if (emergencyOnly && !v.is24hEmergency) return false;
      if (freeCareOnly && !activeOfferByVetId.has(v.id)) return false;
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
  }, [
    activeOfferByVetId,
    categoryFilter,
    cityFilter,
    emergencyOnly,
    freeCareOnly,
    query,
    vets,
  ]);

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
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800">
            {t.vets.title}
          </h2>
          <p className="text-xs text-slate-500">{t.vets.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setOfferModalOpen(true)}
          className="inline-flex shrink-0 items-center gap-1 rounded-2xl bg-brand-teal px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
        >
          <Plus className="h-4 w-4" />
          <span>{t.vets.addOfferBtn}</span>
        </button>
      </div>

      {toast && (
        <div className="rounded-2xl bg-slate-800 px-3 py-2 text-center text-xs font-bold text-white">
          {toast}
        </div>
      )}

      {/* Active Free-Care Clinic Offers */}
      <section className="space-y-2.5 rounded-3xl border border-teal-200/80 bg-pastel-mint/45 p-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-4 w-4 text-brand-teal-dark" />
            <h3 className="text-sm font-extrabold text-slate-800">
              {t.vets.offersSectionTitle}
            </h3>
          </div>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-brand-teal-dark">
            {filteredOffers.length}
          </span>
        </div>

        {filteredOffers.length === 0 ? (
          <p className="rounded-2xl bg-white/85 p-3 text-xs leading-relaxed text-slate-600">
            {t.vets.offersEmptyNote}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {filteredOffers.map((offer) => {
              const isOwner = Boolean(
                currentUserId && offer.createdBy === currentUserId,
              );
              return (
                <article
                  key={offer.id}
                  className="flex flex-col justify-between space-y-2 rounded-2xl border border-teal-200/70 bg-white p-3 shadow-sm"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-pastel-mint px-2.5 py-0.5 text-[10px] font-extrabold text-brand-teal-dark">
                        {t.vets.offerTypes[offer.offerType]}
                      </span>
                      <span className="rounded-full bg-pastel-peach px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        {t.vets.callAheadBadge}
                      </span>
                      {offer.isVerified ? (
                        <BadgeCheck
                          className="h-4 w-4 text-brand-teal"
                          aria-label={t.vets.verifiedBadge}
                        />
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          {t.vets.pendingVerificationBadge}
                        </span>
                      )}
                      {!offer.isActive && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-900">
                          {t.vets.pausedBadge}
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="text-sm font-extrabold text-slate-800">
                        {offer.clinicName}
                      </h4>
                      <p className="text-[11px] font-semibold text-slate-500">
                        {offer.city} · {t.vets.eligibilityLabel}:{' '}
                        {t.vets.eligibilities[offer.eligibility]}
                      </p>
                    </div>

                    <p className="rounded-xl bg-brand-bg p-2 text-xs leading-relaxed text-slate-700">
                      {offer.scheduleNote[lang]}
                    </p>

                    {offer.exclusions[lang] && (
                      <p className="text-[11px] text-slate-500">
                        <span className="font-bold">{t.vets.exclusionsLabel}:</span>{' '}
                        {offer.exclusions[lang]}
                      </p>
                    )}

                    <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <CalendarClock className="h-3.5 w-3.5" />
                      <span>
                        {t.vets.validUntilLabel}: {offer.validUntil}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={`tel:${offer.contactPhone.replace(/\s+/g, '')}`}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-brand-teal px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>{t.vets.callBtn}</span>
                    </a>

                    {isOwner ? (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleOfferActive(offer.id, !offer.isActive)
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-purple-200 bg-pastel-lavender/60 px-2.5 py-2 text-[11px] font-bold text-slate-700 hover:bg-pastel-lavender"
                      >
                        {offer.isActive ? (
                          <PauseCircle className="h-3.5 w-3.5 text-amber-700" />
                        ) : (
                          <PlayCircle className="h-3.5 w-3.5 text-brand-teal" />
                        )}
                        <span>
                          {offer.isActive
                            ? t.vets.pauseOfferBtn
                            : t.vets.resumeOfferBtn}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(offer.hasReportedEnded)}
                        onClick={async () => {
                          await onReportOfferEnded(offer.id);
                          showToast(t.vets.reportedEndedThanks);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <Flag className="h-3 w-3" />
                        <span>{t.vets.reportEndedBtn}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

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

          <button
            type="button"
            onClick={() => setFreeCareOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              freeCareOnly
                ? 'border-teal-300 bg-pastel-mint text-brand-teal-dark'
                : 'border-purple-100 bg-brand-bg text-slate-700'
            }`}
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>{t.vets.freeCareOnly}</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-purple-200 bg-white p-8 text-center text-sm text-slate-500">
          {t.vets.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {filtered.map((vet) => {
            const linkedOffer = activeOfferByVetId.get(vet.id);
            return (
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
                    {linkedOffer && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-pastel-mint px-2.5 py-0.5 text-[10px] font-extrabold text-brand-teal-dark">
                        <HeartHandshake className="h-3 w-3" />
                        {t.vets.offerTypes[linkedOffer.offerType]}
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
            );
          })}
        </div>
      )}

      <VetOfferModal
        isOpen={offerModalOpen}
        vets={vets}
        isSignedIn={Boolean(currentUserId)}
        onOpenAuth={onOpenAuth}
        onSubmit={async (input) => {
          const res = await onCreateOffer(input);
          if (res.ok) {
            showToast(t.vets.offerSubmittedNotice);
          }
          return res;
        }}
        onClose={() => setOfferModalOpen(false)}
      />
    </div>
  );
}
