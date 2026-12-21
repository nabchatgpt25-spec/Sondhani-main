import execChairpersonPhoto from '../assets/images/exec_chairperson_portrait_1797405380480.jpg';
import execViceChairpersonPhoto from '../assets/images/exec_vice_chairperson_portrait_1797405384377.jpg';
import execGeneralSecretaryPhoto from '../assets/images/exec_general_secretary_portrait_1797405386195.jpg';
import advisoryChiefAdvisorPhoto from '../assets/images/advisory_chief_advisor_portrait_1797405385135.jpg';
import advisorySeniorAdvisorPhoto from '../assets/images/advisory_senior_advisor_portrait_1797405386901.jpg';
import advisoryPatronPhoto from '../assets/images/advisory_patron_portrait_1797405386626.jpg';

import type { CommitteeType, LeadershipMember } from '../types';
export type { CommitteeType, LeadershipMember };

export const EXECUTIVE_COMMITTEE_MEMBERS: LeadershipMember[] = [
  {
    id: 'exec-chairperson',
    committee: 'executive',
    featured: true,
    name: 'Dr. Mahmudul Hasan',
    designation: 'Chairperson',
    affiliation: 'President, Sondhani SZMC Unit · MBBS (29th Batch)',
    tenure: '2025–2026 Session',
    officeDesk: 'Unit Leadership & Policy Oversight',
    photoUrl: execChairpersonPhoto,
    initials: 'MH',
    speech:
      'Voluntary blood donation is the quietest yet most courageous vow a medical student can take. At Sondhani SZMC Unit, every verified donor stands as a promise that no patient in Bogura faces a critical hour alone.',
    bio: 'Leads the Sondhani Shaheed Ziaur Rahman Medical College Unit charter, representing SZMC at the Sondhani Central Council and guiding strategic blood donation and preventive healthcare initiatives across Bogura.',
    responsibilities: [
      'Presides over Executive Committee assemblies and annual unit planning',
      'Coordinates inter-unit collaborations with sister Sondhani medical college units',
      'Oversees institutional partnerships with SZMC Hospital administration',
    ],
  },
  {
    id: 'exec-vice-chairperson',
    committee: 'executive',
    featured: true,
    name: 'Dr. Nafisa Hossain',
    designation: 'Vice Chairperson',
    affiliation: 'Vice President, Sondhani SZMC Unit · MBBS (29th Batch)',
    tenure: '2025–2026 Session',
    officeDesk: 'Clinical Welfare & Public Health Programs',
    photoUrl: execViceChairpersonPhoto,
    initials: 'NH',
    speech:
      'Preventive healthcare begins with awareness, compassion, and access. Through Hepatitis B screening, campus blood grouping, and rural outreach, our volunteers turn clinical empathy into lasting community protection.',
    bio: 'Directs preventive screening campaigns, female donor mobilization across campus hostels, and community health literacy drives serving underprivileged families in North Bengal.',
    responsibilities: [
      'Supervises Hepatitis B screening, vaccination, and diabetes check camps',
      'Leads safe blood transfusion awareness seminars for new student batches',
      'Supports emergency ward escalation and donor welfare follow-up',
    ],
  },
  {
    id: 'exec-general-secretary',
    committee: 'executive',
    featured: true,
    name: 'Dr. Rafiq Rahman',
    designation: 'General Secretary / ED',
    affiliation: 'Executive Director, Sondhani SZMC Unit · MBBS (30th Batch)',
    tenure: '2025–2026 Session',
    officeDesk: 'Operations, Dispatch & Institutional Records',
    photoUrl: execGeneralSecretaryPhoto,
    initials: 'RR',
    speech:
      'Behind every timely transfusion is disciplined coordination and selfless teamwork. Our 24/7 dispatch desk and transparent donor registry exist to connect humanity with urgency—always free and voluntary.',
    bio: 'Oversees round-the-clock emergency blood dispatch, camp logistics, verified donor registry records, and student volunteer mobilization for all 20 Sondhani SZMC humanitarian programs.',
    responsibilities: [
      'Directs 24/7 emergency blood triage and donor verification workflow',
      'Coordinates annual blood grouping, free medical camps, and winter relief drives',
      'Maintains official unit registry, audit logs, and honorary certificate issuance',
    ],
  },
  {
    id: 'exec-joint-secretary',
    committee: 'executive',
    featured: true,
    name: 'Tahmidul Islam Chowdhury',
    designation: 'Joint Secretary',
    affiliation: 'MBBS (30th Batch) · SZMC Campus Desk',
    tenure: '2025–2026 Session',
    officeDesk: 'Inter-Hostel Coordination',
    initials: 'TC',
    speech:
      'Even during exam weeks and midnight emergencies, our hostel response teams remain united so every ward call is answered swiftly.',
    bio: 'Coordinates inter-hostel duty rosters and supports the General Secretary in scheduling emergency donor standbys during hospital peak hours and exam periods.',
    responsibilities: [
      'Maintains hostel-level emergency response teams for all blood groups',
      'Assists with camp logistics, refreshment desks, and donor hospitality',
    ],
  },
  {
    id: 'exec-organizing-secretary',
    committee: 'executive',
    featured: false,
    name: 'Sadia Afrin Mim',
    designation: 'Organizing Secretary',
    affiliation: 'MBBS (31st Batch) · Batch Onboarding Lead',
    tenure: '2025–2026 Session',
    officeDesk: 'Batch Recruitment & Orientation',
    initials: 'SM',
    speech:
      'Welcoming each new MBBS batch into Sondhani is how we pass the torch of voluntary service from one generation of doctors to the next.',
    bio: 'Leads new MBBS student orientation programs, campus blood group testing drives, and structured volunteer development workshops across clinical and pre-clinical years.',
    responsibilities: [
      'Organizes annual New Student Orientation and voluntary donor induction',
      'Coordinates batch representatives and volunteer skill sessions',
    ],
  },
  {
    id: 'exec-treasurer',
    committee: 'executive',
    featured: false,
    name: 'Ashraful Alam Nabil',
    designation: 'Treasurer',
    affiliation: 'MBBS (30th Batch) · Relief & Supply Ledger',
    tenure: '2025–2026 Session',
    officeDesk: 'Fund Stewardship & Transparency',
    initials: 'AN',
    speech:
      'Public trust is earned through complete transparency. Every contribution toward free medicines, vaccines, and winter blankets is accounted for with care.',
    bio: 'Ensures transparent stewardship of voluntary humanitarian funds dedicated exclusively to free medicine distribution, Hepatitis B vaccine subsidies, and winter blanket procurement.',
    responsibilities: [
      'Audits camp expenditure for free medicine and vaccination drives',
      'Publishes annual humanitarian relief and winter distribution accounts',
    ],
  },
  {
    id: 'exec-blood-affairs',
    committee: 'executive',
    featured: false,
    name: 'Mehedi Hasan Shuvo',
    designation: 'Blood & Donor Affairs Secretary',
    affiliation: 'MBBS (31st Batch) · 24/7 Emergency Desk',
    tenure: '2025–2026 Session',
    officeDesk: 'Emergency Blood Triage',
    initials: 'MS',
    speech:
      'Safe matching and donor well-being go hand in hand—respecting the 90-day recovery window keeps our voluntary community healthy and strong.',
    bio: 'Manages the 24/7 hospital ward request desk, matches rare negative blood groups for thalassemia and surgical patients, and oversees 90-day donor rest verification.',
    responsibilities: [
      'Triages urgent requests from SZMC Hospital emergency and obstetric wards',
      'Verifies donation slips for digital donor passports and certificates',
    ],
  },
  {
    id: 'exec-health-camp',
    committee: 'executive',
    featured: false,
    name: 'Tasnim Tabassum Orpa',
    designation: 'Health Camp & Vaccination Coordinator',
    affiliation: 'MBBS (31st Batch) · Preventive Medicine Desk',
    tenure: '2025–2026 Session',
    officeDesk: 'Preventive Health & Screening',
    initials: 'TO',
    speech:
      'Every rural screening camp reminds us why we chose medicine—to listen, heal, and prevent illness before it becomes a crisis.',
    bio: 'Plans and executes community Hepatitis B screening and vaccination drives, free medical camps, diabetes checks, and essential medicine distribution across rural Bogura.',
    responsibilities: [
      'Coordinates vaccine cold-chain and HBsAg screening kits with faculty',
      'Leads rural free medical camp triage and patient counseling teams',
    ],
  },
  {
    id: 'exec-humanitarian',
    committee: 'executive',
    featured: false,
    name: 'Imran Hossain Rony',
    designation: 'Humanitarian & Relief Secretary',
    affiliation: 'MBBS (32nd Batch) · Community Welfare Desk',
    tenure: '2025–2026 Session',
    officeDesk: 'Winter Relief & Outreach',
    initials: 'IR',
    speech:
      'Standing beside shelterless families during Bogura’s coldest nights is a duty of shared humanity that goes beyond hospital walls.',
    bio: 'Directs winter clothes and blanket distribution campaigns for underprivileged families, indigent hospital patient support, and public health awareness outreach.',
    responsibilities: [
      'Organizes winter blanket and warm clothing collection and distribution',
      'Coordinates community public health and voluntary donation rallies',
    ],
  },
  ...Array.from({ length: 19 }, (_, idx): LeadershipMember => {
    const slotNumber = idx + 10;
    return {
      id: `exec-slot-${slotNumber}`,
      committee: 'executive',
      featured: false,
      name: `Executive Member Slot ${slotNumber}`,
      designation: 'Executive Member',
      affiliation: 'Sondhani SZMC Unit · Bogura',
      tenure: '2025–2026 Session',
      officeDesk: 'Open Executive Seat',
      photoUrl: '',
      initials: String(slotNumber),
      speech: '',
      bio: 'Empty executive committee slot ready to be filled by the Super Admin from the dashboard.',
      responsibilities: [
        'Supports voluntary blood donation and humanitarian programs',
      ],
    };
  }),
];

export const ADVISORY_COMMITTEE_MEMBERS: LeadershipMember[] = [
  {
    id: 'adv-chief-advisor',
    committee: 'advisory',
    featured: true,
    name: 'Prof. Dr. A. Rahman',
    designation: 'Chief Advisor',
    affiliation: 'Professor of Medicine & Chief Patron · SZMC, Bogura',
    tenure: 'Permanent Advisory Board',
    officeDesk: 'Institutional Patronage & Clinical Ethics',
    photoUrl: advisoryChiefAdvisorPhoto,
    initials: 'AR',
    speech:
      'Sondhani SZMC Unit embodies the finest ethical tradition of medical education—shaping physicians who serve society with humility, clinical rigor, and an unwavering commitment to voluntary humanitarianism.',
    bio: 'Provides senior academic patronage, ethical oversight, and institutional support for Sondhani SZMC Unit, mentoring generations of medical students in voluntary healthcare leadership.',
    responsibilities: [
      'Advises the Executive Committee on institutional governance and clinical safety',
      'Facilitates hospital-wide coordination for emergency blood transfusion support',
      'Guides annual medical camp and preventive immunization standards',
    ],
  },
  {
    id: 'adv-senior-medical',
    committee: 'advisory',
    featured: true,
    name: 'Prof. Dr. Nasreen Akter Banu',
    designation: 'Senior Medical Advisor',
    affiliation: 'Head of Transfusion Medicine · SZMC Hospital',
    tenure: 'Advisory Board',
    officeDesk: 'Safe Blood Transfusion & Screening',
    photoUrl: advisorySeniorAdvisorPhoto,
    initials: 'NB',
    speech:
      'Safe blood begins with voluntary, non-remunerated donors and disciplined clinical screening. Our partnership with Sondhani SZMC ensures both patient safety and donor health remain paramount.',
    bio: 'Oversees clinical transfusion safety protocols, donor hemoglobin screening standards, and Hepatitis B preventive screening campaigns conducted in partnership with SZMC Blood Bank.',
    responsibilities: [
      'Reviews clinical eligibility, deferral, and safe transfusion guidelines',
      'Supervises Hepatitis B screening and safe blood awareness curricula',
      'Mentors student coordinators in hospital blood bank best practices',
    ],
  },
  {
    id: 'adv-alumni-patron',
    committee: 'advisory',
    featured: true,
    name: 'Dr. Kamrul Islam Siddiqui',
    designation: 'Alumni Patron & Advisor',
    affiliation: 'Senior Consultant & Founding Unit Coordinator · SZMC Alumni',
    tenure: 'Advisory Board',
    officeDesk: 'Alumni Network & Humanitarian Mobilization',
    photoUrl: advisoryPatronPhoto,
    initials: 'KS',
    speech:
      'From our founding days to today’s digital donor registry, the spirit of Sondhani SZMC remains unchanged: students stepping forward selflessly whenever a life depends on them.',
    bio: 'Bridges the SZMC physician alumni community with active student volunteers, strengthening long-term mentorship, rural medical camp sponsorships, and emergency relief mobilization.',
    responsibilities: [
      'Connects alumni physicians for specialist support during free medical camps',
      'Advises on inter-unit collaboration with national Sondhani leadership',
      'Supports winter relief and indigent patient medicine funds',
    ],
  },
  {
    id: 'adv-faculty-community',
    committee: 'advisory',
    featured: true,
    name: 'Prof. Dr. Shahinur Islam',
    designation: 'Public Health Advisor',
    affiliation: 'Department of Community Medicine · SZMC, Bogura',
    tenure: 'Advisory Board',
    officeDesk: 'Public Health & Outreach Strategy',
    initials: 'SI',
    speech:
      'Reaching rural families with preventive screening and health literacy creates ripples of well-being across entire communities.',
    bio: 'Guides rural health survey design, diabetes screening protocols, and community-wide preventive health education campaigns across Bogura district.',
    responsibilities: [
      'Advises on public health awareness campaigns and rural camp site selection',
      'Supervises community diabetes and hypertension screening benchmarks',
    ],
  },
  {
    id: 'adv-clinical-pathology',
    committee: 'advisory',
    featured: false,
    name: 'Dr. Farhana Yasmin',
    designation: 'Clinical Screening Advisor',
    affiliation: 'Associate Professor of Pathology · SZMC Hospital',
    tenure: 'Advisory Board',
    officeDesk: 'Blood Grouping & Quality Assurance',
    initials: 'FY',
    speech:
      'Accurate blood grouping and biosafety discipline during campus drives build clinical excellence early in a medical student’s journey.',
    bio: 'Provides quality-assurance guidance for large-scale campus and community blood group testing campaigns and safe specimen handling by student volunteers.',
    responsibilities: [
      'Validates blood grouping reagent standards and biosafety protocols',
      'Mentors junior batches during campus orientation grouping drives',
    ],
  },
  {
    id: 'adv-alumni-mentor',
    committee: 'advisory',
    featured: false,
    name: 'Dr. Mostafizur Rahman Jewel',
    designation: 'Senior Alumni Advisor',
    affiliation: 'Former Unit President · Assistant Professor of Surgery, SZMC',
    tenure: 'Advisory Board',
    officeDesk: 'Surgical Emergency & Mentorship',
    initials: 'MJ',
    speech:
      'In the operating theatre, a timely unit of matched voluntary blood is often the difference between tragedy and recovery.',
    bio: 'Supports surgical ward blood coordination and mentors incoming executive committees on sustaining Sondhani SZMC’s non-commercial voluntary ethos.',
    responsibilities: [
      'Liaises with surgical and trauma wards during critical blood shortages',
      'Mentors newly elected student executives during annual transition',
    ],
  },
];

export const FEATURED_EXECUTIVE_MEMBERS = EXECUTIVE_COMMITTEE_MEMBERS.filter((m) => m.featured);
export const FEATURED_ADVISORY_MEMBERS = ADVISORY_COMMITTEE_MEMBERS.filter((m) => m.featured);
