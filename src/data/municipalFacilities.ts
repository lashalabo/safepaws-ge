import type { MunicipalFacility } from '../types/domain';

/**
 * Public directory of Municipal Animal Monitoring Agencies and intake shelters
 * across Georgia, cached offline so citizens can lawfully locate ear-tagged
 * community dogs after capture and request intake records.
 */
export const MUNICIPAL_FACILITIES: MunicipalFacility[] = [
  {
    id: 'ama-tbilisi-shelter',
    name: {
      ka: 'თბილისის მუნიციპალური ცხოველთა თავშესაფარი (სსიპ AMA)',
      en: 'Tbilisi Municipal Animal Shelter (AMA)',
    },
    agencyType: 'shelter',
    city: 'Tbilisi',
    address: {
      ka: 'ალექსანდრე თვალჭრელიძის ქ. №45ა (ყოფ. №17ა), ვარკეთილი',
      en: '45a Aleksandre Tvalchrelidze St (Varketili / Samgori), Tbilisi',
    },
    phone: '+995 32 2 421 171',
    secondaryPhone: '+995 577 95 85 55',
    website: 'https://ama.gov.ge',
    lat: 41.70245,
    lng: 44.90155,
    notes: {
      ka: 'თბილისის მთავარი მუნიციპალური მიღების თავშესაფარი. ბირკიანი ძაღლის გადაყვანისას მოითხოვეთ მიღების ოქმი და საფუძველი.',
      en: 'Primary Tbilisi municipal intake facility. When tracking a tagged dog, ask calmly for the intake log and ear-tag ID record.',
    },
  },
  {
    id: 'ama-tbilisi-hq',
    name: {
      ka: 'ცხოველთა მონიტორინგის სააგენტო — მთავარი ოფისი',
      en: 'Tbilisi Animal Monitoring Agency (HQ)',
    },
    agencyType: 'hq',
    city: 'Tbilisi',
    address: {
      ka: 'დავით გურამიშვილის გამზ., ჩიხი №5, თბილისი',
      en: '5 Davit Guramishvili Ave, Lane N5, Tbilisi',
    },
    phone: '+995 32 2 421 424',
    secondaryPhone: '+995 577 95 87 77',
    website: 'https://ama.gov.ge',
    lat: 41.7712,
    lng: 44.7965,
    notes: {
      ka: 'თბილისის მერიის სსიპ სააგენტოს ადმინისტრაციული ოფისი. გადაუდებელ შემთხვევებში ასევე მოქმედებს 112.',
      en: 'Administrative headquarters of Tbilisi City Hall Animal Monitoring Agency (general emergency dispatch: 112).',
    },
  },
  {
    id: 'batumi-shelter',
    name: {
      ka: 'ბათუმის ცხოველთა თავშესაფარი / პოპულაციის მართვის ცენტრი',
      en: 'Batumi Municipal Animal Shelter / Population Management',
    },
    agencyType: 'shelter',
    city: 'Batumi',
    address: {
      ka: 'აეროპორტის გზატკეცილი №251, ბათუმი',
      en: '251 Airport Highway, Batumi',
    },
    phone: '+995 574 06 86 92',
    lat: 41.6176,
    lng: 41.6085,
    notes: {
      ka: 'ბათუმის მუნიციპალური ცხოველთა მონიტორინგისა და მიღების ობიექტი.',
      en: 'Batumi municipal animal monitoring and intake center.',
    },
  },
  {
    id: 'kutaisi-shelter',
    name: {
      ka: 'ქუთაისის მუნიციპალური ცხოველთა თავშესაფარი',
      en: 'Kutaisi Municipal Animal Shelter',
    },
    agencyType: 'shelter',
    city: 'Kutaisi',
    address: {
      ka: 'ავტომშენებლის ქ. №53, ქუთაისი',
      en: '53 Avtomshenebeli St, Kutaisi',
    },
    phone: '+995 595 03 58 53',
    lat: 42.2568,
    lng: 42.6625,
    notes: {
      ka: 'ქუთაისის მუნიციპალური თავშესაფარი და ბირკირების სერვისი.',
      en: 'Kutaisi municipal intake shelter and ear-tagging service.',
    },
  },
  {
    id: 'gori-agency',
    name: {
      ka: 'შიდა ქართლის მიუსაფარი ცხოველების ინტერმუნიციპალური სააგენტო',
      en: 'Gori / Shida Kartli Intermunicipal Animal Agency',
    },
    agencyType: 'shelter',
    city: 'Gori',
    address: {
      ka: 'გრიგოლ ფერაძის ქ. №5 / შინდისის გზატკეცილი მე-2 კმ, გორი',
      en: '5 Grigol Peradze St / Shindisi Hwy km 2, Gori',
    },
    phone: '+995 595 33 55 08',
    lat: 41.9725,
    lng: 44.1135,
    notes: {
      ka: 'ემსახურება გორსა და შიდა ქართლის მუნიციპალიტეტებს.',
      en: 'Serves Gori and Shida Kartli regional municipalities.',
    },
  },
  {
    id: 'rustavi-agency',
    name: {
      ka: 'რუსთავის ცხოველთა მონიტორინგის ცენტრი',
      en: 'Rustavi Animal Monitoring Center',
    },
    agencyType: 'shelter',
    city: 'Rustavi',
    address: {
      ka: 'ბათუმის ქ. №17 (ვოლიერები გაგარინის ქუჩის მიმდებარედ), რუსთავი',
      en: '17 Batumi St (aviaries near Gagarin St), Rustavi',
    },
    lat: 41.5515,
    lng: 44.9965,
    notes: {
      ka: 'რუსთავის მუნიციპალური მონიტორინგის სამსახური და ვოლიერები.',
      en: 'Rustavi municipal animal monitoring office and holding enclosures.',
    },
  },
  {
    id: 'ozurgeti-shelter',
    name: {
      ka: 'ოზურგეთის ცხოველთა პოპულაციის მართვის ცენტრი',
      en: 'Ozurgeti Municipal Population Management Center',
    },
    agencyType: 'shelter',
    city: 'Ozurgeti',
    address: {
      ka: 'სოფელი ოზურგეთი, ოზურგეთის მუნიციპალიტეტი',
      en: 'Village Ozurgeti, Ozurgeti Municipality',
    },
    phone: '+995 511 24 00 40',
    lat: 41.9244,
    lng: 42.0068,
    notes: {
      ka: 'მუნიციპალიტეტის მერიის ცხელი ხაზი ვეტერინარული სტანდარტების და მიღების შესამოწმებლად.',
      en: 'Municipal hotline for intake verification and compliance checks.',
    },
  },
  {
    id: 'gurjaani-shelter',
    name: {
      ka: 'გურჯაანის (კახეთის) რეგიონული ცხოველთა თავშესაფარი',
      en: 'Gurjaani Regional Shelter (Kakheti)',
    },
    agencyType: 'shelter',
    city: 'Gurjaani',
    address: {
      ka: 'გურჯაანის მუნიციპალიტეტი, კახეთი',
      en: 'Gurjaani Municipality, Kakheti Region',
    },
    lat: 41.7429,
    lng: 45.8011,
    notes: {
      ka: 'ემსახურება კახეთის რეგიონის მუნიციპალიტეტებს.',
      en: 'Regional municipal intake facility serving Kakheti municipalities.',
    },
  },
];
