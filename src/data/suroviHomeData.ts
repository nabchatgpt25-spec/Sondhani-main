import hepatitisVaccinationPhoto from '../assets/images/project_hepatitis_vaccination_1797408320194.jpg';
import freeMedicalCampPhoto from '../assets/images/project_free_medical_camp_1797408319723.jpg';
import winterBlanketReliefPhoto from '../assets/images/project_winter_blanket_relief_1797408319623.jpg';
import bloodGroupingDrivePhoto from '../assets/images/project_blood_grouping_drive_1797408320940.jpg';
import voluntaryDonorDayPhoto from '../assets/images/event_voluntary_donor_day_1797408321044.jpg';
import thalassemiaCarePhoto from '../assets/images/campaign_thalassemia_care_1797408321868.jpg';
import campDrivePhoto from '../assets/images/community_camp_drive_1797318850995.jpg';
import volunteerCarePhoto from '../assets/images/community_volunteer_care_1797318850019.jpg';
import medicalCampusPhoto from '../assets/images/community_medical_campus_1797318850965.jpg';
import donorHonorPhoto from '../assets/images/community_donor_honor_1797318853467.jpg';

export interface OnGoingProjectItem {
  id: string;
  title: string;
  category: string;
  shortDesc: string;
  fullSummary: string;
  location: string;
  schedule: string;
  highlights: string[];
  photoUrl: string;
  relatedWorkId: string;
  primaryActionLabel: string;
  targetTab: string;
}

export type EventNewsCategory = 'all' | 'blood_drives' | 'health_camps' | 'relief' | 'campus';

export interface EventNewsItem {
  id: string;
  category: Exclude<EventNewsCategory, 'all'>;
  categoryLabelEn: string;
  categoryLabelBn: string;
  dateEn: string;
  dateBn: string;
  titleBn: string;
  titleEn: string;
  venue: string;
  summary: string;
  body: string[];
  photoUrl: string;
  featuredOnHome: boolean;
}

export interface DonationCampaignItem {
  id: string;
  title: string;
  category: string;
  shortDesc: string;
  fullDescription: string;
  beneficiaries: string;
  supportWays: string[];
  coordinationDesk: string;
  photoUrl: string;
}

export const ONGOING_PROJECTS: OnGoingProjectItem[] = [
  {
    id: 'proj-emergency-blood-bank',
    title: '24/7 Emergency Blood Bank & Dispatch',
    category: 'Voluntary Blood Program',
    shortDesc:
      'Round-the-clock voluntary blood donor mobilization for ICU, maternity, surgical, and emergency wards at SZMC Hospital.',
    fullSummary:
      'Sondhani SZMC Unit operates a continuous student-led emergency blood desk serving Shaheed Ziaur Rahman Medical College Hospital and neighboring clinics in Bogura. Every request is verified, matched against eligible campus donors, and followed through cross-matching with zero commercial involvement.',
    location: 'SZMC Hospital & Bogura District',
    schedule: 'Active 24/7 Year-Round',
    highlights: [
      'Direct verified donor matching across all 8 ABO & Rh groups',
      '90-day clinical deferral tracking to safeguard student donor health',
      'Coordinated hospital ward follow-up for critical and rare negative units',
    ],
    photoUrl: campDrivePhoto,
    relatedWorkId: 'emergency-blood-supply-support',
    primaryActionLabel: 'Find Available Donors',
    targetTab: 'find_blood',
  },
  {
    id: 'proj-hepatitis-b-drive',
    title: 'Hepatitis B Screening & Vaccination Drive',
    category: 'Preventive Healthcare',
    shortDesc:
      'Accessible HBsAg rapid screening and cold-chain verified 3-dose Hepatitis B immunization for students and residents.',
    fullSummary:
      'Preventing Hepatitis B transmission is a cornerstone of safe blood and public health. Our medical student volunteers conduct regular confidential HBsAg screening booths followed by scheduled 3-dose vaccination cycles with dose-reminder tracking.',
    location: 'SZMC Campus & Bogura Community Hubs',
    schedule: 'Multi-Dose Annual & Seasonal Cycles',
    highlights: [
      'Confidential rapid HBsAg screening before vaccination',
      'Cold-chain verified 3-dose immunization schedule tracking',
      'Clinical referral guidance for reactive screening results',
    ],
    photoUrl: hepatitisVaccinationPhoto,
    relatedWorkId: 'hepatitis-b-vaccination-campaign',
    primaryActionLabel: 'View Upcoming Camps',
    targetTab: 'camps',
  },
  {
    id: 'proj-free-medical-camps',
    title: 'Free Medical Camps & Essential Medicine',
    category: 'Community Health Relief',
    shortDesc:
      'Physician-led rural health camps offering free consultations, diabetes checks, and prescribed essential medicines.',
    fullSummary:
      'Working alongside SZMC faculty and volunteer physicians, our student teams establish full-day medical outreach camps in underserved unions of Bogura—providing general, maternal, and chronic-care consultations paired with free primary medicines.',
    location: 'Rural Unions Across Bogura & North Bengal',
    schedule: 'Seasonal & Disaster-Response Outreach',
    highlights: [
      'Free physician consultations, BP checks, and blood glucose screening',
      'Essential prescribed medicines dispensed with clear Bangla instructions',
      'Structured hospital referral for patients requiring specialist care',
    ],
    photoUrl: freeMedicalCampPhoto,
    relatedWorkId: 'free-medical-camps',
    primaryActionLabel: 'Explore Health Camps',
    targetTab: 'camps',
  },
  {
    id: 'proj-winter-blanket-relief',
    title: 'Winter Blanket & Warm Clothes Relief',
    category: 'Humanitarian Relief',
    shortDesc:
      'Annual winter blanket and warm clothing distribution reaching shelterless citizens and cold-hit rural families.',
    fullSummary:
      'Northern Bangladesh faces severe winter cold waves each December and January. Sondhani SZMC volunteers mobilize warm woolen blankets, jackets, and children’s winter garments and deliver them directly to elderly villagers, day laborers, and shelterless families.',
    location: 'Bogura Sadar, Char Areas & Northern Pockets',
    schedule: 'Annual Winter Cold-Wave Drive (Dec–Jan)',
    highlights: [
      'Field verification prioritizing elderly, destitute, and night-exposed families',
      'Direct dignified handover by SZMC medical student volunteer teams',
      'Transparent relief accounting led by unit office bearers',
    ],
    photoUrl: winterBlanketReliefPhoto,
    relatedWorkId: 'blanket-distribution-underprivileged',
    primaryActionLabel: 'See Community Updates',
    targetTab: 'community',
  },
  {
    id: 'proj-thalassemia-patient-aid',
    title: 'Thalassemia & Indigent Patient Support',
    category: 'Sustained Blood & Patient Care',
    shortDesc:
      'Scheduled safe blood support, cross-matching guidance, and compassionate ward assistance for regular transfusion patients.',
    fullSummary:
      'Children and adults living with thalassemia and chronic anemia depend on regular, safe voluntary blood every few weeks. Our unit maintains dedicated recurring donor coordination and stands beside low-income hospital families navigating transfusion care.',
    location: 'SZMC Hospital Pediatric & Medicine Wards',
    schedule: 'Ongoing Monthly Transfusion Cycles',
    highlights: [
      'Recurring voluntary donor coordination for regular transfusion patients',
      'Safe blood transfusion counseling to eliminate reliance on paid donors',
      'Ward-level humanitarian guidance for low-income attendant families',
    ],
    photoUrl: thalassemiaCarePhoto,
    relatedWorkId: 'safe-blood-transfusion-awareness',
    primaryActionLabel: 'View Blood Requests',
    targetTab: 'blood_requests',
  },
  {
    id: 'proj-blood-grouping-orientation',
    title: 'Campus Blood Grouping & Youth Orientation',
    category: 'Youth & Donor Recruitment',
    shortDesc:
      'Free on-campus ABO & Rh blood grouping booths and voluntary donor onboarding for incoming MBBS and college students.',
    fullSummary:
      'Building a resilient future donor network starts with awareness. During every new MBBS batch orientation and college outreach event, trained Sondhani volunteers provide free blood group testing, donor cards, and voluntary service mentorship.',
    location: 'SZMC Academic Building & Local Colleges',
    schedule: 'Annual Batch Intake & National Observances',
    highlights: [
      'Accurate rapid ABO & Rh blood grouping free of cost',
      'Immediate digital donor passport onboarding for eligible youth',
      'Volunteer leadership orientation for incoming first-year MBBS students',
    ],
    photoUrl: bloodGroupingDrivePhoto,
    relatedWorkId: 'blood-group-testing-campaigns',
    primaryActionLabel: 'Explore All 20 Works',
    targetTab: 'our_works',
  },
];

export const EVENTS_AND_NEWS: EventNewsItem[] = [
  {
    id: 'news-national-blood-day',
    category: 'blood_drives',
    categoryLabelEn: 'Blood Drive',
    categoryLabelBn: 'স্বেচ্ছায় রক্তদান',
    dateEn: '02 Nov 2026',
    dateBn: '০২ নভেম্বর ২০২৬',
    titleBn: 'জাতীয় স্বেচ্ছায় রক্তদান ও মরণোত্তর চক্ষুদান দিবস উদযাপন',
    titleEn: 'National Voluntary Blood Donation & Eye Donation Day Seminar',
    venue: 'SZMC Main Lecture Gallery, Bogura',
    summary:
      'Faculty patrons, physicians, and medical students gathered at SZMC to honor regular voluntary blood donors and host a full-day blood grouping and donation drive.',
    body: [
      'সন্ধানী শহীদ জিয়াউর রহমান মেডিকেল কলেজ (শজিমেক) ইউনিটের উদ্যোগে যথাযোগ্য মর্যাদায় জাতীয় স্বেচ্ছায় রক্তদান ও মরণোত্তর চক্ষুদান দিবস পালিত হয়েছে। দিনব্যাপী কর্মসূচিতে বর্ণাঢ্য র‍্যালি, আলোচনা সভা, বিনামূল্যে রক্তের গ্রুপ নির্ণয় এবং স্বেচ্ছায় রক্তদান ক্যাম্পেইন অনুষ্ঠিত হয়।',
      'Senior professors from the Department of Medicine and Transfusion Medicine addressed incoming medical batches on safe blood cross-matching, dispelling myths around donor weakness, and recognizing top verified campus donors with Certificates of Honour.',
    ],
    photoUrl: voluntaryDonorDayPhoto,
    featuredOnHome: true,
  },
  {
    id: 'news-hepatitis-b-campus',
    category: 'health_camps',
    categoryLabelEn: 'Health Camp',
    categoryLabelBn: 'স্বাস্থ্য ক্যাম্প',
    dateEn: '18 Oct 2026',
    dateBn: '১৮ অক্টোবর ২০২৬',
    titleBn: 'শজিমেক ক্যাম্পাসে হেপাটাইটিস-বি স্ক্রিনিং ও ভ্যাকসিনেশন ক্যাম্পেইন',
    titleEn: 'Campus Hepatitis B Screening & 3-Dose Vaccination Drive',
    venue: 'SZMC Academic Courtyard, Bogura',
    summary:
      'Over 340 students and hospital staff completed rapid HBsAg screening and enrolled in Sondhani SZMC’s cold-chain verified 3-dose immunization cycle.',
    body: [
      'চিকিৎসা শিক্ষার্থী ও সাধারণ মানুষের মধ্যে হেপাটাইটিস-বি প্রতিরোধে সচেতনতা বৃদ্ধি এবং সাশ্রয়ী মূল্যে নিরাপদ টিকাদান নিশ্চিত করতে সন্ধানী শজিমেক ইউনিট ৩ দিনব্যাপী স্ক্রিনিং ও ভ্যাকসিনেশন ক্যাম্পেইন পরিচালনা করে।',
      'Participants received confidential rapid screening prior to their first vaccine dose, along with personalized booster cards and SMS reminders for their 1-month and 6-month follow-up doses.',
    ],
    photoUrl: hepatitisVaccinationPhoto,
    featuredOnHome: true,
  },
  {
    id: 'news-winter-blanket-bogura',
    category: 'relief',
    categoryLabelEn: 'Winter Relief',
    categoryLabelBn: 'শীতবস্ত্র বিতরণ',
    dateEn: '12 Jan 2026',
    dateBn: '১২ জানুয়ারি ২০২৬',
    titleBn: 'বগুড়ায় শীতার্ত ও অসহায় মানুষের মাঝে কম্বল ও শীতবস্ত্র বিতরণ',
    titleEn: 'Winter Blanket & Warm Clothes Distribution Across Rural Bogura',
    venue: 'Bogura Sadar & Sariakandi Char Areas',
    summary:
      'Student volunteers braved early morning fog across rural Bogura and station areas to distribute warm woolen blankets and children’s jackets to 450+ families.',
    body: [
      'উত্তরাঞ্চলের তীব্র শৈত্যপ্রবাহে অসহায়, ছিন্নমূল ও প্রবীণ মানুষদের পাশে দাঁড়াতে সন্ধানী শজিমেক ইউনিটের স্বেচ্ছাসেবীরা বগুড়া সদর ও চরাঞ্চলের চার শতাধিক পরিবারের হাতে নতুন কম্বল ও গরম পোশাক পৌঁছে দেন।',
      'Supported by SZMC students, faculty advisors, and alumni patrons, the field team surveyed vulnerable households in advance to guarantee transparent, dignified distribution.',
    ],
    photoUrl: winterBlanketReliefPhoto,
    featuredOnHome: true,
  },
  {
    id: 'news-free-rural-medical-camp',
    category: 'health_camps',
    categoryLabelEn: 'Medical Camp',
    categoryLabelBn: 'ফ্রি মেডিকেল ক্যাম্প',
    dateEn: '24 Sep 2026',
    dateBn: '২৪ সেপ্টেম্বর ২০২৬',
    titleBn: 'সুবিধাবঞ্চিতদের জন্য বিনামূল্যে মেডিকেল ক্যাম্প, ডায়াবেটিস পরীক্ষা ও ওষুধ বিতরণ',
    titleEn: 'Free Community Medical Camp, Diabetes Check & Medicine Distribution',
    venue: 'Gabtali Union Parishad Ground, Bogura',
    summary:
      'Volunteer doctors and senior MBBS students provided free consultations, blood pressure and capillary glucose screening, and essential medicines to 600+ rural residents.',
    body: [
      'গ্রামীণ সুবিধাবঞ্চিত জনগোষ্ঠীর দোরগোড়ায় প্রাথমিক চিকিৎসাসেবা পৌঁছে দিতে সন্ধানী শজিমেক ইউনিট দিনব্যাপী বিনামূল্যে মেডিকেল ক্যাম্পের আয়োজন করে। ক্যাম্পে সাধারণ রোগী, প্রসূতি মা ও প্রবীণদের চিকিৎসাপত্রের পাশাপাশি প্রয়োজনীয় ওষুধ বিনামূল্যে সরবরাহ করা হয়।',
      'Dedicated screening desks also checked capillary blood glucose and blood pressure, referring newly detected diabetic and hypertensive patients to SZMC Hospital outpatient clinics for continued care.',
    ],
    photoUrl: freeMedicalCampPhoto,
    featuredOnHome: true,
  },
  {
    id: 'news-free-blood-grouping',
    category: 'blood_drives',
    categoryLabelEn: 'Blood Grouping',
    categoryLabelBn: 'রক্তের গ্রুপ নির্ণয়',
    dateEn: '05 Sep 2026',
    dateBn: '০৫ সেপ্টেম্বর ২০২৬',
    titleBn: 'কলেজ শিক্ষার্থীদের মাঝে বিনামূল্যে রক্তের গ্রুপ নির্ণয় ও ডোনার নিবন্ধন',
    titleEn: 'Free Blood Group Testing & Youth Voluntary Donor Enrollment',
    venue: 'Azizul Haque College & SZMC Campus',
    summary:
      'Over 500 college youths discovered their ABO and Rh blood groups free of cost, with 180+ eligible students signing up as first-time voluntary blood donors.',
    body: [
      'তরুণ সমাজকে স্বেচ্ছায় রক্তদানে উদ্বুদ্ধ করতে এবং প্রত্যেকের নিজ নিজ রক্তের গ্রুপ জানার সুযোগ তৈরি করতে সন্ধানী শজিমেক ইউনিট বিনামূল্যে ব্লাড গ্রুপিং বুথ পরিচালনা করে।',
      'Volunteers guided every participant on blood compatibility, safe donation intervals, and how to register on the digital SZMC donor network for verified emergency calls.',
    ],
    photoUrl: bloodGroupingDrivePhoto,
    featuredOnHome: true,
  },
  {
    id: 'news-freshers-orientation',
    category: 'campus',
    categoryLabelEn: 'Campus Life',
    categoryLabelBn: 'নবীন বরণ ও ওরিয়েন্টেশন',
    dateEn: '14 Aug 2026',
    dateBn: '১৪ আগস্ট ২০২৬',
    titleBn: 'নবীন এমবিবিএস ব্যাচের শিক্ষার্থীদের বরণ ও স্বেচ্ছাসেবী ওরিয়েন্টেশন',
    titleEn: 'New MBBS Student Orientation & Humanitarian Volunteer Welcome',
    venue: 'SZMC Auditorium, Bogura',
    summary:
      'First-year SZMC medical students were welcomed with academic guidance, complimentary blood grouping, and an introduction to Sondhani’s voluntary ethos.',
    body: [
      'শহীদ জিয়াউর রহমান মেডিকেল কলেজের নবাগত এমবিবিএস ব্যাচের শিক্ষার্থীদের উষ্ণ অভ্যর্থনা ও দিকনির্দেশনা দিতে সন্ধানী শজিমেক ইউনিট নবীন বরণ ও ওরিয়েন্টেশন অনুষ্ঠানের আয়োজন করে।',
      'Executive Committee members shared study guidance, hospital etiquette, and practical ways new students can join emergency blood coordination and community health outreach.',
    ],
    photoUrl: medicalCampusPhoto,
    featuredOnHome: true,
  },
  {
    id: 'news-donor-honor-ceremony',
    category: 'blood_drives',
    categoryLabelEn: 'Donor Honour',
    categoryLabelBn: 'রক্তদাতা সম্মাননা',
    dateEn: '14 Jun 2026',
    dateBn: '১৪ জুন ২০২৬',
    titleBn: 'বিশ্ব রক্তদাতা দিবসে নিয়মিত রক্তদাতাদের সম্মাননা ও সনদপত্র প্রদান',
    titleEn: 'World Blood Donor Day Recognition & QR Certificate Ceremony',
    venue: 'SZMC Conference Hall, Bogura',
    summary:
      'Regular student and alumni donors who crossed 5, 10, and 15 verified donations were honored with official QR-verifiable Sondhani SZMC Certificates of Honour.',
    body: [
      'বিশ্ব রক্তদাতা দিবস উপলক্ষে নিয়মিত স্বেচ্ছায় রক্তদাতাদের অবদানকে স্বীকৃতি জানাতে সন্ধানী শজিমেক ইউনিট বিশেষ সম্মাননা অনুষ্ঠানের আয়োজন করে।',
      'Speakers highlighted how verified digital records and transparent coordination have reduced emergency waiting times across SZMC surgical and maternity wards.',
    ],
    photoUrl: donorHonorPhoto,
    featuredOnHome: false,
  },
  {
    id: 'news-volunteer-care-training',
    category: 'campus',
    categoryLabelEn: 'Volunteer Training',
    categoryLabelBn: 'স্বেচ্ছাসেবক প্রশিক্ষণ',
    dateEn: '22 May 2026',
    dateBn: '২২ মে ২০২৬',
    titleBn: 'স্বেচ্ছাসেবক দক্ষতা উন্নয়ন ও জরুরি ব্লাড ট্রায়াজ কর্মশালা',
    titleEn: 'Student Volunteer Development & Emergency Triage Workshop',
    venue: 'Sondhani SZMC Unit Room',
    summary:
      'Junior volunteers trained in compassionate attendant communication, hemoglobin screening referral, and rapid inter-unit blood coordination.',
    body: [
      'জরুরি রোগীর স্বজনদের সাথে সংবেদনশীল যোগাযোগ এবং দ্রুততম সময়ে নিরাপদ রক্তের ব্যবস্থা নিশ্চিত করতে নবীন স্বেচ্ছাসেবকদের জন্য হাতে-কলমে কর্মশালা অনুষ্ঠিত হয়।',
      'Senior coordinators walked participants through real ward triage scenarios, privacy safeguards, and collaboration with sister Sondhani units across Bangladesh.',
    ],
    photoUrl: volunteerCarePhoto,
    featuredOnHome: false,
  },
  {
    id: 'news-thalassemia-awareness',
    category: 'health_camps',
    categoryLabelEn: 'Public Health',
    categoryLabelBn: 'জনস্বাস্থ্য সচেতনতা',
    dateEn: '08 May 2026',
    dateBn: '০৮ মে ২০২৬',
    titleBn: 'বিশ্ব থ্যালাসেমিয়া দিবস: নিরাপদ রক্ত সঞ্চালন ও প্রাক-বিবাহ স্ক্রিনিং সচেতনতা',
    titleEn: 'World Thalassemia Day: Safe Transfusion & Carrier Screening Drive',
    venue: 'SZMC Hospital Outpatient Corridor',
    summary:
      'Awareness desk and Bangla educational leaflet campaign encouraging carrier screening and regular voluntary blood pledges for thalassemia children.',
    body: [
      'বিশ্ব থ্যালাসেমিয়া দিবসে রোগী ও সাধারণ মানুষের মধ্যে বাহক পরীক্ষা এবং নিরাপদ স্বেচ্ছায় রক্তদানের গুরুত্ব তুলে ধরতে সন্ধানী শজিমেক ইউনিট বিশেষ সচেতনতামূলক প্রচারণা চালায়।',
      'Dozens of hospital visitors and medical students pledged recurring blood donations dedicated to pediatric thalassemia patients admitted at SZMC Hospital.',
    ],
    photoUrl: thalassemiaCarePhoto,
    featuredOnHome: false,
  },
];

export const DONATION_CAMPAIGNS: DonationCampaignItem[] = [
  {
    id: 'camp-free-medicine',
    title: 'Free Medicine & Medical Camp Fund',
    category: 'Community Health Support',
    shortDesc:
      'Help supply essential prescribed medicines, ORS, and diagnostic strips for rural free medical camps across Bogura.',
    fullDescription:
      'Every rural medical camp conducted by Sondhani SZMC serves hundreds of low-income patients who cannot afford basic prescribed medicines. Contributions and in-kind pharmaceutical supplies go strictly toward patient prescriptions dispensed under physician supervision.',
    beneficiaries: 'Underserved rural families, elderly & maternal patients in Bogura',
    supportWays: [
      'Sponsor essential medicine kits (antibiotics, analgesics, vitamins, ORS)',
      'Contribute blood glucose test strips and basic diagnostic consumables',
      'Coordinate in-kind medical supply handovers directly with our SZMC Unit Office',
    ],
    coordinationDesk: 'Health Camp & Medicine Coordination Desk · Sondhani SZMC Unit',
    photoUrl: freeMedicalCampPhoto,
  },
  {
    id: 'camp-winter-blanket',
    title: 'Winter Blanket & Warm Clothes Drive',
    category: 'Seasonal Humanitarian Relief',
    shortDesc:
      'Stand beside shelterless citizens and cold-affected rural households during North Bengal’s harsh winter months.',
    fullDescription:
      'Bogura and northern char areas experience biting winter temperatures every year. Through our annual blanket and winter clothing drive, alumni, faculty, and well-wishers help our medical student volunteers deliver warm blankets directly to families in urgent need.',
    beneficiaries: 'Shelterless citizens, elderly villagers & low-income children',
    supportWays: [
      'Sponsor warm woolen blankets for rural and railway-station distribution',
      'Donate clean, wearable winter jackets, sweaters, and shawls at the campus desk',
      'Volunteer with our field sorting and distribution teams during December–January',
    ],
    coordinationDesk: 'Humanitarian & Winter Relief Desk · Sondhani SZMC Unit',
    photoUrl: winterBlanketReliefPhoto,
  },
  {
    id: 'camp-hepatitis-thalassemia',
    title: 'Hepatitis B Vaccine & Thalassemia Care',
    category: 'Preventive & Patient Care',
    shortDesc:
      'Support subsidized Hepatitis B screening kits, vaccine doses, and transfusion logistics for indigent thalassemia patients.',
    fullDescription:
      'Many indigent families struggle to afford HBsAg screening, full 3-dose Hepatitis B immunization, or blood-bag cross-matching consumables for regular thalassemia care. Your humanitarian support bridges these clinical costs while blood itself remains 100% voluntary and free.',
    beneficiaries: 'Indigent thalassemia patients, students & high-risk community members',
    supportWays: [
      'Sponsor HBsAg screening cassettes and cold-chain Hepatitis B vaccine doses',
      'Support hospital blood-bag and screening logistics for indigent thalassemia families',
      'Contact the SZMC Unit Office to pledge recurring monthly humanitarian assistance',
    ],
    coordinationDesk: 'Preventive Health & Patient Welfare Desk · Sondhani SZMC Unit',
    photoUrl: thalassemiaCarePhoto,
  },
];
