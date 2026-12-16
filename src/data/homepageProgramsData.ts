import hepatitisVaccinationPhoto from '../assets/images/project_hepatitis_vaccination_1797408655991.jpg';
import freeMedicalCampPhoto from '../assets/images/project_free_medical_camp_1797408657759.jpg';
import winterBlanketReliefPhoto from '../assets/images/project_winter_blanket_relief_1797408656205.jpg';
import emergencyBloodLabPhoto from '../assets/images/project_emergency_blood_lab_1797408656883.jpg';
import orientationSeminarPhoto from '../assets/images/event_orientation_seminar_1797408657324.jpg';
import thalassemiaCarePhoto from '../assets/images/campaign_thalassemia_care_1797408658788.jpg';

import campDrivePhoto from '../assets/images/community_camp_drive_1797318850995.jpg';
import volunteerCarePhoto from '../assets/images/community_volunteer_care_1797318850019.jpg';
import medicalCampusPhoto from '../assets/images/community_medical_campus_1797318850965.jpg';
import donorHonorPhoto from '../assets/images/community_donor_honor_1797318853467.jpg';

import type {
  DonationCampaignItem,
  EventNewsCategory,
  EventNewsItem,
  OnGoingProjectItem,
} from '../types';
export type {
  DonationCampaignItem,
  EventNewsCategory,
  EventNewsItem,
  OnGoingProjectItem,
};

export const ONGOING_PROJECTS: OnGoingProjectItem[] = [
  {
    id: 'proj-emergency-blood-bank',
    title: '24/7 Emergency Blood Bank & Dispatch',
    category: 'Blood & Emergency Care',
    shortDescription:
      'Round-the-clock voluntary donor matching and cross-match coordination for critical ICU, surgical, and obstetric wards at SZMC Hospital.',
    fullOverview:
      'Sondhani SZMC Unit maintains an active 24/7 emergency dispatch desk connecting verified MBBS student and alumni donors directly with admitted hospital patients in Bogura—always 100% free and non-commercial.',
    location: 'SZMC Hospital & Transfusion Desk, Bogura',
    cadence: 'Active 24/7 Year-Round',
    highlights: [
      'Rapid rare-group matching for O-, AB-, and B- surgical emergencies',
      'Smart 90-day deferral tracking to safeguard donor health',
      'Direct coordination with SZMC Hospital blood bank staff',
    ],
    imageUrl: emergencyBloodLabPhoto,
    relatedWorkId: 'emergency-blood-supply-support',
    actionLabel: 'Browse Blood Requests',
    actionTab: 'blood_requests',
  },
  {
    id: 'proj-hepatitis-b-drive',
    title: 'Hepatitis B Screening & Vaccination Drive',
    category: 'Preventive Health',
    shortDescription:
      'Confidential rapid HBsAg screening followed by cold-chain verified 3-dose Hepatitis B immunization for students and local residents.',
    fullOverview:
      'Early detection and timely immunization protect future doctors and rural communities alike. Our volunteers organize scheduled screening booths and multi-dose vaccine follow-up cycles across SZMC campus and Bogura.',
    location: 'SZMC Academic Campus & Outreach Booths',
    cadence: 'Scheduled Multi-Dose Cycles',
    highlights: [
      'Confidential rapid HBsAg testing on campus',
      'Cold-chain maintained 3-dose vaccination tracking',
      'Clinical referral guidance for positive screening cases',
    ],
    imageUrl: hepatitisVaccinationPhoto,
    relatedWorkId: 'hepatitis-b-vaccination-campaign',
    actionLabel: 'View Upcoming Camps',
    actionTab: 'camps',
  },
  {
    id: 'proj-free-medical-camps',
    title: 'Free Medical Camps & Essential Medicine',
    category: 'Community Healthcare',
    shortDescription:
      'Volunteer physicians and senior medical students delivering free consultations, blood pressure and diabetes checks, and prescribed medicines.',
    fullOverview:
      'Bringing clinical care beyond hospital walls, Sondhani SZMC teams travel to underserved unions across Bogura to provide free primary consultations, glucose screening, and essential medicines at zero cost.',
    location: 'Rural Unions & Low-Income Areas, Bogura',
    cadence: 'Seasonal & Outreach Schedule',
    highlights: [
      'General medicine, maternal, and pediatric consultations',
      'On-the-spot blood glucose and hypertension screening',
      'Free prescribed primary medicines with Bangla dosage counseling',
    ],
    imageUrl: freeMedicalCampPhoto,
    relatedWorkId: 'free-medical-camps',
    actionLabel: 'Explore Health Camps',
    actionTab: 'camps',
  },
  {
    id: 'proj-winter-blanket-relief',
    title: 'Winter Blanket & Warm Clothes Relief',
    category: 'Humanitarian Relief',
    shortDescription:
      'Annual northern-Bengal cold-wave response delivering durable blankets and sorted warm garments directly to shelterless and elderly families.',
    fullOverview:
      'During harsh winter mornings in Bogura and surrounding northern districts, SZMC medical volunteers conduct campus collection drives and field handovers prioritizing elderly villagers, railway-station dwellers, and day-labor families.',
    location: 'Bogura Sadar & Northern Cold-Wave Pockets',
    cadence: 'Annual Winter Campaign (Dec–Jan)',
    highlights: [
      'Direct dignified handover by verified student volunteer teams',
      'Quality-sorted winter jackets, sweaters, and durable blankets',
      'Transparent student-led fund and supply ledger',
    ],
    imageUrl: winterBlanketReliefPhoto,
    relatedWorkId: 'blanket-distribution-underprivileged',
    actionLabel: 'See Community Updates',
    actionTab: 'community',
  },
  {
    id: 'proj-thalassemia-patient-aid',
    title: 'Thalassemia & Indigent Patient Support',
    category: 'Blood & Patient Welfare',
    shortDescription:
      'Scheduled recurring voluntary blood donor pairing and compassionate ward assistance for pediatric thalassemia and indigent patients.',
    fullOverview:
      'Children living with thalassemia require dependable, safe voluntary blood every few weeks. Sondhani SZMC pairs regular student donors with pediatric wards and assists low-income attendants navigating hospital care.',
    location: 'Pediatric & Medicine Wards, SZMC Hospital',
    cadence: 'Continuous Monthly Pairing',
    highlights: [
      'Pre-scheduled compatible donors for recurring transfusion dates',
      'Zero-cost safe voluntary units verified by hospital blood bank',
      'Volunteer accompaniment and counseling for rural patient families',
    ],
    imageUrl: thalassemiaCarePhoto,
    relatedWorkId: 'voluntary-blood-donation',
    actionLabel: 'Find Compatible Donors',
    actionTab: 'find_blood',
  },
  {
    id: 'proj-campus-blood-grouping',
    title: 'Campus Blood Grouping & Youth Orientation',
    category: 'Campus & Awareness',
    shortDescription:
      'Free ABO & Rh blood group testing booths and new MBBS batch orientation nurturing lifelong voluntary blood donors and youth leaders.',
    fullOverview:
      'Every academic intake and national health observance, Sondhani SZMC hosts rapid ABO/Rh blood grouping camps and orientation sessions that welcome newly admitted students into a lifelong culture of voluntary service.',
    location: 'SZMC Courtyard & Partner Colleges, Bogura',
    cadence: 'Annual Intake & National Health Days',
    highlights: [
      'Free on-the-spot ABO & Rh blood grouping with digital passport onboarding',
      'Freshers academic mentorship and humanitarian orientation',
      'Inter-unit collaboration across Bangladesh medical colleges',
    ],
    imageUrl: campDrivePhoto,
    relatedWorkId: 'blood-group-testing-campaigns',
    actionLabel: 'Read Unit Charter',
    actionTab: 'about',
  },
  {
    id: 'proj-posthumous-eye-pledge',
    title: 'Posthumous Eye Donation & Sight Advocacy',
    category: 'Sight & Cornea Awareness',
    shortDescription:
      'Campus counseling and family-consent pledges advancing Sondhani National Eye Donation Society’s mission against corneal blindness.',
    fullOverview:
      'Alongside voluntary blood donation, Sondhani SZMC educates students, patients, and families about ethical posthumous eye donation—guiding interested donors through official pledge forms and family-consent conversations.',
    location: 'SZMC Campus & Bogura Community Seminars',
    cadence: 'Year-Round Advocacy & Nov 2 Drives',
    highlights: [
      'Voluntary eye pledge registration and family orientation',
      'Awareness seminars during National Voluntary Blood & Eye Donation Day',
      'Coordination with Sondhani National Eye Donation Society (SNEDS)',
    ],
    imageUrl: volunteerCarePhoto,
    relatedWorkId: 'voluntary-blood-donation',
    actionLabel: 'Learn Our Mission',
    actionTab: 'about',
  },
  {
    id: 'proj-diabetes-hypertension-check',
    title: 'Free Diabetes & Hypertension Screening',
    category: 'Preventive Screening',
    shortDescription:
      'Walk-in capillary blood glucose, blood pressure, and BMI check booths helping early detection among rural elders and campus staff.',
    fullOverview:
      'Silent non-communicable conditions like diabetes and hypertension frequently go undiagnosed in rural northern districts. Our student volunteers operate routine walk-in check booths with Bangla lifestyle counseling and hospital referrals.',
    location: 'SZMC Outpatient Plaza & Bogura Unions',
    cadence: 'Monthly Community Screening Days',
    highlights: [
      'Free glucometer fasting & random blood sugar screening',
      'Standardized sphygmomanometer blood pressure checks',
      'Printed Bangla diet and medication adherence guidance',
    ],
    imageUrl: medicalCampusPhoto,
    relatedWorkId: 'free-medical-camps',
    actionLabel: 'View Upcoming Camps',
    actionTab: 'camps',
  },
];

export const EVENTS_AND_NEWS: EventNewsItem[] = [
  {
    id: 'evt-national-blood-day',
    category: 'Blood Drive',
    date: '2026-11-02',
    displayDate: '02 Nov 2026',
    titleBn: 'জাতীয় স্বেচ্ছায় রক্তদান ও মরণোত্তর চক্ষুদান দিবস ২০২৬ উদযাপন',
    titleEn: 'National Voluntary Blood Donation & Posthumous Eye Donation Day Observed at SZMC',
    summary:
      'র‍্যালি, বিনামূল্যে রক্তের গ্রুপ নির্ণয় এবং ৫০+ ব্যাগ স্বেচ্ছায় রক্ত সংগ্রহের মাধ্যমে শজিমেক ক্যাম্পাসে দিবসটি পালিত হয়েছে।',
    venue: 'SZMC Academic Courtyard & Auditorium, Bogura',
    imageUrl: campDrivePhoto,
    paragraphs: [
      'শহীদ জিয়াউর রহমান মেডিকেল কলেজ (শজিমেক) ইউনিট সন্ধানীর উদ্যোগে যথাযোগ্য মর্যাদায় জাতীয় স্বেচ্ছায় রক্তদান ও মরণোত্তর চক্ষুদান দিবস ২০২৬ পালিত হয়েছে। সকালে অধ্যক্ষ ও উপদেষ্টামণ্ডলীর উপস্থিতিতে বর্ণাঢ্য সচেতনতামূলক র‍্যালি ক্যাম্পাস প্রদক্ষিণ করে।',
      'Over 280 students and local visitors received free ABO & Rh blood grouping at the campus booth, while 54 verified voluntary donors contributed safe blood units to the SZMC Hospital Blood Bank.',
      'অনুষ্ঠানে নিয়মিত রক্তদাতাদের ডিজিটাল সম্মাননা সনদপত্র প্রদান করা হয় এবং প্রথম বর্ষের শিক্ষার্থীদের মাঝে নিরাপদ রক্ত সঞ্চালন বিষয়ক লিফলেট বিতরণ করা হয়।',
    ],
  },
  {
    id: 'evt-hepatitis-b-camp',
    category: 'Health Camp',
    date: '2026-10-18',
    displayDate: '18 Oct 2026',
    titleBn: 'শজিমেক ক্যাম্পাসে হেপাটাইটিস বি স্ক্রিনিং ও টিকাদান কর্মসূচি সম্পন্ন',
    titleEn: 'Campus-Wide Hepatitis B Screening & Vaccination Drive Reaches 420+ Participants',
    summary:
      'শিক্ষার্থী, ইন্টার্ন চিকিৎসক ও সাধারণ মানুষের জন্য স্বল্পমূল্যে নিরাপদ কোল্ড-চেইন হেপাটাইটিস বি টিকাদান ও স্ক্রিনিং পরিচালিত হয়।',
    venue: 'SZMC Central Corridor, Bogura',
    imageUrl: hepatitisVaccinationPhoto,
    paragraphs: [
      'সন্ধানী শজিমেক ইউনিটের প্রতিরোধমূলক স্বাস্থ্য কর্মসূচির অংশ হিসেবে তিন দিনব্যাপী হেপাটাইটিস বি (HBsAg) স্ক্রিনিং ও টিকাদান ক্যাম্প সফলভাবে সম্পন্ন হয়েছে।',
      'A dedicated volunteer clinical team screened 420 students and campus staff, administering cold-chain verified doses with scheduled follow-up reminders for 2nd and 3rd booster shots.',
      'সিনিয়র শিক্ষক ও উপদেষ্টা চিকিৎসকদের তত্ত্বাবধানে স্ক্রিনিং পরবর্তী পরামর্শ ও সচেতনতামূলক নির্দেশিকা প্রদান করা হয়।',
    ],
  },
  {
    id: 'evt-winter-blanket-bogura',
    category: 'Humanitarian Relief',
    date: '2026-12-08',
    displayDate: '08 Dec 2026',
    titleBn: 'বগুড়ার শীতার্ত ও অসহায় মানুষের মাঝে কম্বল ও শীতবস্ত্র বিতরণ',
    titleEn: 'Winter Blanket & Warm Clothing Distribution Across Rural Bogura Unions',
    summary:
      'তীব্র শৈত্যপ্রবাহে প্রান্তিক প্রবীণ ও ছিন্নমূল পরিবারের মাঝে ৩৫০টি কম্বল এবং শীতবস্ত্র পৌঁছে দিয়েছে সন্ধানী শজিমেক স্বেচ্ছাসেবক দল।',
    venue: 'Bogura Sadar & Gabtali Rural Outreach',
    imageUrl: winterBlanketReliefPhoto,
    paragraphs: [
      'উত্তরাঞ্চলের তীব্র শীত মোকাবেলায় সন্ধানী শজিমেক ইউনিটের মানবিক উদ্যোগে বগুড়া সদর ও আশেপাশের গ্রামাঞ্চলে ৩৫০টি নতুন কম্বল ও বাছাইকৃত শীতবস্ত্র বিতরণ করা হয়েছে।',
      'Student teams conducted door-to-door surveys beforehand so elderly citizens, day laborers, and shelterless families received warm winter protection directly and with dignity.',
      'এই মানবিক কর্মসূচিতে শজিমেক শিক্ষক, প্রাক্তন শিক্ষার্থী ও বর্তমান ব্যাচের সদস্যরা স্বতঃস্ফূর্তভাবে সহযোগিতা করেছেন।',
    ],
  },
  {
    id: 'evt-rural-medical-camp',
    category: 'Health Camp',
    date: '2026-09-26',
    displayDate: '26 Sep 2026',
    titleBn: 'প্রান্তিক অঞ্চলে বিনামূল্যে মেডিকেল ক্যাম্প, ডায়াবেটিস পরীক্ষা ও ওষুধ বিতরণ',
    titleEn: 'Free Rural Medical Camp, Diabetes Screening & Essential Medicine Distribution',
    summary:
      'বিশেষজ্ঞ চিকিৎসক ও মেডিকেল শিক্ষার্থীদের তত্ত্বাবধানে ৬০০+ রোগীকে বিনামূল্যে চিকিৎসা পরামর্শ ও প্রয়োজনীয় ওষুধ প্রদান করা হয়।',
    venue: 'Shibganj Community Primary School Ground, Bogura',
    imageUrl: freeMedicalCampPhoto,
    paragraphs: [
      'স্বাস্থ্যসেবা বঞ্চিত প্রান্তিক মানুষের দোরগোড়ায় চিকিৎসা পৌঁছে দিতে সন্ধানী শজিমেক ইউনিট দিনব্যাপী বিনামূল্যে মেডিকেল ক্যাম্প ও ডায়াবেটিস স্ক্রিনিং কর্মসূচির আয়োজন করে।',
      'More than 600 rural residents received free general medicine, maternal, and pediatric consultations along with capillary blood glucose checks, blood pressure measurements, and essential prescribed medicines.',
      'জটিল রোগীদের পরবর্তী চিকিৎসার জন্য শজিমেক হাসপাতালের সংশ্লিষ্ট বিভাগে রেফারেল কার্ড প্রদান করা হয়।',
    ],
  },
  {
    id: 'evt-new-batch-orientation',
    category: 'Campus',
    date: '2026-08-14',
    displayDate: '14 Aug 2026',
    titleBn: 'নবীন এমবিবিএস ব্যাচ বরণ ও স্বেচ্ছাসেবী নেতৃত্ব কর্মশালা',
    titleEn: 'New MBBS Batch Orientation & Student Volunteer Development Seminar',
    summary:
      'শজিমেকের নবীন শিক্ষার্থীদের একাডেমিক দিকনির্দেশনা, রক্তের গ্রুপ পরীক্ষা এবং মানবিক স্বেচ্ছাসেবী কার্যক্রমে স্বাগত জানানো হয়েছে।',
    venue: 'SZMC Main Lecture Gallery, Bogura',
    imageUrl: orientationSeminarPhoto,
    paragraphs: [
      'শহীদ জিয়াউর রহমান মেডিকেল কলেজের নবীন এমবিবিএস ব্যাচের শিক্ষার্থীদের বরণ করে নিতে সন্ধানী শজিমেক ইউনিট বিশেষ নবীনবরণ ও স্বেচ্ছাসেবী ওরিয়েন্টেশন সেমিনারের আয়োজন করে।',
      'Senior executives and faculty advisors introduced incoming medical students to voluntary blood coordination, emergency triage ethics, and campus community leadership.',
      'সেমিনার শেষে শতাধিক নবীন শিক্ষার্থী স্বেচ্ছায় রক্তদাতা নিবন্ধনে অংশগ্রহণ করে সন্ধানীর মানবিক পরিবারে যুক্ত হন।',
    ],
  },
  {
    id: 'evt-donor-honor-ceremony',
    category: 'Blood Drive',
    date: '2026-06-14',
    displayDate: '14 Jun 2026',
    titleBn: 'বিশ্ব রক্তদাতা দিবসে সর্বোচ্চ রক্তদাতাদের সম্মাননা ও কিউআর সনদ প্রদান',
    titleEn: 'World Blood Donor Day Recognition & Verified Certificate of Honour Ceremony',
    summary:
      'নিয়মিত ও জরুরি মুহূর্তে রক্তদানকারী শজিমেক শিক্ষার্থীদের অবদানকে সম্মান জানিয়ে বার্ষিক সম্মাননা অনুষ্ঠান অনুষ্ঠিত হয়েছে।',
    venue: 'SZMC Seminar Hall, Bogura',
    imageUrl: donorHonorPhoto,
    paragraphs: [
      'বিশ্ব রক্তদাতা দিবস উপলক্ষে সন্ধানী শজিমেক ইউনিট নিয়মিত স্বেচ্ছায় রক্তদাতাদের অবদানকে স্বীকৃতি জানাতে বার্ষিক সম্মাননা অনুষ্ঠানের আয়োজন করে।',
      'Milestone donors reaching 3, 5, and 10+ verified donations were awarded QR-verifiable Certificates of Honour in the presence of SZMC Transfusion Medicine faculty.',
      'অনুষ্ঠানে বক্তারা নিরাপদ ও অবাণিজ্যিক রক্তদানের সংস্কৃতি প্রতিটি শিক্ষাপ্রতিষ্ঠানে ছড়িয়ে দেওয়ার আহ্বান জানান।',
    ],
  },
  {
    id: 'evt-thalassemia-awareness',
    category: 'Humanitarian Relief',
    date: '2026-05-08',
    displayDate: '08 May 2026',
    titleBn: 'বিশ্ব থ্যালাসেমিয়া দিবস: নিরাপদ রক্ত ও প্রাক-বিবাহ স্ক্রিনিং সচেতনতা',
    titleEn: 'World Thalassemia Day Awareness & Scheduled Pediatric Donor Pairing',
    summary:
      'থ্যালাসেমিয়া আক্রান্ত শিশুদের নিয়মিত রক্ত নিশ্চিতকরণ এবং বাহক শনাক্তকরণ সচেতনতায় ক্যাম্পেইন পরিচালিত হয়েছে।',
    venue: 'SZMC Pediatric Ward & Campus Plaza',
    imageUrl: thalassemiaCarePhoto,
    paragraphs: [
      'বিশ্ব থ্যালাসেমিয়া দিবস উপলক্ষে সন্ধানী শজিমেক ইউনিট শিশু ওয়ার্ডে ভর্তি থ্যালাসেমিয়া রোগীদের পরিবারের সাথে মতবিনিময় এবং নিয়মিত রক্তদাতা তালিকা হালনাগাদ করেছে।',
      'Volunteers also distributed Bangla awareness leaflets highlighting pre-marital Hb-electrophoresis screening and safe voluntary blood transfusion practices.',
    ],
  },
  {
    id: 'evt-campus-volunteer-care',
    category: 'Campus',
    date: '2026-04-04',
    displayDate: '04 Apr 2026',
    titleBn: 'আন্তঃইউনিট সন্ধানী সমন্বয় সভা ও জরুরি ব্লাড রেসপন্স প্রশিক্ষণ',
    titleEn: 'Inter-Unit Sondhani Coordination Meet & 24/7 Emergency Triage Workshop',
    summary:
      'দেশের অন্যান্য মেডিকেল কলেজ সন্ধানী ইউনিটের সাথে রেফার্ড রোগীদের দ্রুত রক্ত সমন্বয় নিয়ে কর্মশালা অনুষ্ঠিত হয়েছে।',
    venue: 'SZMC Campus Conference Room, Bogura',
    imageUrl: volunteerCarePhoto,
    paragraphs: [
      'বগুড়া থেকে ঢাকা বা রাজশাহীতে রেফার্ড রোগীদের জন্য দ্রুত রক্তের ব্যবস্থা নিশ্চিত করতে উত্তরবঙ্গের বিভিন্ন মেডিকেল কলেজ সন্ধানী ইউনিটের প্রতিনিধিদের নিয়ে সমন্বয় সভা অনুষ্ঠিত হয়।',
      'Participants standardized cross-district emergency communication protocols and reviewed donor privacy safeguards for digital blood request boards.',
    ],
  },
];

export const DONATION_CAMPAIGNS: DonationCampaignItem[] = [
  {
    id: 'camp-free-medicine-fund',
    title: 'Free Medicine & Medical Camp Fund',
    subtitle: 'Primary Healthcare for Rural Families',
    impactNote: 'Supports essential medicines, glucometer strips & camp logistics',
    description:
      'Help Sondhani SZMC student doctors reach rural Bogura communities with free consultations, blood glucose testing, and prescribed primary medicines for low-income patients.',
    whatSupportCovers: [
      'Essential prescribed antibiotics, ORS, vitamins, and maternal supplements',
      'Blood pressure, anemia, and diabetes screening consumables',
      'Rural camp canopy, triage desk, and patient referral coordination',
    ],
    inKindAccepted: 'Sealed essential medicines, glucometer test strips, and basic clinical consumables.',
    imageUrl: freeMedicalCampPhoto,
    accentTone: 'crimson',
  },
  {
    id: 'camp-winter-blanket-drive',
    title: 'Winter Blanket & Warm Clothes Drive',
    subtitle: 'Northern Bengal Cold-Wave Relief',
    impactNote: 'Direct winter protection for elderly & shelterless citizens',
    description:
      'Stand beside vulnerable families in Bogura during northern cold waves by contributing toward durable blankets or donating clean winter garments through our campus office.',
    whatSupportCovers: [
      'Heavy-weave winter blankets for elderly and shelterless recipients',
      'Warm sweaters, shawls, and children’s winter clothing kits',
      'Field transport for rural and night-time distribution teams',
    ],
    inKindAccepted: 'New blankets and clean, quality-checked sweaters, jackets, and shawls.',
    imageUrl: winterBlanketReliefPhoto,
    accentTone: 'emerald',
  },
  {
    id: 'camp-hepb-thalassemia-care',
    title: 'Hepatitis B Vaccine & Thalassemia Care',
    subtitle: 'Preventive Immunization & Pediatric Support',
    impactNote: 'Subsidizes screening kits & supports indigent thalassemia families',
    description:
      'Enable subsidized HBsAg screening, cold-chain Hepatitis B vaccination for underprivileged youth, and blood-bag & cross-match fee assistance for indigent thalassemia patients.',
    whatSupportCovers: [
      'Rapid HBsAg screening kits and cold-chain vaccine dose subsidies',
      'Blood transfusion bag and hospital cross-matching fee assistance for indigent patients',
      'Safe blood transfusion and Hepatitis B Bangla awareness materials',
    ],
    inKindAccepted: 'Sponsored screening kits, approved vaccine vouchers, and transfusion bags.',
    imageUrl: thalassemiaCarePhoto,
    accentTone: 'crimson',
  },
  {
    id: 'camp-emergency-blood-bag-aid',
    title: 'Emergency Blood Bag & Cross-Match Aid',
    subtitle: 'Support for Indigent Hospital Patients',
    impactNote: 'Covers sterile blood bags & screening consumables for destitute patients',
    description:
      'While voluntary blood from Sondhani SZMC donors is always 100% free, destitute families admitted to emergency wards often struggle with blood-bag and hospital cross-matching fees. This fund bridges those clinical consumables directly.',
    whatSupportCovers: [
      'Sterile single & double blood collection bags for destitute ward patients',
      'Mandatory transfusion-transmitted infection screening kit assistance',
      'Direct hospital-desk verification with zero cash intermediaries',
    ],
    inKindAccepted: 'Hospital-approved sterile blood collection bags and screening consumables.',
    imageUrl: emergencyBloodLabPhoto,
    accentTone: 'emerald',
  },
];

export { medicalCampusPhoto };
