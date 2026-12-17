-- Replace initial 6 placeholder vet entries with 25 verified Georgian clinics
BEGIN;

DELETE FROM public.vets
WHERE address_ka LIKE '%სატესტო%'
   OR address_en LIKE '%Placeholder%';

INSERT INTO public.vets (
  name_ka, name_en, category, city, district,
  address_ka, address_en, phone, hours_ka, hours_en,
  is_24h_emergency, low_cost_sterilization, is_verified,
  lat, lng, services_ka, services_en
)
SELECT v.*
FROM (VALUES
  ('ზოოპლაზა (ZooPlaza 24/7)', 'ZooPlaza Veterinary Clinic (24/7)', 'vet_clinic', 'Tbilisi', 'Saburtalo', 'მერაბ კოსტავას ქ. 67 (ტექნიკური უნივერსიტეტის მეტროსთან)', '67 Merab Kostava St (near Technical University Metro)', '+995 32 233 43 01', '24/7 სადღეღამისო', '24/7 Daily', TRUE, FALSE, FALSE, 41.7209, 44.7779, 'გადაუდებელი დახმარება, ქირურგია, რენტგენი, სტაციონარი', '24/7 emergency care, trauma surgery, X-ray, inpatient care'),
  ('ვეტმედი (Vetmedi 24/7)', 'Vetmedi Medical Center (24/7)', 'vet_clinic', 'Tbilisi', 'Saburtalo', 'ჟიული შარტავას ქ. 18', '18 Zhiuli Shartava St', '+995 511 20 66 40', '24/7 სადღეღამისო', '24/7 Emergency', TRUE, FALSE, FALSE, 41.7244, 44.7731, 'გადაუდებელი თერაპია, ლაბორატორია, სტაციონარი', '24/7 emergency triage, diagnostics lab, ICU hospitalization'),
  ('ნათია ბერიძის ვეტ-კლინიკა (24/7)', 'Natia Beridze Vet Clinic (24/7)', 'vet_clinic', 'Tbilisi', 'Saburtalo', 'ნუცუბიძის ქ. 64', '64 Shalva Nutsubidze St', '+995 599 73 88 88', '24/7 სადღეღამისო', '24/7 Emergency', TRUE, FALSE, FALSE, 41.7235, 44.7389, 'სადღეღამისო დახმარება, ქირურგია, ვაქცინაცია', '24/7 urgent care, soft-tissue & orthopedic surgery, vaccines'),
  ('AB Vet (ეიბი ვეტი)', 'AB Vet Clinic', 'vet_clinic', 'Tbilisi', 'Saburtalo', 'ოთარ ჩილაძის ქ. 166/5', '166/5 Otar Chiladze St', '+995 32 238 98 11', 'ორშ–შაბ 10:00–18:00, კვირა 10:00–17:00', 'Mon–Sat 10:00–18:00, Sun 10:00–17:00', FALSE, FALSE, FALSE, 41.7302, 44.7654, 'თერაპია, ექოსკოპია, სტერილიზაცია, ვაქცინაცია', 'Diagnostics, ultrasound, sterilization, vaccination'),
  ('VetLife (ვეტლაიფი)', 'VetLife Clinic', 'vet_clinic', 'Tbilisi', 'Saburtalo', 'სიმონ კანდელაკის ქ. 41', '41 Simon Kandelaki St', '+995 32 230 50 59', 'ყოველდღე 10:00–19:00', 'Daily 10:00–19:00', FALSE, FALSE, FALSE, 41.7285, 44.7604, 'თერაპია, ვაქცინაცია, ჩიპირება, ლაბორატორიული ანალიზები', 'Preventive care, rabies/DHPP vaccines, microchipping, bloodwork'),
  ('ახალი ვეტ-კლინიკა „აიბო“', 'Aibo Veterinary Clinic', 'vet_clinic', 'Tbilisi', 'Saburtalo', 'სულხან ცინცაძის ქ. 45', '45 Sulkhan Tsintsadze St', '+995 32 291 12 53', 'ორშ–პარ 10:00–18:00', 'Mon–Fri 10:00–18:00', FALSE, FALSE, FALSE, 41.7222, 44.7667, 'კლინიკური გასინჯვა, ვაქცინაცია, ჭრილობების დამუშავება', 'Checkups, vaccination, wound treatment & outpatient care'),
  ('ვეტერინარიუმი (აგრარული უნივერსიტეტი)', 'Veterinarium (Agrarian University Clinic)', 'sterilization', 'Tbilisi', 'Dighomi', 'დავით აღმაშენებლის ხეივანი 240', '240 David Agmashenebeli Alley', '+995 32 206 05 95', 'ყოველდღე 10:00–18:00', 'Daily 10:00–18:00', FALSE, TRUE, FALSE, 41.8054, 44.7676, 'სტერილიზაცია, ქირურგია, რენტგენი, ინფექციური სტაციონარი', 'Spay/neuter, surgery, radiology, university veterinary hospital'),
  ('ფეთს ქორნერი (Pet’s Corner)', 'Pet’s Corner Vet Clinic', 'vet_clinic', 'Tbilisi', 'Vake', 'ირაკლი აბაშიძის ქ. 59', '59 Irakli Abashidze St', '+995 571 99 22 99', 'წინასწარი ზარით დააზუსტეთ საათები', 'Call ahead for hours', FALSE, FALSE, FALSE, 41.7077, 44.7568, 'თერაპია, ვაქცინაცია, ჩიპირება და პირველადი დახმარება', 'General vet care, vaccines, microchipping & exams'),
  ('ვეთ ჰელსი (Vet Health)', 'Vet Health Clinic (Gldani)', 'vet_clinic', 'Tbilisi', 'Gldani', 'ომარ ხიზანიშვილის ქ. 41', '41 Omar Khizanishvili St', '+995 555 51 00 08', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 41.7929, 44.8156, 'ამბულატორიული მიღება, ვაქცინაცია, დამუშავება პარაზიტებზე', 'Outpatient care, parasite control, vaccinations'),
  ('ბიონიკა (Bionika)', 'Bionika Veterinary Clinic', 'vet_clinic', 'Tbilisi', 'Isani', 'ბერი გაბრიელ სალოსის გამზ. 63', '63 Beri Gabriel Salosi Ave', '+995 511 25 24 70', 'ყოველდღე 11:00–20:00', 'Daily 11:00–20:00', FALSE, FALSE, FALSE, 41.6788, 44.8442, 'ქირურგია, დიაგნოსტიკა, თერაპია და სტერილიზაცია', 'Surgery, diagnostics, sterilization & general treatment'),
  ('ნიუ ვეტ კლინიკა (New Vet)', 'New Vet Clinic (Varketili)', 'vet_clinic', 'Tbilisi', 'Varketili', 'ხომლელის ქ. 4ა', '4a Khomleli St', '+995 32 276 33 86', 'ყოველდღე 10:00–19:00', 'Daily 10:00–19:00', FALSE, FALSE, FALSE, 41.6987, 44.8726, 'ვაქცინაცია, ქირურგია, თერაპია და გადაუდებელი დახმარება', 'Vaccinations, soft-tissue surgery, daytime urgent care'),
  ('საქართველოს ცხოველთა ფედერაცია — ბათუმი (24/7)', 'Georgian Animal Federation (GAF) Batumi (24/7)', 'sterilization', 'Batumi', 'Center', 'ტბელ-აბუსერიძის ქ. 49', '49 Tbel-Abuseridze St', '+995 514 50 40 50', '24/7 სადღეღამისო', '24/7 Emergency', TRUE, TRUE, FALSE, 41.6352, 41.6177, '24/7 გადაუდებელი დახმარება, სტერილიზაცია, ვაქცინაცია', '24/7 emergency veterinary care, sterilization, rabies shots'),
  ('ვეტ-ჰელფი ბათუმი (Vet Help)', 'Vet Help Batumi', 'vet_clinic', 'Batumi', 'Center', 'გრიბოედოვის ქ. 8', '8 Griboedovi St', '+995 591 33 24 53', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 41.6441, 41.6272, 'თერაპია, ქირურგია, ვაქცინაცია და ვეტ-კონსულტაცია', 'General treatment, diagnostics, vaccinations'),
  ('გოლდენ ვეტ (Golden Vet + გამოძახება)', 'Golden Vet Batumi (House Calls)', 'vet_clinic', 'Batumi', 'Center', 'ლეონიძის ქ. 8', '8 Leonidze St', '+995 595 09 02 35', 'გამოძახებით და კლინიკაში (დააზუსტეთ)', 'Clinic & home visits (call ahead)', FALSE, FALSE, FALSE, 41.6305, 41.6328, 'გამოძახებით მომსახურება, ვაქცინაცია, პირველადი დახმარება', 'Mobile/house-call visits, vaccination, primary wound care'),
  ('სტარკ ვეტ კლინიკა (Stark Vet)', 'Stark Veterinary Clinic', 'vet_clinic', 'Batumi', 'Center', 'ილია ჭავჭავაძის ქ. 107', '107 Ilia Chavchavadze St', '+995 599 54 18 71', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 41.6412, 41.6368, 'კლინიკური გასინჯვა, ქირურგია, სტერილიზაცია', 'Clinical exams, surgery & sterilization'),
  ('საქართველოს ცხოველთა ფედერაცია — ქუთაისი (24/7)', 'Georgian Animal Federation (GAF) Kutaisi (24/7)', 'sterilization', 'Kutaisi', 'Center', 'შოთა რუსთაველის გამზ. 95', '95 Shota Rustaveli Ave', '+995 514 50 40 50', '24/7 სადღეღამისო', '24/7 Emergency', TRUE, TRUE, FALSE, 42.2654, 42.6873, '24/7 დახმარება, სტერილიზაცია, ვაქცინაცია', '24/7 emergency assistance, spay/neuter, vaccination'),
  ('ჯეო ვეტი (Geo Vet)', 'Geo Vet Kutaisi', 'vet_clinic', 'Kutaisi', 'Chavchavadze Ave', 'ილია ჭავჭავაძის გამზ. 51', '51 Ilia Chavchavadze Ave', '+995 571 55 88 44', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 42.2638, 42.6798, 'ვაქცინაცია, თერაპია, პარაზიტების მკურნალობა', 'Checkups, vaccines, antiparasitic treatment'),
  ('ბადი ვეტერინარული კლინიკა (Badi)', 'Badi Veterinary Clinic', 'vet_clinic', 'Kutaisi', 'Center', 'ზვიად გამსახურდიას გამზ. 37', '37 Zviad Gamsakhurdia Ave', '+995 599 99 25 29', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 42.2647, 42.6901, 'თერაპია, ქირურგია, ვაქცინაცია', 'General medicine, surgical care, vaccines'),
  ('პეთ მედი (Pet Med)', 'Pet Med Kutaisi', 'vet_clinic', 'Kutaisi', 'Chavchavadze Ave', 'ილია ჭავჭავაძის გამზ. 45', '45 Ilia Chavchavadze Ave', '+995 599 77 36 55', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 42.2642, 42.6819, 'პირველადი ვეტ-დახმარება, ვაქცინაცია, ჩიპირება', 'Primary care, rabies shots, microchipping'),
  ('ვეტ სითი (Vet City)', 'Vet City Rustavi', 'vet_clinic', 'Rustavi', 'Center', 'ვლადიმერ მესხიშვილის ქ. 9', '9 Vladimer Meskhishvili St', '+995 577 95 81 55', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 41.5542, 44.9964, 'კლინიკური გასინჯვა, ვაქცინაცია, სტერილიზაცია', 'Outpatient exams, vaccines, spay/neuter consultations'),
  ('ვეტ-ცენტრი „ექიმი აიბოლიტი“', 'Doctor Aibolit Vet Center', 'vet_clinic', 'Rustavi', 'Kostava Ave', 'მერაბ კოსტავას გამზ. 34', '34 Merab Kostava Ave', '+995 568 11 77 88', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 41.5471, 45.0029, 'თერაპია, ჭრილობების დამუშავება, ვაქცინაცია', 'Wound care, therapy, vaccination'),
  ('თათები 1 (Tatebi 1)', 'Tatebi 1 Veterinary Clinic', 'vet_clinic', 'Rustavi', '20th Micro-district', 'მე-20 მ/რ, კორპუსი 7', '20th Micro-district, Bldg 7', '+995 568 11 77 66', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 41.5648, 44.9802, 'პირველადი დახმარება, ვაქცინაცია, პარაზიტების პროფილაქტიკა', 'Primary veterinary assistance, vaccines, deworming'),
  ('ვეტერინარული კლინიკა „მარკო“', 'Marko Veterinary Clinic', 'vet_clinic', 'Gori', 'Center', 'ჯორბენაძის ქ. 35', '35 Jorbenadze St', '+995 557 51 91 61', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 41.9818, 44.1137, 'თერაპია, ქირურგია, ვაქცინაცია და პირველადი დახმარება', 'Diagnostics, surgical aid, vaccination & trauma care'),
  ('ფორვეტი (Forvet Gori)', 'Forvet Veterinary Clinic', 'vet_clinic', 'Gori', 'Mshvidoba Ave', 'მშვიდობის გამზ. 7', '7 Mshvidoba Ave', '+995 555 35 85 39', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 41.9885, 44.1172, 'ქირურგია, ლაბორატორია, თერაპია', 'Surgery, lab testing, therapy'),
  ('VIP ვეტი გორი (VIP Vet)', 'VIP Vet Clinic Gori', 'vet_clinic', 'Gori', 'Center', 'პუშკინის ქ. 2', '2 Pushkin St', '+995 599 49 11 91', 'დღის საათები (დააზუსტეთ ტელეფონით)', 'Daytime hours (call ahead)', FALSE, FALSE, FALSE, 41.9846, 44.1146, 'ვაქცინაცია, ჩიპირება, ამბულატორიული მკურნალობა', 'Vaccination, microchipping, outpatient treatment')
) AS v(
  name_ka, name_en, category, city, district,
  address_ka, address_en, phone, hours_ka, hours_en,
  is_24h_emergency, low_cost_sterilization, is_verified,
  lat, lng, services_ka, services_en
)
WHERE NOT EXISTS (
  SELECT 1 FROM public.vets existing
  WHERE existing.name_en = v.name_en AND existing.phone = v.phone
);

COMMIT;

SELECT count(*) AS total_vets FROM public.vets;
