export type WorkPillarId =
  | 'blood_emergency'
  | 'health_screening'
  | 'humanitarian_relief'
  | 'campus_awareness';

export interface WorkPillar {
  id: WorkPillarId;
  code: string;
  label: string;
  shortLabel: string;
  tagline: string;
}

export interface SondhaniWorkItem {
  id: string;
  number: string;
  title: string;
  pillarId: WorkPillarId;
  shortDesc: string;
  scope: string;
  audience: string;
  cadence: string;
  highlights: string[];
  actionLabel: string;
  actionType: 'navigate' | 'emergency';
  actionTarget?: string;
}

export const WORK_PILLARS: WorkPillar[] = [
  {
    id: 'blood_emergency',
    code: '01',
    label: 'Blood & Emergency Care',
    shortLabel: 'Blood & Emergency',
    tagline: '24/7 voluntary donor mobilization, emergency supply, blood grouping, and safe transfusion.',
  },
  {
    id: 'health_screening',
    code: '02',
    label: 'Hepatitis B & Health Screening',
    shortLabel: 'Hepatitis B & Screening',
    tagline: 'Preventive Hepatitis B screening and vaccination, free medical camps, diabetes checks, and medicines.',
  },
  {
    id: 'humanitarian_relief',
    code: '03',
    label: 'Humanitarian & Winter Relief',
    shortLabel: 'Humanitarian Relief',
    tagline: 'Seasonal winter clothing, blanket drives, and direct community assistance for underprivileged families.',
  },
  {
    id: 'campus_awareness',
    code: '04',
    label: 'Campus, Youth & Awareness',
    shortLabel: 'Campus & Awareness',
    tagline: 'Public health education, medical student volunteer leadership, orientation, and inter-unit collaboration.',
  },
];

export const SONDHANI_WORKS: SondhaniWorkItem[] = [
  {
    id: 'voluntary-blood-donation',
    number: '01',
    title: 'Voluntary Blood Donation',
    pillarId: 'blood_emergency',
    shortDesc: 'Non-remunerated, safe voluntary blood donations led by SZMC medical students and campus donors.',
    scope:
      'At the heart of Sondhani SZMC Unit is regular, unpaid voluntary blood donation for admitted patients across Shaheed Ziaur Rahman Medical College Hospital and Bogura.',
    audience: 'Hospital patients & thalassemia recipients',
    cadence: 'Year-round daily operations',
    highlights: [
      '100% voluntary, unpaid donor commitment',
      'Verified donor eligibility and cooldown tracking',
      'Direct coordination with SZMC Blood Transfusion Department',
    ],
    actionLabel: 'Browse Verified Donors',
    actionType: 'navigate',
    actionTarget: 'find_blood',
  },
  {
    id: 'blood-donor-recruitment-coordination',
    number: '02',
    title: 'Blood Donor Recruitment & Coordination',
    pillarId: 'blood_emergency',
    shortDesc: 'Onboarding new batch donors and maintaining a verified, batch-indexed donor directory.',
    scope:
      'Volunteers systematically recruit eligible MBBS students, interns, and alumni, organizing blood groups and availability windows so every urgent match is fast and dependable.',
    audience: 'SZMC MBBS batches & alumni',
    cadence: 'Continuous batch onboarding',
    highlights: [
      'Structured donor database by blood group and batch',
      'Smart 90-day donation eligibility tracking',
      'Rapid donor-to-ward matching workflow',
    ],
    actionLabel: 'Open Donor Directory',
    actionType: 'navigate',
    actionTarget: 'find_blood',
  },
  {
    id: 'emergency-blood-supply-support',
    number: '03',
    title: 'Emergency Blood Supply Support',
    pillarId: 'blood_emergency',
    shortDesc: 'Rapid-response blood mobilization for critical ICU, surgical, maternity, and trauma cases.',
    scope:
      'Our 24/7 emergency response desk triages urgent ward requests, broadcasts alerts to compatible available donors, and stays with families until safe units are arranged.',
    audience: 'Critical ward, ICU & trauma patients',
    cadence: '24/7 emergency desk',
    highlights: [
      'Real-time emergency blood request board',
      'Priority triage for rare and critical blood groups',
      'Direct volunteer follow-up through cross-matching',
    ],
    actionLabel: 'Post Emergency Request',
    actionType: 'emergency',
  },
  {
    id: 'blood-group-testing-campaigns',
    number: '04',
    title: 'Blood Group Testing Campaigns',
    pillarId: 'blood_emergency',
    shortDesc: 'Free on-campus and community blood grouping booths helping citizens know their exact blood type.',
    scope:
      'Trained medical student volunteers conduct accurate ABO and Rh blood grouping drives at colleges, community hubs, and national observances to expand future voluntary donor pools.',
    audience: 'Students, youth & general public',
    cadence: 'Regular campus & outreach drives',
    highlights: [
      'Free rapid ABO & Rh typing on the spot',
      'Instant blood group card and voluntary donor enrollment',
      'High-turnout drives during national & campus events',
    ],
    actionLabel: 'View Donation Camps',
    actionType: 'navigate',
    actionTarget: 'camps',
  },
  {
    id: 'safe-blood-transfusion-awareness',
    number: '05',
    title: 'Safe Blood Transfusion Awareness',
    pillarId: 'blood_emergency',
    shortDesc: 'Educating patients and donors on mandatory screening, proper cross-matching, and transfusion safety.',
    scope:
      'Through clinical counseling, leaflets, and campus seminars, Sondhani SZMC advocates zero reliance on professional paid blood sellers and strict screening against transfusion-transmitted infections.',
    audience: 'Patients, families & healthcare seekers',
    cadence: 'Ongoing clinical & public education',
    highlights: [
      'Promotes screened voluntary blood over unsafe sources',
      'Clear guidance on pre-transfusion cross-matching',
      'Dispels myths about donor weakness after donation',
    ],
    actionLabel: 'Explore Live Requests',
    actionType: 'navigate',
    actionTarget: 'blood_requests',
  },
  {
    id: 'hepatitis-b-screening-campaign',
    number: '06',
    title: 'Hepatitis B Screening Campaign',
    pillarId: 'health_screening',
    shortDesc: 'Accessible HBsAg screening drives for early detection and prevention of Hepatitis B transmission.',
    scope:
      'Early detection saves lives. Sondhani SZMC runs organized Hepatitis B screening booths on campus and in surrounding communities to identify carriers early and guide clinical follow-up.',
    audience: 'Medical students & Bogura community',
    cadence: 'Scheduled annual & seasonal drives',
    highlights: [
      'Confidential rapid HBsAg screening protocols',
      'Counseling for negative individuals to get vaccinated',
      'Referral pathways for positive screening cases',
    ],
    actionLabel: 'See Upcoming Camps',
    actionType: 'navigate',
    actionTarget: 'camps',
  },
  {
    id: 'hepatitis-b-vaccination-campaign',
    number: '07',
    title: 'Hepatitis B Vaccination Campaign',
    pillarId: 'health_screening',
    shortDesc: 'Affordable, multi-dose Hepatitis B immunization drives with full dose-schedule tracking.',
    scope:
      'Following screening, our unit organizes full 3-dose Hepatitis B vaccination campaigns using cold-chain verified vaccines so students and residents receive lasting protection.',
    audience: 'Students, volunteers & local residents',
    cadence: 'Multi-dose scheduled cycles',
    highlights: [
      'Cold-chain maintained vaccine administration',
      'Follow-up reminders for 2nd and 3rd booster doses',
      'High coverage among incoming SZMC medical batches',
    ],
    actionLabel: 'Join Vaccination Drives',
    actionType: 'navigate',
    actionTarget: 'camps',
  },
  {
    id: 'free-health-screening-programs',
    number: '08',
    title: 'Free Health Screening Programs',
    pillarId: 'health_screening',
    shortDesc: 'Preventive checkups covering blood pressure, BMI, anemia, and baseline vital assessments.',
    scope:
      'Preventive community screenings bring essential primary health checks to underserved neighborhoods and campus visitors, flagging silent hypertension and chronic risks early.',
    audience: 'Underserved communities & elders',
    cadence: 'Periodic community outreach',
    highlights: [
      'Blood pressure, pulse, and baseline vital screening',
      'Personalized lifestyle and referral advice',
      'Supervised by SZMC physicians and senior students',
    ],
    actionLabel: 'Check Camp Schedule',
    actionType: 'navigate',
    actionTarget: 'camps',
  },
  {
    id: 'free-medical-camps',
    number: '09',
    title: 'Free Medical Camps',
    pillarId: 'health_screening',
    shortDesc: 'Physician-led community medical camps delivering free consultations in rural and low-income areas.',
    scope:
      'Sondhani SZMC mobilizes volunteer doctors and student teams to set up full-day medical camps in Bogura and neighboring areas, offering primary consultations with zero consultation fees.',
    audience: 'Rural & underprivileged households',
    cadence: 'Seasonal & disaster-response camps',
    highlights: [
      'General medicine, maternal, and pediatric consultations',
      'Coordinated patient triage by medical volunteers',
      'Follow-up referrals to SZMC Hospital when needed',
    ],
    actionLabel: 'View Medical Camps',
    actionType: 'navigate',
    actionTarget: 'camps',
  },
  {
    id: 'free-medicine-distribution',
    number: '10',
    title: 'Free Medicine Distribution',
    pillarId: 'health_screening',
    shortDesc: 'Providing essential prescribed medicines at no cost alongside our free medical camps.',
    scope:
      'To ensure prescriptions translate into real recovery for low-income patients, Sondhani SZMC distributes essential primary medicines, oral rehydration, vitamins, and basic therapies free of charge.',
    audience: 'Camp patients & indigent families',
    cadence: 'Paired with medical & relief camps',
    highlights: [
      'Dispensed strictly against physician prescriptions',
      'Clear dosage explanation in Bangla for patients',
      'Supported by alumni, faculty, and unit contributions',
    ],
    actionLabel: 'Contact Support Desk',
    actionType: 'navigate',
    actionTarget: 'contact',
  },
  {
    id: 'winter-clothes-distribution',
    number: '11',
    title: 'Winter Clothes Distribution',
    pillarId: 'humanitarian_relief',
    shortDesc: 'Annual collection and distribution of warm winter garments to vulnerable families across North Bengal.',
    scope:
      'Bogura and northern districts experience harsh winter cold waves. Our volunteers collect, sort, and deliver clean warm jackets, sweaters, and children’s winter wear directly to families in need.',
    audience: 'Low-income families, children & elderly',
    cadence: 'Annual winter drive (Dec–Jan)',
    highlights: [
      'Campus-wide collection and quality sorting drives',
      'Targeted field distribution in cold-affected pockets',
      'Dignified, direct handover by SZMC student teams',
    ],
    actionLabel: 'See Community Updates',
    actionType: 'navigate',
    actionTarget: 'community',
  },
  {
    id: 'blanket-distribution-underprivileged',
    number: '12',
    title: 'Blanket Distribution for Underprivileged People',
    pillarId: 'humanitarian_relief',
    shortDesc: 'Night and field distribution of warm blankets to shelterless and impoverished citizens during cold spells.',
    scope:
      'During peak winter nights, Sondhani SZMC teams distribute durable blankets to railway-station dwellers, day laborers, and rural households lacking adequate winter protection.',
    audience: 'Shelterless & rural impoverished people',
    cadence: 'Peak winter cold-wave relief',
    highlights: [
      'Prioritizes elderly, destitute, and night-exposed citizens',
      'Transparent student-led fund and supply accounting',
      'Rapid outreach across Bogura town and nearby unions',
    ],
    actionLabel: 'Explore Community Stories',
    actionType: 'navigate',
    actionTarget: 'community',
  },
  {
    id: 'health-awareness-campaigns',
    number: '13',
    title: 'Health Awareness Campaigns',
    pillarId: 'campus_awareness',
    shortDesc: 'Focused campaigns addressing seasonal outbreaks, hygiene, nutrition, and preventive healthcare.',
    scope:
      'Through rallies, campus talks, and accessible Bangla educational campaigns, Sondhani SZMC equips citizens with practical knowledge on dengue prevention, maternal care, and everyday hygiene.',
    audience: 'Students, schools & local communities',
    cadence: 'Year-round thematic campaigns',
    highlights: [
      'Seasonal dengue, hygiene, and nutrition awareness',
      'Easy-to-understand Bangla posters and interactive sessions',
      'Community outreach in schools and public venues',
    ],
    actionLabel: 'Visit Community Feed',
    actionType: 'navigate',
    actionTarget: 'community',
  },
  {
    id: 'diabetes-screening-support',
    number: '14',
    title: 'Diabetes Screening Support',
    pillarId: 'health_screening',
    shortDesc: 'On-the-spot capillary blood glucose checks and early lifestyle counseling for diabetes detection.',
    scope:
      'Sondhani SZMC conducts free random and fasting blood glucose screenings during health camps and World Diabetes Day observances to help residents detect elevated blood sugar early.',
    audience: 'Adults, elders & campus staff',
    cadence: 'Health camps & World Diabetes Day',
    highlights: [
      'Quick glucometer blood sugar testing',
      'Diet, exercise, and glycemic awareness guidance',
      'Referral to medical clinics for confirmed high readings',
    ],
    actionLabel: 'View Health Camps',
    actionType: 'navigate',
    actionTarget: 'camps',
  },
  {
    id: 'new-student-orientation-programs',
    number: '15',
    title: 'New Student Orientation Programs',
    pillarId: 'campus_awareness',
    shortDesc: 'Welcoming first-year SZMC MBBS batches with guidance, mentorship, and humanitarian spirit.',
    scope:
      'Every academic year, Sondhani SZMC warmly welcomes newly admitted medical students, introducing them to campus life, academic support, blood grouping, and the ethos of voluntary service.',
    audience: 'Incoming 1st-year SZMC MBBS students',
    cadence: 'Annual academic intake',
    highlights: [
      'Freshers reception and academic guidance sessions',
      'Immediate blood grouping & Hepatitis B awareness',
      'Welcomes new students into Sondhani volunteer culture',
    ],
    actionLabel: 'About Sondhani SZMC',
    actionType: 'navigate',
    actionTarget: 'about',
  },
  {
    id: 'humanitarian-community-service-activities',
    number: '16',
    title: 'Humanitarian & Community Service Activities',
    pillarId: 'humanitarian_relief',
    shortDesc: 'Compassionate emergency relief, flood assistance, and patient-welfare support beyond hospital walls.',
    scope:
      'Whenever communities face hardship—from floods and crises to indigent hospital patients needing urgent support—Sondhani SZMC mobilizes student volunteers for timely humanitarian aid.',
    audience: 'Crisis-affected & vulnerable citizens',
    cadence: 'Year-round & crisis response',
    highlights: [
      'Emergency food, relief, and patient-welfare assistance',
      'Rapid student volunteer mobilization during crises',
      'Grounded in medical ethics and selfless community care',
    ],
    actionLabel: 'Connect With Our Unit',
    actionType: 'navigate',
    actionTarget: 'contact',
  },
  {
    id: 'student-volunteer-development',
    number: '17',
    title: 'Student Volunteer Development',
    pillarId: 'campus_awareness',
    shortDesc: 'Training empathetic medical student leaders in triage coordination, camp logistics, and teamwork.',
    scope:
      'Sondhani SZMC nurtures generations of socially responsible doctors by mentoring students in emergency communication, event leadership, ethical donor handling, and organizational stewardship.',
    audience: 'SZMC student members & organizers',
    cadence: 'Continuous mentorship & workshops',
    highlights: [
      'Hands-on training in blood desk & camp management',
      'Leadership progression across MBBS batches',
      'Recognized service milestones and digital certificates',
    ],
    actionLabel: 'View Top Contributors',
    actionType: 'navigate',
    actionTarget: 'leaderboard',
  },
  {
    id: 'collaboration-with-other-sondhani-units',
    number: '18',
    title: 'Collaboration with Other Sondhani Units',
    pillarId: 'campus_awareness',
    shortDesc: 'Nationwide blood and humanitarian coordination across medical college Sondhani units.',
    scope:
      'When SZMC patients are referred to Dhaka, Rajshahi, or other districts—or vice versa—our unit coordinates directly with sister Sondhani units and Central Council to ensure uninterrupted blood support.',
    audience: 'Referred patients & national Sondhani network',
    cadence: 'Active nationwide coordination',
    highlights: [
      'Cross-district emergency donor referrals across Bangladesh',
      'Joint participation in national Sondhani conferences & drives',
      'Shared voluntary charter with Sondhani Central Council',
    ],
    actionLabel: 'Read Unit Charter',
    actionType: 'navigate',
    actionTarget: 'about',
  },
  {
    id: 'public-health-awareness-programs',
    number: '19',
    title: 'Public Health Awareness Programs',
    pillarId: 'campus_awareness',
    shortDesc: 'Observing national and global health days with seminars, rallies, and preventive education.',
    scope:
      'Sondhani SZMC actively observes World Blood Donor Day, National Voluntary Blood Donation & Posthumous Eye Donation Day, World Hepatitis Day, and major public health milestones across Bogura.',
    audience: 'General public, youth & healthcare community',
    cadence: 'National & global health calendar',
    highlights: [
      'Seminars, awareness rallies, and educational exhibitions',
      'Posthumous eye donation and preventive health advocacy',
      'Collaborative outreach with SZMC faculty and doctors',
    ],
    actionLabel: 'Explore Community Moments',
    actionType: 'navigate',
    actionTarget: 'community',
  },
  {
    id: 'promotion-of-voluntary-blood-donation',
    number: '20',
    title: 'Promotion of Voluntary Blood Donation',
    pillarId: 'blood_emergency',
    shortDesc: 'Inspiring a culture of lifelong voluntary blood donation across campuses, colleges, and digital media.',
    scope:
      'Beyond responding to immediate calls, Sondhani SZMC works continuously to normalize regular voluntary blood donation among youth through storytelling, donor recognition, and milestone certificates.',
    audience: 'Youth, first-time donors & wider public',
    cadence: 'Continuous advocacy & recognition',
    highlights: [
      'Verified donor passports, badges, and certificates',
      'First-time donor reassurance and peer encouragement',
      'Community stories celebrating life-saving voluntary acts',
    ],
    actionLabel: 'See Donor Leaderboard',
    actionType: 'navigate',
    actionTarget: 'leaderboard',
  },
];

export function getWorksByPillar(pillarId: WorkPillarId): SondhaniWorkItem[] {
  return SONDHANI_WORKS.filter((work) => work.pillarId === pillarId);
}
