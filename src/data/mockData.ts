import type {
  CaptureAlert,
  ChatMessage,
  DogPassport,
  PublicFosterHost,
  SponsorshipNeed,
  VetEntry,
} from '../types/domain';
import { jitterCoordinates } from '../utils/geo';

function makeDogPlaceholderSvg(
  label: string,
  bgHex: string,
  tagHex: string,
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
    <rect width="400" height="280" fill="${bgHex}"/>
    <circle cx="200" cy="126" r="58" fill="#ffffff" fill-opacity="0.92"/>
    <polygon points="154,84 140,42 178,70" fill="#ffffff" fill-opacity="0.92"/>
    <polygon points="246,84 260,42 222,70" fill="#ffffff" fill-opacity="0.92"/>
    <rect x="234" y="64" width="28" height="16" rx="4" fill="${tagHex}"/>
    <circle cx="182" cy="120" r="6" fill="#0f172a"/>
    <circle cx="218" cy="120" r="6" fill="#0f172a"/>
    <ellipse cx="200" cy="138" rx="10" ry="7" fill="#0f172a"/>
    <text x="200" y="232" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="bold" fill="#ffffff">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const now = Date.now();

export const INITIAL_MOCK_DOGS: DogPassport[] = [
  {
    id: 'dog-saburtalo-1',
    name: { ka: 'ბუბა', en: 'Buba' },
    earTagId: 'TB-4821',
    microchipId: '900118000482101',
    distinctiveMarks:
      'თეთრი ლაქა მკერდზე, მარცხენა ყურზე პატარა ჭრილი / White chest blaze & small notch on left ear',
    vetClinicName: 'Tati Low-Cost Sterilization Clinic',
    sterilizationDate: '2025-10-14',
    district: 'Saburtalo',
    city: 'Tbilisi',
    lat: 41.7241,
    lng: 44.7708,
    photos: [makeDogPlaceholderSvg('TB-4821 · Buba', '#68B8A8', '#FDE047')],
    externalVideoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    vaccinated: true,
    sterilized: true,
    needsMedicalCare: false,
    urgentRescue: false,
    behavioralTier: 'gentle_apartment',
    status: 'on_street',
    notes: {
      ka: 'ძალიან მშვიდი ქერა ძაღლი პეკინის ქუჩის ბაღთან. ბავშვებთან მეგობრულია, ყურზე ყვითელი ბირკა აქვს.',
      en: 'Very calm golden dog near Pekini Ave garden. Friendly with children, yellow ear-tag clearly visible.',
    },
    updatedAt: new Date(now - 3600_000 * 5).toISOString(),
  },
  {
    id: 'dog-vake-2',
    name: { ka: 'მარსი', en: 'Marsi' },
    earTagId: 'TB-3109',
    distinctiveMarks:
      'მოყავისფრო თათები, მარჯვენა წარბთან თეთრი ზოლი / Tan paws & white streak above right eye',
    vetClinicName: 'VetHub Tbilisi',
    sterilizationDate: '2025-08-22',
    district: 'Vake',
    city: 'Tbilisi',
    lat: 41.7094,
    lng: 44.7568,
    photos: [makeDogPlaceholderSvg('TB-3109 · Marsi', '#F2A679', '#FDE047')],
    externalVideoUrl: 'https://t.me/safepaws_ge_demo/42',
    vaccinated: true,
    sterilized: true,
    needsMedicalCare: true,
    urgentRescue: true,
    behavioralTier: 'shy_enclosed_yard',
    status: 'on_street',
    notes: {
      ka: 'ჭავჭავაძის მიმდებარედ. მსუბუქად კოჭლობს მარცხენა თათით, სასწრაფოდ სჭირდება დროებითი შემოღობილი ეზო.',
      en: 'Near Chavchavadze Ave. Mild limp on left paw; urgently needs a quiet temporary fenced yard.',
    },
    updatedAt: new Date(now - 3600_000 * 2).toISOString(),
  },
  {
    id: 'dog-gldani-3',
    name: { ka: 'ლომა', en: 'Loma' },
    earTagId: 'TB-7742',
    district: 'Gldani',
    city: 'Tbilisi',
    lat: 41.7924,
    lng: 44.8152,
    photos: [makeDogPlaceholderSvg('TB-7742 · Loma', '#7FA8E8', '#86EFAC')],
    vaccinated: true,
    sterilized: true,
    needsMedicalCare: false,
    urgentRescue: false,
    behavioralTier: 'gentle_apartment',
    status: 'in_temporary_foster',
    notes: {
      ka: 'გლდანის IV მკ/რ-დან დროებით ეზოშია გადაყვანილი. ეძებს მუდმივ პატრონს.',
      en: 'Moved from Gldani Microdistrict IV into temporary foster yard. Ready for adoption.',
    },
    updatedAt: new Date(now - 3600_000 * 18).toISOString(),
  },
  {
    id: 'dog-didube-4',
    name: { ka: 'რექსი', en: 'Rex' },
    earTagId: 'TB-5590',
    district: 'Didube',
    city: 'Tbilisi',
    lat: 41.7445,
    lng: 44.7826,
    photos: [makeDogPlaceholderSvg('TB-5590 · Rex', '#E57A84', '#FDE047')],
    externalVideoUrl: 'https://www.tiktok.com/@tbilisi_community/video/740000001',
    vaccinated: true,
    sterilized: true,
    needsMedicalCare: false,
    urgentRescue: true,
    behavioralTier: 'shy_enclosed_yard',
    status: 'taken_to_shelter_missing',
    notes: {
      ka: 'დიდუბის მეტროსთან წაიყვანა მანქანამ მიუხედავად ბირკისა. არსებობს მშვიდი ქცევის ვიდეო — ვეძებთ თავშესაფარში.',
      en: 'Taken by capture van near Didube Metro despite valid ear-tag. Calm behavior video linked; tracking municipal shelter.',
    },
    updatedAt: new Date(now - 3600_000 * 9).toISOString(),
  },
  {
    id: 'dog-nadzaladevi-5',
    name: { ka: 'ჭრელა', en: 'Chrela' },
    earTagId: 'TB-6214',
    district: 'Nadzaladevi',
    city: 'Tbilisi',
    lat: 41.7372,
    lng: 44.8012,
    photos: [makeDogPlaceholderSvg('TB-6214 · Chrela', '#9B8FD9', '#FDE047')],
    vaccinated: true,
    sterilized: true,
    needsMedicalCare: false,
    urgentRescue: false,
    behavioralTier: 'needs_trainer',
    status: 'on_street',
    notes: {
      ka: 'ცოტნე დადიანის ქუჩაზე. უცხო ძაღლებზე რეაქციულია, თუმცა ადამიანებთან მშვიდია — სჭირდება კინოლოგის შეფასება.',
      en: 'Tsotne Dadiani St. Reactive toward unfamiliar dogs, calm with caretakers; needs trainer assessment.',
    },
    updatedAt: new Date(now - 3600_000 * 26).toISOString(),
  },
  {
    id: 'dog-batumi-6',
    name: { ka: 'ზღვა', en: 'Zgva' },
    earTagId: 'BT-1104',
    district: 'Batumi Boulevard',
    city: 'Batumi',
    lat: 41.6461,
    lng: 41.6295,
    photos: [makeDogPlaceholderSvg('BT-1104 · Zgva', '#7BC4B4', '#FDE047')],
    vaccinated: true,
    sterilized: true,
    needsMedicalCare: false,
    urgentRescue: false,
    behavioralTier: 'gentle_apartment',
    status: 'adopted',
    notes: {
      ka: 'ბათუმის ბულვარის მეგობრული ძაღლი წარმატებით გაშვილდა ოჯახში.',
      en: 'Friendly Batumi Boulevard dog successfully adopted into a local home.',
    },
    updatedAt: new Date(now - 3600_000 * 72).toISOString(),
  },
];

export const INITIAL_MOCK_ALERTS: CaptureAlert[] = [
  {
    id: 'alert-saburtalo-live',
    lat: 41.7245,
    lng: 44.772,
    witnessesNeeded: true,
    note: 'White municipal van near Pekini / Kazbegi corner — 2 ear-tagged dogs nearby (TB-4821).',
    linkedDogId: 'dog-saburtalo-1',
    responderCount: 3,
    hasResponded: false,
    createdAt: new Date(now - 15 * 60_000).toISOString(),
    expiresAt: new Date(now + 105 * 60_000).toISOString(),
  },
];

const saburtaloJitter = jitterCoordinates(41.7265, 44.762, 'foster-saburtalo');
const vakeJitter = jitterCoordinates(41.7072, 44.749, 'foster-vake');
const gldaniJitter = jitterCoordinates(41.789, 44.812, 'foster-gldani');
const nadzaladeviJitter = jitterCoordinates(41.739, 44.805, 'foster-nadzaladevi');

export const INITIAL_MOCK_FOSTERS: PublicFosterHost[] = [
  {
    id: 'foster-saburtalo',
    displayName: 'Nino K. (Saburtalo Coordinator)',
    neighborhood: 'Saburtalo (upper Delisi)',
    city: 'Tbilisi',
    approxLat: saburtaloJitter.lat,
    approxLng: saburtaloJitter.lng,
    capacityDogs: 2,
    fenceSecurity: 'fully_fenced',
    neededSupport: {
      ka: 'მშრალი საკვები (15 კგ) და ანტიპარაზიტული წვეთები',
      en: 'Dry dog food (15 kg) and anti-parasite drops',
    },
    isVerified: true,
    openCapacity: true,
  },
  {
    id: 'foster-vake',
    displayName: 'Giorgi M.',
    neighborhood: 'Vake / Bagebi edge',
    city: 'Tbilisi',
    approxLat: vakeJitter.lat,
    approxLng: vakeJitter.lng,
    capacityDogs: 1,
    fenceSecurity: 'indoor_apartment',
    neededSupport: {
      ka: 'სახლის გადამყვანი ბოქსი (კრეიტი) მშვიდი ძაღლისთვის',
      en: 'Large indoor crate for a calm recovering dog',
    },
    isVerified: true,
    openCapacity: true,
  },
  {
    id: 'foster-gldani',
    displayName: 'Tamar & Levan Yard',
    neighborhood: 'Gldani (Private Sector)',
    city: 'Tbilisi',
    approxLat: gldaniJitter.lat,
    approxLng: gldaniJitter.lng,
    capacityDogs: 3,
    fenceSecurity: 'needs_fence_repair',
    neededSupport: {
      ka: '12 მეტრი მავთულბადე ღობის გასამაგრებლად (~180 ₾)',
      en: '12m chain-link fence wire to seal side gate (~180 GEL)',
    },
    isVerified: true,
    openCapacity: true,
  },
  {
    id: 'foster-nadzaladevi',
    displayName: 'Salome B.',
    neighborhood: 'Nadzaladevi / Lotkini',
    city: 'Tbilisi',
    approxLat: nadzaladeviJitter.lat,
    approxLng: nadzaladeviJitter.lng,
    capacityDogs: 1,
    fenceSecurity: 'fully_fenced',
    neededSupport: {
      ka: 'ვეტერინარული შემოწმება და სისხლის ანალიზი',
      en: 'Initial vet checkup & blood panel',
    },
    isVerified: false,
    openCapacity: true,
  },
];

export const INITIAL_MOCK_SPONSORSHIPS: SponsorshipNeed[] = [
  {
    id: 'spon-1',
    fosterHostId: 'foster-saburtalo',
    fosterLabel: 'Nino K. — Saburtalo',
    neighborhood: 'Saburtalo',
    dogName: { ka: 'ბუბა', en: 'Buba' },
    title: {
      ka: 'ყოველთვიური საკვები და ვიტამინები',
      en: 'Monthly Food & Care Pack',
    },
    description: {
      ka: 'ეხმარება 2 დროებით შეფარებულ ძაღლს სრულფასოვანი კვებით.',
      en: 'Covers 1 month of kibble and flea prevention for 2 temporary foster dogs.',
    },
    monthlyTargetGel: 140,
    pledgedGel: 65,
    tbcIban: 'GE00TB0000000000000001 (PLACEHOLDER)',
    bogIban: 'GE00BG0000000000000002 (PLACEHOLDER)',
    isOneTime: false,
    isVerified: true,
  },
  {
    id: 'spon-2',
    fosterHostId: 'foster-gldani',
    fosterLabel: 'Tamar & Levan — Gldani',
    neighborhood: 'Gldani',
    title: {
      ka: 'ღობის მავთულბადის შეძენა (3 ძაღლისთვის)',
      en: 'Fence Wire Micro-Grant (Unlocks 3 Foster Spots)',
    },
    description: {
      ka: 'ერთჯერადი მასალები ეზოს სრულად დახურვისთვის მუნიციპალური წესების შესაბამისად.',
      en: 'One-time materials to fully enclose yard to safe foster standards.',
    },
    monthlyTargetGel: 180,
    pledgedGel: 110,
    tbcIban: 'GE00TB0000000000000003 (PLACEHOLDER)',
    bogIban: 'GE00BG0000000000000004 (PLACEHOLDER)',
    isOneTime: true,
    isVerified: true,
  },
  {
    id: 'spon-3',
    fosterHostId: 'foster-vake',
    fosterLabel: 'Giorgi M. — Vake / Bagebi',
    neighborhood: 'Vake',
    dogName: { ka: 'მარსი', en: 'Marsi' },
    title: {
      ka: 'თათის რენტგენი და ვეტ-ვიზიტი',
      en: 'Paw X-Ray & Vet Evaluation',
    },
    description: {
      ka: 'მარსის კოჭლობის დიაგნოსტიკა და ტკივილგამაყუჩებელი კურსი.',
      en: 'Diagnostic X-ray and recovery meds for Marsi.',
    },
    monthlyTargetGel: 120,
    pledgedGel: 45,
    tbcIban: 'GE00TB0000000000000005 (PLACEHOLDER)',
    bogIban: 'GE00BG0000000000000006 (PLACEHOLDER)',
    isOneTime: true,
    isVerified: true,
  },
];

export const INITIAL_MOCK_CHAT: ChatMessage[] = [
  {
    id: 'msg-1',
    threadId: 'foster-saburtalo',
    senderAlias: 'Nino K. (Verified Foster)',
    isOwn: false,
    body: 'გამარჯობა! ეზო სრულად შემოღობილია. დღეს 19:00-მდე შემიძლია მივიღო მშვიდი ბირკიანი ძაღლი.',
    createdAt: new Date(now - 25 * 60_000).toISOString(),
  },
  {
    id: 'msg-2',
    threadId: 'foster-saburtalo',
    senderAlias: 'Volunteer Rescuer',
    isOwn: true,
    body: 'მადლობა ნინო! ბუბას (TB-4821) ვიდეო და პასპორტი უკვე ატვირთულია, მშვიდია და საბელს ეჩვევა.',
    createdAt: new Date(now - 12 * 60_000).toISOString(),
  },
];

export const MOCK_VETS: VetEntry[] = [
  {
    id: 'vet-1',
    name: {
      ka: 'ვეტ-ჰაბი თბილისი (24/7)',
      en: 'VetHub Tbilisi Emergency (24/7)',
    },
    category: 'vet_clinic',
    city: 'Tbilisi',
    district: 'Saburtalo',
    address: {
      ka: 'ვაჟა-ფშაველას გამზ. 45 (სატესტო მისამართი)',
      en: '45 Vazha-Pshavela Ave (Placeholder)',
    },
    phone: '+995 32 200 11 22',
    hours: { ka: '24/7 გადაუდებელი', en: '24/7 Emergency' },
    is24hEmergency: true,
    lowCostSterilization: false,
    isVerified: true,
    lat: 41.7248,
    lng: 44.7564,
    services: {
      ka: 'ტრავმატოლოგია, რენტგენი, გადაუდებელი სტაციონარი',
      en: 'Trauma surgery, X-ray, 24/7 ICU stabilization',
    },
  },
  {
    id: 'vet-2',
    name: {
      ka: 'სათემო სტერილიზაციის კლინიკა „თათი“',
      en: 'Tati Low-Cost Sterilization Clinic',
    },
    category: 'sterilization',
    city: 'Tbilisi',
    district: 'Didube',
    address: {
      ka: 'წერეთლის გამზ. 112 (სატესტო)',
      en: '112 Tsereteli Ave (Placeholder)',
    },
    phone: '+995 599 11 22 33',
    hours: { ka: 'ორშ–შაბ 10:00–19:00', en: 'Mon–Sat 10:00–19:00' },
    is24hEmergency: false,
    lowCostSterilization: true,
    isVerified: true,
    lat: 41.7418,
    lng: 44.7812,
    services: {
      ka: 'შეღავათიანი კასტრაცია/სტერილიზაცია, ვაქცინაცია, ბირკირება',
      en: 'Low-cost spay/neuter, rabies vaccination, ear-tagging',
    },
  },
  {
    id: 'vet-3',
    name: {
      ka: 'კინოლოგიური ცენტრი „მშვიდი ნაბიჯი“',
      en: 'Calm Step Behavioral Trainers',
    },
    category: 'trainer',
    city: 'Tbilisi',
    district: 'Vake',
    address: {
      ka: 'წყნეთის გზატკეცილი 18 (სატესტო)',
      en: '18 Tskneti Hwy (Placeholder)',
    },
    phone: '+995 577 44 55 66',
    hours: { ka: 'ყოველდღე 09:00–20:00', en: 'Daily 09:00–20:00' },
    is24hEmergency: false,
    lowCostSterilization: false,
    isVerified: true,
    lat: 41.7031,
    lng: 44.7392,
    services: {
      ka: 'შიშისა და რეაქციულობის შეფასება, სოციალიზაციის გეგმა',
      en: 'Fear/reactivity triage, socialization plans for shelter/street dogs',
    },
  },
  {
    id: 'vet-4',
    name: {
      ka: 'ბათუმის გადაუდებელი ვეტ-ცენტრი',
      en: 'Batumi Coastal Vet 24/7',
    },
    category: 'vet_clinic',
    city: 'Batumi',
    district: 'Center',
    address: {
      ka: 'ჭავჭავაძის ქ. 78 (სატესტო)',
      en: '78 Chavchavadze St (Placeholder)',
    },
    phone: '+995 422 20 00 44',
    hours: { ka: '24/7 გადაუდებელი', en: '24/7 Emergency' },
    is24hEmergency: true,
    lowCostSterilization: true,
    isVerified: true,
    lat: 41.6422,
    lng: 41.6355,
    services: {
      ka: '24/7 დახმარება, შეღავათიანი სტერილიზაცია ქუჩის ძაღლებისთვის',
      en: '24/7 emergency care & discounted community dog sterilization',
    },
  },
  {
    id: 'vet-5',
    name: {
      ka: 'ქუთაისის ვეტ-დახმარება',
      en: 'Kutaisi Community Vet Aid',
    },
    category: 'sterilization',
    city: 'Kutaisi',
    district: 'Center',
    address: {
      ka: 'აღმაშენებლის გამზ. 34 (სატესტო)',
      en: '34 Agmashenebeli Ave (Placeholder)',
    },
    phone: '+995 595 33 44 55',
    hours: { ka: 'ორშ–პარ 09:30–18:30', en: 'Mon–Fri 09:30–18:30' },
    is24hEmergency: false,
    lowCostSterilization: true,
    isVerified: true,
    lat: 42.2662,
    lng: 42.6921,
    services: {
      ka: 'კასტრაცია, ანტირაბიული აცრები, პირველადი დახმარება',
      en: 'Sterilization, rabies shots, wound care',
    },
  },
  {
    id: 'vet-6',
    name: {
      ka: 'გორი-რუსთავის მობილური კინოლოგი',
      en: 'Gori & Rustavi Field Behaviorist',
    },
    category: 'trainer',
    city: 'Gori',
    district: 'Center',
    address: {
      ka: 'სტალინის გამზ. 12 (სატესტო)',
      en: '12 Stalin Ave (Placeholder)',
    },
    phone: '+995 591 77 88 99',
    hours: { ka: 'შეთანხმებით 10:00–19:00', en: 'By appointment 10:00–19:00' },
    is24hEmergency: false,
    lowCostSterilization: false,
    isVerified: false,
    lat: 41.9854,
    lng: 44.1112,
    services: {
      ka: 'ადგილზე მისვლით ძაღლის ქცევის დოკუმენტირება და ტრენინგი',
      en: 'On-site calm behavior evaluation & foster transition coaching',
    },
  },
];
