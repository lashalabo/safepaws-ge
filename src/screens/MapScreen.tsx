import L from 'leaflet';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  Bell,
  CheckCircle2,
  Crosshair,
  ExternalLink,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import {
  MapStyleSwitcher,
  type MapStyleId,
} from '../components/MapStyleSwitcher';
import { QuickAlertModal } from '../components/QuickAlertModal';
import { MUNICIPAL_FACILITIES } from '../data/municipalFacilities';
import { useI18n } from '../i18n';
import type {
  AlertResolutionStatus,
  CaptureAlert,
  DogPassport,
  MunicipalFacility,
  PublicFosterHost,
  WatchZone,
} from '../types/domain';
import {
  buildGoogleMapsDirectionsUrl,
  DEFAULT_CENTER,
  haversineKm,
  REGION_PRESETS,
} from '../utils/geo';
import { formatAlertShareMessage, shareOrCopy } from '../utils/share';

type LayerFilter = 'all' | 'alerts' | 'dogs' | 'fosters' | 'agencies';
type ViewMode = 'map' | 'list';

const MAP_STYLE_STORAGE_KEY = 'safepaws_map_style';

interface MapScreenProps {
  dogs: DogPassport[];
  alerts: CaptureAlert[];
  fosters: PublicFosterHost[];
  watchZones: WatchZone[];
  focusedAlertId?: string | null;
  onCreateAlert: (payload: {
    lat: number;
    lng: number;
    witnessesNeeded: boolean;
    note: string;
    linkedDogId?: string;
    sourcePostUrl?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onImOnMyWay: (alert: CaptureAlert) => Promise<void>;
  onUpdateAlertStatus: (
    alertId: string,
    status: AlertResolutionStatus,
  ) => Promise<{ applied: boolean }>;
  onOpenDogPassport: (dogId: string) => void;
  onOpenFosterTab: () => void;
  onOpenWatchZones: () => void;
  onMapCenterChange: (center: { lat: number; lng: number }) => void;
}

function createPinIcon(fillHex: string, borderHex = '#ffffff'): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: [24, 32],
    iconAnchor: [12, 30],
    popupAnchor: [0, -28],
    html: `<svg width="24" height="32" viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 8.5 12 20 12 20s12-11.5 12-20C24 5.37 18.63 0 12 0z" fill="${fillHex}" stroke="${borderHex}" stroke-width="2"/>
      <circle cx="12" cy="11.5" r="4.2" fill="#ffffff"/>
    </svg>`,
  });
}

const greenDogIcon = createPinIcon('#2D8A7E');
const amberUrgentIcon = createPinIcon('#F2994A');
const purpleAgencyIcon = createPinIcon('#7C6FD6');
const manualPlacementIcon = L.divIcon({
  className: '',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14],
  html: `<svg width="28" height="28" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="14" cy="14" r="10" fill="rgba(255,255,255,0.85)" stroke="#334155" stroke-width="2" stroke-dasharray="3 2"/>
    <path d="M14 2v5M14 21v5M2 14h5M21 14h5" stroke="#0F766E" stroke-width="2" stroke-linecap="round"/>
    <circle cx="14" cy="14" r="3" fill="#0F766E"/>
  </svg>`,
});

const gpsDotIcon = L.divIcon({
  className: '',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  html: `<div class="safepaws-gps-dot">
    <div class="safepaws-gps-halo"></div>
    <div class="safepaws-gps-core"></div>
  </div>`,
});

const redPulseIcon = L.divIcon({
  className: '',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -14],
  html: `<div class="safepaws-pulse-marker">
    <div class="safepaws-pulse-ring"></div>
    <div class="safepaws-pulse-core"></div>
  </div>`,
});

function formatRemainingMinutes(expiresAt: string): string {
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return '0m';
  const mins = Math.ceil(diffMs / 60_000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function readInitialMapStyle(): MapStyleId {
  try {
    const saved = localStorage.getItem(MAP_STYLE_STORAGE_KEY);
    if (
      saved === 'pastel' ||
      saved === 'peach' ||
      saved === 'mint' ||
      saved === 'classic'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'pastel';
}

function MapViewportController({
  targetView,
  onCenterChange,
}: {
  targetView: { lat: number; lng: number; zoom: number } | null;
  onCenterChange: (center: { lat: number; lng: number }) => void;
}): null {
  const map = useMap();

  useEffect(() => {
    if (targetView) {
      map.flyTo([targetView.lat, targetView.lng], targetView.zoom, {
        duration: 0.65,
      });
    }
  }, [map, targetView]);

  useMapEvents({
    moveend: () => {
      const c = map.getCenter();
      onCenterChange({ lat: c.lat, lng: c.lng });
    },
  });

  return null;
}

export function MapScreen({
  dogs,
  alerts,
  fosters,
  watchZones,
  focusedAlertId,
  onCreateAlert,
  onImOnMyWay,
  onUpdateAlertStatus,
  onOpenDogPassport,
  onOpenFosterTab,
  onOpenWatchZones,
  onMapCenterChange,
}: MapScreenProps): React.ReactElement {
  const { lang, t } = useI18n();
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [mapStyle, setMapStyle] = useState<MapStyleId>(readInitialMapStyle);
  const [activeLayer, setActiveLayer] = useState<LayerFilter>('all');
  const [targetView, setTargetView] = useState<{
    lat: number;
    lng: number;
    zoom: number;
  } | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
  } | null>(null);
  const [pinCoords, setPinCoords] = useState<{ lat: number; lng: number }>({
    lat: DEFAULT_CENTER[0],
    lng: DEFAULT_CENTER[1],
  });
  const [currentViewCenter, setCurrentViewCenter] = useState<{
    lat: number;
    lng: number;
  }>({
    lat: DEFAULT_CENTER[0],
    lng: DEFAULT_CENTER[1],
  });
  const [gpsDenied, setGpsDenied] = useState(false);
  const [locating, setLocating] = useState(false);
  const [quickAlertOpen, setQuickAlertOpen] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [legendExpanded, setLegendExpanded] = useState(false);
  const [useFallbackTiles, setUseFallbackTiles] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(MAP_STYLE_STORAGE_KEY, mapStyle);
    } catch {
      // Ignore storage errors
    }
  }, [mapStyle]);

  useEffect(() => {
    if (!focusedAlertId) return;
    const match = alerts.find((a) => a.id === focusedAlertId);
    if (match) {
      setViewMode('map');
      setTargetView({ lat: match.lat, lng: match.lng, zoom: 16 });
    }
  }, [alerts, focusedAlertId]);

  useEffect(() => {
    return () => {
      if (
        watchIdRef.current !== null &&
        typeof navigator !== 'undefined' &&
        navigator.geolocation
      ) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const dogById = useMemo(() => {
    const map = new Map<string, DogPassport>();
    for (const d of dogs) map.set(d.id, d);
    return map;
  }, [dogs]);

  const handleLocateMe = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsDenied(true);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy || 40,
        };
        setGpsCoords(next);
        setPinCoords({ lat: next.lat, lng: next.lng });
        setGpsDenied(false);
        setLocating(false);
        setTargetView({ lat: next.lat, lng: next.lng, zoom: 15 });

        if (watchIdRef.current === null) {
          watchIdRef.current = navigator.geolocation.watchPosition(
            (update) => {
              setGpsCoords({
                lat: update.coords.latitude,
                lng: update.coords.longitude,
                accuracy: update.coords.accuracy || 40,
              });
            },
            () => undefined,
            { enableHighAccuracy: true, maximumAge: 15_000 },
          );
        }
      },
      () => {
        setGpsDenied(true);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30_000 },
    );
  };

  const handleShareAlert = async (alert: CaptureAlert) => {
    const linked = alert.linkedDogId ? dogById.get(alert.linkedDogId) : undefined;
    const text = formatAlertShareMessage(alert, linked);
    const result = await shareOrCopy(text, t.map.alertPopup.title);
    if (result !== 'failed') {
      setShareToast(t.map.alertPopup.copiedToast);
      setTimeout(() => setShareToast(null), 3000);
    }
  };

  const handleStatusChange = async (
    alertId: string,
    status: AlertResolutionStatus,
  ) => {
    const res = await onUpdateAlertStatus(alertId, status);
    setShareToast(
      res.applied
        ? t.map.alertPopup.statusUpdatedToast
        : t.map.alertPopup.statusPendingVoteToast,
    );
    setTimeout(() => setShareToast(null), 4000);
  };

  const showAlerts = activeLayer === 'all' || activeLayer === 'alerts';
  const showDogs = activeLayer === 'all' || activeLayer === 'dogs';
  const showFosters = activeLayer === 'all' || activeLayer === 'fosters';
  const showAgencies = activeLayer === 'all' || activeLayer === 'agencies';

  const referencePoint = gpsCoords
    ? { lat: gpsCoords.lat, lng: gpsCoords.lng }
    : currentViewCenter;

  const nearbyFeed = useMemo(() => {
    type FeedItem =
      | { kind: 'alert'; distanceKm: number; alert: CaptureAlert }
      | { kind: 'dog'; distanceKm: number; dog: DogPassport }
      | { kind: 'foster'; distanceKm: number; foster: PublicFosterHost }
      | { kind: 'agency'; distanceKm: number; agency: MunicipalFacility };

    const items: FeedItem[] = [];
    if (showAlerts) {
      for (const alert of alerts) {
        items.push({
          kind: 'alert',
          distanceKm: haversineKm(
            referencePoint.lat,
            referencePoint.lng,
            alert.lat,
            alert.lng,
          ),
          alert,
        });
      }
    }
    if (showDogs) {
      for (const dog of dogs) {
        items.push({
          kind: 'dog',
          distanceKm: haversineKm(
            referencePoint.lat,
            referencePoint.lng,
            dog.lat,
            dog.lng,
          ),
          dog,
        });
      }
    }
    if (showFosters) {
      for (const foster of fosters) {
        items.push({
          kind: 'foster',
          distanceKm: haversineKm(
            referencePoint.lat,
            referencePoint.lng,
            foster.approxLat,
            foster.approxLng,
          ),
          foster,
        });
      }
    }
    if (showAgencies) {
      for (const agency of MUNICIPAL_FACILITIES) {
        items.push({
          kind: 'agency',
          distanceKm: haversineKm(
            referencePoint.lat,
            referencePoint.lng,
            agency.lat,
            agency.lng,
          ),
          agency,
        });
      }
    }

    return items.sort((a, b) => {
      if (a.kind === 'alert' && b.kind !== 'alert') return -1;
      if (b.kind === 'alert' && a.kind !== 'alert') return 1;
      return a.distanceKm - b.distanceKm;
    });
  }, [
    alerts,
    dogs,
    fosters,
    referencePoint.lat,
    referencePoint.lng,
    showAgencies,
    showAlerts,
    showDogs,
    showFosters,
  ]);

  return (
    <div
      className={`relative h-full w-full overflow-hidden map-style-${mapStyle}`}
    >
      {/* Top Overlay: Region Presets, Map/Nearby Toggle, Style Switcher & Layer Filters */}
      <div className="pointer-events-none absolute left-2.5 right-2.5 top-2.5 z-[400] flex flex-col gap-1.5">
        <div className="pointer-events-auto flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {REGION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setTargetView({
                  lat: preset.lat,
                  lng: preset.lng,
                  zoom: preset.zoom,
                });
                setPinCoords({ lat: preset.lat, lng: preset.lng });
              }}
              className="shrink-0 rounded-full border border-purple-100 bg-white/90 px-3 py-1 text-xs font-bold text-slate-700 shadow-sm backdrop-blur transition hover:border-brand-teal hover:bg-pastel-mint/60 hover:text-brand-teal-dark"
            >
              {lang === 'ka' ? preset.labelKa : preset.labelEn}
            </button>
          ))}
        </div>

        <div className="pointer-events-auto flex items-center justify-between gap-1.5">
          {/* Map / Nearby Switcher (inspired by The-Fun--main DiscoveryPage) */}
          <div className="flex shrink-0 items-center rounded-full border border-purple-100 bg-white/90 p-0.5 shadow-sm backdrop-blur">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                viewMode === 'map'
                  ? 'bg-brand-teal text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>{t.map.viewMap}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                viewMode === 'list'
                  ? 'bg-brand-teal text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>{t.map.viewList}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {viewMode === 'map' && (
              <MapStyleSwitcher activeStyle={mapStyle} onChange={setMapStyle} />
            )}

            <button
              type="button"
              onClick={onOpenWatchZones}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-purple-100 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-700 shadow-sm backdrop-blur hover:border-brand-teal"
            >
              <Bell className="h-3.5 w-3.5 text-brand-teal" />
              <span>{watchZones.length}/2</span>
            </button>
          </div>
        </div>

        {/* Layer Filter Chips */}
        <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <div className="flex gap-1 rounded-full border border-purple-100 bg-white/90 p-1 shadow-sm backdrop-blur">
            {(
              [
                ['all', t.map.layers.all],
                ['alerts', t.map.layers.alerts],
                ['dogs', t.map.layers.dogs],
                ['fosters', t.map.layers.fosters],
                ['agencies', t.map.layers.agencies],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveLayer(key)}
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                  activeLayer === key
                    ? 'bg-pastel-mint text-brand-teal-dark'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {gpsCoords && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-pastel-sky/95 px-2.5 py-1 text-[10px] font-extrabold text-sky-800 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              {t.map.liveGpsActive}
            </span>
          )}
        </div>

        {gpsDenied && (
          <div className="pointer-events-auto rounded-2xl border border-amber-200 bg-pastel-cream/95 px-3 py-2 text-xs font-medium text-amber-950 shadow-sm">
            {t.map.gpsDeniedHint}
          </div>
        )}

        {shareToast && (
          <div className="pointer-events-auto rounded-2xl bg-slate-800/95 px-3 py-2 text-center text-xs font-bold text-white shadow-lg">
            {shareToast}
          </div>
        )}
      </div>

      {/* Leaflet Map (kept mounted so pan/zoom state persists when switching to Nearby List) */}
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={12}
        className="h-full w-full"
        zoomControl={false}
      >
        <TileLayer
          attribution={
            useFallbackTiles
              ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
              : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          }
          url={
            useFallbackTiles
              ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
              : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          }
          eventHandlers={{
            tileerror: () => {
              if (!useFallbackTiles) setUseFallbackTiles(true);
            },
          }}
        />

        <MapViewportController
          targetView={targetView}
          onCenterChange={(c) => {
            setCurrentViewCenter(c);
            onMapCenterChange(c);
          }}
        />

        {/* Live GPS User Location Dot & Accuracy Ring */}
        {gpsCoords && (
          <>
            <Circle
              center={[gpsCoords.lat, gpsCoords.lng]}
              radius={Math.min(Math.max(gpsCoords.accuracy, 20), 150)}
              pathOptions={{
                color: '#60A5FA',
                weight: 1,
                fillColor: '#93C5FD',
                fillOpacity: 0.2,
              }}
            />
            <Marker
              position={[gpsCoords.lat, gpsCoords.lng]}
              icon={gpsDotIcon}
            />
          </>
        )}

        {/* Saved Watch Zone Radii */}
        {watchZones.map((zone) => (
          <Circle
            key={zone.id}
            center={[zone.lat, zone.lng]}
            radius={zone.radiusKm * 1000}
            pathOptions={{
              color: '#2D8A7E',
              weight: 1.5,
              dashArray: '6 4',
              fillColor: '#81E6D9',
              fillOpacity: 0.1,
            }}
          />
        ))}

        {/* Draggable Manual Placement Pin */}
        <Marker
          position={[pinCoords.lat, pinCoords.lng]}
          icon={manualPlacementIcon}
          draggable
          eventHandlers={{
            dragend: (event) => {
              const marker = event.target as L.Marker;
              const pos = marker.getLatLng();
              setPinCoords({ lat: pos.lat, lng: pos.lng });
            },
          }}
        >
          <Popup>
            <div className="text-xs">
              <p className="font-bold text-slate-900">{t.map.manualPinMode}</p>
              <p className="mt-0.5 text-slate-600">{t.map.dragPinHint}</p>
            </div>
          </Popup>
        </Marker>

        {/* Blue Privacy Circles (~1 km): Verified Foster Yards */}
        {showFosters &&
          fosters.map((foster) => (
            <Circle
              key={foster.id}
              center={[foster.approxLat, foster.approxLng]}
              radius={1000}
              pathOptions={{
                color: '#6EA8FE',
                weight: 2,
                fillColor: '#9EC5FE',
                fillOpacity: 0.22,
              }}
            >
              <Popup>
                <div className="w-56 space-y-1.5 text-xs">
                  <p className="font-extrabold text-sky-900">
                    {t.map.fosterPopup.title}
                  </p>
                  <p className="font-bold text-slate-900">
                    {foster.displayName} — {foster.neighborhood}
                  </p>
                  <p className="text-slate-700">
                    {t.map.fosterPopup.capacity}: {foster.capacityDogs}{' '}
                    {t.map.fosterPopup.dogsUnit}
                  </p>
                  <p className="rounded-xl bg-pastel-sky p-2 text-[11px] text-sky-950">
                    {t.map.fosterPopup.privacyNote}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenFosterTab}
                    className="w-full rounded-xl bg-brand-teal px-2.5 py-1.5 font-bold text-white"
                  >
                    {t.map.fosterPopup.openFosterTab}
                  </button>
                </div>
              </Popup>
            </Circle>
          ))}

        {/* Community Dogs: soft ~450m privacy circle for street dogs so capture crews cannot scrape exact corners */}
        {showDogs &&
          dogs.map((dog) => {
            const distKm = haversineKm(
              referencePoint.lat,
              referencePoint.lng,
              dog.lat,
              dog.lng,
            );
            const popupBody = (
              <Popup>
                <div className="w-56 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900">
                      {dog.name[lang]}
                    </span>
                    <span className="rounded-lg bg-pastel-lavender px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                      {t.map.dogPopup.earTag}: {dog.earTagId}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        dog.urgentRescue
                          ? 'bg-pastel-peach text-amber-900'
                          : 'bg-pastel-mint text-brand-teal-dark'
                      }`}
                    >
                      {dog.urgentRescue
                        ? t.map.dogPopup.urgentBadge
                        : t.map.dogPopup.documentedBadge}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      ~{distKm.toFixed(1)} {t.map.distanceAway}
                    </span>
                  </div>
                  {(dog.isApproxLocation || dog.status === 'on_street') && (
                    <p className="rounded-lg bg-pastel-mint/60 px-2 py-1 text-[10px] font-semibold text-brand-teal-dark">
                      {t.dogs.approxLocationNote}
                    </p>
                  )}
                  <p className="line-clamp-2 text-slate-600">
                    {dog.notes[lang]}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenDogPassport(dog.id)}
                    className="w-full rounded-xl bg-brand-teal px-2.5 py-1.5 font-bold text-white"
                  >
                    {t.map.dogPopup.openPassport}
                  </button>
                </div>
              </Popup>
            );

            if (dog.isApproxLocation || dog.status === 'on_street') {
              return (
                <Circle
                  key={dog.id}
                  center={[dog.lat, dog.lng]}
                  radius={450}
                  pathOptions={{
                    color: dog.urgentRescue ? '#F2994A' : '#2D8A7E',
                    weight: 2,
                    dashArray: '4 4',
                    fillColor: dog.urgentRescue ? '#FDE68A' : '#99F6E4',
                    fillOpacity: 0.25,
                  }}
                >
                  {popupBody}
                </Circle>
              );
            }

            return (
              <Marker
                key={dog.id}
                position={[dog.lat, dog.lng]}
                icon={dog.urgentRescue ? amberUrgentIcon : greenDogIcon}
              >
                {popupBody}
              </Marker>
            );
          })}

        {/* Purple Pins: Municipal Animal Monitoring Agencies & Shelters */}
        {showAgencies &&
          MUNICIPAL_FACILITIES.map((agency) => {
            const distKm = haversineKm(
              referencePoint.lat,
              referencePoint.lng,
              agency.lat,
              agency.lng,
            );
            return (
              <Marker
                key={agency.id}
                position={[agency.lat, agency.lng]}
                icon={purpleAgencyIcon}
              >
                <Popup>
                  <div className="w-60 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-pastel-lavender px-2 py-0.5 text-[10px] font-extrabold text-purple-900">
                        {agency.agencyType === 'hq'
                          ? t.map.agencyPopup.hqBadge
                          : t.map.agencyPopup.shelterBadge}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        ~{distKm.toFixed(1)} {t.map.distanceAway}
                      </span>
                    </div>
                    <p className="font-extrabold text-slate-900">
                      {agency.name[lang]}
                    </p>
                    <p className="text-slate-600">{agency.address[lang]}</p>
                    <p className="rounded-xl bg-pastel-lavender/60 p-2 text-[11px] text-purple-950">
                      {t.map.agencyPopup.inquiryNote}
                    </p>
                    <div className="flex gap-1.5">
                      {agency.phone && (
                        <a
                          href={`tel:${agency.phone.replace(/\s+/g, '')}`}
                          className="flex-1 rounded-xl bg-brand-teal px-2.5 py-1.5 text-center font-bold text-white"
                        >
                          {t.map.agencyPopup.callBtn}
                        </a>
                      )}
                      <a
                        href={buildGoogleMapsDirectionsUrl(
                          agency.lat,
                          agency.lng,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 rounded-xl border border-purple-200 bg-white px-2.5 py-1.5 text-center font-bold text-slate-800"
                      >
                        {t.map.agencyPopup.directionsBtn}
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

        {/* Red Pulsing Alerts: Active Capture Van Sightings */}
        {showAlerts &&
          alerts.map((alert) => {
            const linkedDog = alert.linkedDogId
              ? dogById.get(alert.linkedDogId)
              : undefined;
            const distKm = haversineKm(
              referencePoint.lat,
              referencePoint.lng,
              alert.lat,
              alert.lng,
            );
            const isResolved = alert.resolutionStatus !== 'active';
            return (
              <Marker
                key={alert.id}
                position={[alert.lat, alert.lng]}
                icon={isResolved ? greenDogIcon : redPulseIcon}
              >
                <Popup>
                  <div className="w-64 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`font-extrabold ${
                          isResolved ? 'text-brand-teal-dark' : 'text-brand-crimson'
                        }`}
                      >
                        {isResolved
                          ? t.map.alertPopup.statusBadges[alert.resolutionStatus]
                          : t.map.alertPopup.title}
                      </p>
                      <span className="shrink-0 rounded-lg bg-pastel-rose px-1.5 py-0.5 text-[10px] font-bold text-rose-900">
                        {formatRemainingMinutes(alert.expiresAt)} · ~
                        {distKm.toFixed(1)} km
                      </span>
                    </div>

                    {!isResolved && alert.witnessesNeeded && (
                      <div className="rounded-xl bg-brand-crimson px-2.5 py-1 text-[11px] font-extrabold text-white">
                        {t.map.alertPopup.witnessesNeeded}
                      </div>
                    )}

                    {alert.note && (
                      <p className="rounded-xl bg-pastel-cream p-2 text-slate-800">
                        {alert.note}
                      </p>
                    )}

                    {alert.sourcePostUrl && (
                      <a
                        href={alert.sourcePostUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl border border-sky-200 bg-pastel-sky px-2.5 py-1.5 text-[11px] font-bold text-sky-950 hover:bg-sky-100"
                      >
                        <span>{t.map.alertPopup.openSourcePost}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    )}

                    {linkedDog && (
                      <button
                        type="button"
                        onClick={() => onOpenDogPassport(linkedDog.id)}
                        className="flex w-full items-center justify-between rounded-xl border border-teal-200 bg-pastel-mint px-2.5 py-1.5 text-left text-[11px] font-bold text-brand-teal-dark"
                      >
                        <span>
                          {t.map.alertPopup.linkedDog}: {linkedDog.name[lang]}
                        </span>
                        <span className="font-mono">{linkedDog.earTagId}</span>
                      </button>
                    )}

                    <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <Users className="h-3.5 w-3.5 text-brand-crimson" />
                      <span>
                        {alert.responderCount} {t.map.alertPopup.respondersLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onImOnMyWay(alert)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-crimson px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:opacity-95"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>
                        {alert.hasResponded
                          ? t.map.alertPopup.alreadyResponded
                          : t.map.alertPopup.imOnMyWay}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShareAlert(alert)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Share2 className="h-3.5 w-3.5 text-brand-teal" />
                      <span>{t.map.alertPopup.shareTelegram}</span>
                    </button>

                    {/* Live Cross-Group Status Sync Buttons */}
                    <div className="grid grid-cols-2 gap-1.5 border-t border-slate-200/80 pt-1.5">
                      {isResolved ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(alert.id, 'active')}
                          className="col-span-2 rounded-xl border border-amber-200 bg-pastel-peach px-2 py-1 text-[11px] font-bold text-amber-950"
                        >
                          {t.map.alertPopup.reopenActiveBtn}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(alert.id, 'dog_safe_indoors')
                            }
                            className="inline-flex items-center justify-center gap-1 rounded-xl border border-teal-200 bg-pastel-mint px-2 py-1 text-[10px] font-extrabold text-brand-teal-dark"
                          >
                            <ShieldCheck className="h-3 w-3" />
                            <span>{t.map.alertPopup.markDogSafeBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(alert.id, 'van_left')
                            }
                            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            <span>{t.map.alertPopup.markVanLeftBtn}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
      </MapContainer>

      {/* Nearby List Overlay (when viewMode === 'list') */}
      {viewMode === 'list' && (
        <div className="absolute inset-0 z-[390] overflow-y-auto bg-brand-bg/95 px-3 pb-24 pt-28 backdrop-blur-sm">
          <div className="mx-auto max-w-2xl space-y-2.5">
            <h2 className="px-1 text-xs font-extrabold uppercase tracking-wide text-slate-500">
              {t.map.nearbyTitle}
            </h2>

            {nearbyFeed.length === 0 && (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                {t.map.noNearbyItems}
              </div>
            )}

            {nearbyFeed.map((item) => {
              if (item.kind === 'alert') {
                const { alert } = item;
                return (
                  <article
                    key={`nearby-alert-${alert.id}`}
                    className="space-y-2.5 rounded-3xl border border-rose-200 bg-gradient-to-br from-white to-pastel-rose/50 p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            alert.resolutionStatus === 'active'
                              ? 'bg-pastel-rose text-rose-900'
                              : 'bg-pastel-mint text-brand-teal-dark'
                          }`}
                        >
                          {alert.resolutionStatus === 'active'
                            ? t.map.alertPopup.title
                            : t.map.alertPopup.statusBadges[alert.resolutionStatus]}
                        </span>
                        <p className="mt-1 text-xs font-semibold text-slate-700">
                          {alert.note || t.map.alertPopup.witnessesNeeded}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11px] font-extrabold text-rose-800 ring-1 ring-rose-200">
                        ~{item.distanceKm.toFixed(1)} {t.map.distanceAway}
                      </span>
                    </div>

                    {alert.sourcePostUrl && (
                      <a
                        href={alert.sourcePostUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-pastel-sky px-2.5 py-1 text-[11px] font-bold text-sky-950"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{t.map.alertPopup.openSourcePost}</span>
                      </a>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onImOnMyWay(alert)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-brand-crimson px-3 py-2 text-xs font-extrabold text-white"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        <span>{t.map.alertPopup.imOnMyWay}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShareAlert(alert)}
                        aria-label={t.map.alertPopup.shareTelegram}
                        className="inline-flex items-center justify-center rounded-2xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-slate-700"
                      >
                        <Share2 className="h-4 w-4 text-brand-teal" />
                      </button>
                    </div>

                    {alert.resolutionStatus === 'active' && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(alert.id, 'dog_safe_indoors')
                          }
                          className="rounded-xl border border-teal-200 bg-pastel-mint px-2.5 py-1.5 text-[11px] font-extrabold text-brand-teal-dark"
                        >
                          {t.map.alertPopup.markDogSafeBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(alert.id, 'van_left')}
                          className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700"
                        >
                          {t.map.alertPopup.markVanLeftBtn}
                        </button>
                      </div>
                    )}
                  </article>
                );
              }

              if (item.kind === 'dog') {
                const { dog } = item;
                return (
                  <article
                    key={`nearby-dog-${dog.id}`}
                    className="flex items-center justify-between gap-3 rounded-3xl border border-purple-100/80 bg-white p-3.5 shadow-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {dog.photos[0] && (
                        <img
                          src={dog.photos[0]}
                          alt={dog.name[lang]}
                          className="h-14 w-14 shrink-0 rounded-2xl object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate text-sm font-extrabold text-slate-900">
                            {dog.name[lang]}
                          </h3>
                          <span className="rounded-md bg-pastel-lavender px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                            {dog.earTagId}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {dog.district} · ~{item.distanceKm.toFixed(1)}{' '}
                          {t.map.distanceAway}
                        </p>
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            dog.urgentRescue
                              ? 'bg-pastel-peach text-amber-900'
                              : 'bg-pastel-mint text-brand-teal-dark'
                          }`}
                        >
                          {dog.urgentRescue
                            ? t.map.dogPopup.urgentBadge
                            : t.map.dogPopup.documentedBadge}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDogPassport(dog.id)}
                      className="shrink-0 rounded-2xl bg-pastel-mint px-3 py-2 text-xs font-extrabold text-brand-teal-dark hover:bg-teal-100"
                    >
                      {t.map.dogPopup.openPassport}
                    </button>
                  </article>
                );
              }

              if (item.kind === 'agency') {
                const { agency } = item;
                return (
                  <article
                    key={`nearby-agency-${agency.id}`}
                    className="flex items-center justify-between gap-3 rounded-3xl border border-purple-200/80 bg-gradient-to-r from-white to-pastel-lavender/50 p-3.5 shadow-sm"
                  >
                    <div className="min-w-0">
                      <span className="inline-block rounded-full bg-pastel-lavender px-2 py-0.5 text-[10px] font-extrabold text-purple-900">
                        {agency.agencyType === 'hq'
                          ? t.map.agencyPopup.hqBadge
                          : t.map.agencyPopup.shelterBadge}
                      </span>
                      <p className="mt-1 text-sm font-extrabold text-slate-900">
                        {agency.name[lang]}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-600">
                        {agency.address[lang]} · ~{item.distanceKm.toFixed(1)}{' '}
                        {t.map.distanceAway}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1.5">
                      {agency.phone && (
                        <a
                          href={`tel:${agency.phone.replace(/\s+/g, '')}`}
                          className="rounded-xl bg-brand-teal px-3 py-1.5 text-center text-xs font-extrabold text-white"
                        >
                          {t.guide.agenciesCall}
                        </a>
                      )}
                      <a
                        href={buildGoogleMapsDirectionsUrl(
                          agency.lat,
                          agency.lng,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-purple-200 bg-white px-3 py-1.5 text-center text-xs font-bold text-slate-700"
                      >
                        {t.guide.agenciesMap}
                      </a>
                    </div>
                  </article>
                );
              }

              const { foster } = item;
              return (
                <article
                  key={`nearby-foster-${foster.id}`}
                  className="flex items-center justify-between gap-3 rounded-3xl border border-sky-100 bg-gradient-to-r from-white to-pastel-sky/45 p-3.5 shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-slate-900">
                      {foster.displayName}
                    </p>
                    <p className="text-[11px] font-semibold text-sky-900">
                      {foster.neighborhood} · ~{item.distanceKm.toFixed(1)}{' '}
                      {t.map.distanceAway}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {t.map.fosterPopup.capacity}: {foster.capacityDogs}{' '}
                      {t.map.fosterPopup.dogsUnit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenFosterTab}
                    className="shrink-0 rounded-2xl bg-pastel-sky px-3 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-200/70"
                  >
                    {t.tabs.foster}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Legend + Floating Locate Me & Quick Alert Buttons */}
      <div className="pointer-events-none absolute bottom-3 left-2.5 right-2.5 z-[400] flex items-end justify-between gap-2">
        {viewMode === 'map' ? (
          <div className="pointer-events-auto">
            {!legendExpanded ? (
              <button
                type="button"
                onClick={() => setLegendExpanded(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-purple-100 bg-white/95 px-3 py-2 text-[11px] font-bold text-slate-700 shadow-md backdrop-blur sm:hidden"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-brand-crimson" />
                <span className="h-2.5 w-2.5 rounded-full bg-brand-teal" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#7C6FD6]" />
                <span>{lang === 'ka' ? 'ლეგენდა' : 'Legend'}</span>
              </button>
            ) : null}

            <div
              onClick={() => setLegendExpanded(false)}
              className={`${
                legendExpanded ? 'grid' : 'hidden sm:grid'
              } max-w-[230px] cursor-pointer grid-cols-1 gap-y-1 rounded-2xl border border-purple-100 bg-white/95 px-3 py-2 text-[10px] font-semibold text-slate-700 shadow-md backdrop-blur sm:max-w-none sm:grid-cols-2 sm:gap-x-3`}
            >
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-teal" />
                {t.map.legend.green}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-amber" />
                {t.map.legend.amber}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-400" />
                {t.map.legend.blue}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-crimson" />
                {t.map.legend.red}
              </span>
              <span className="flex items-center gap-1.5 sm:col-span-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#7C6FD6]" />
                {t.map.legend.purple}
              </span>
            </div>
          </div>
        ) : (
          <div />
        )}

        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={handleLocateMe}
            className="inline-flex items-center gap-1.5 rounded-full border border-purple-100 bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-lg backdrop-blur hover:bg-pastel-mint/60 active:scale-95"
          >
            {locating ? (
              <MapPin className="h-4 w-4 animate-bounce text-brand-teal" />
            ) : (
              <Crosshair className="h-4 w-4 text-brand-teal" />
            )}
            <span>{locating ? t.map.locating : t.map.locateMe}</span>
          </button>

          <button
            type="button"
            onClick={() => setQuickAlertOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-brand-crimson px-4 py-3 text-sm font-extrabold text-white shadow-xl ring-4 ring-rose-300/40 hover:opacity-95 active:scale-95"
          >
            <AlertOctagon className="h-5 w-5" />
            <span>{t.map.quickAlertBtn}</span>
          </button>
        </div>
      </div>

      <QuickAlertModal
        isOpen={quickAlertOpen}
        pinCoords={pinCoords}
        gpsCoords={gpsCoords}
        locatingGps={locating}
        gpsDenied={gpsDenied}
        onRequestGps={handleLocateMe}
        dogs={dogs}
        onSubmit={onCreateAlert}
        onClose={() => setQuickAlertOpen(false)}
      />
    </div>
  );
}
