export interface FounderRecord {
  id: string;
  name: string;
  roleTitle: string;
  eraLabel: string;
  photoUrl: string;
  initials: string;
  featured?: boolean;
  quote: string;
  bio: string;
  contributions: string[];
}

export const FOUNDERS_RECORDS: FounderRecord[] = [
  {
    id: 'founder-azad',
    name: 'Prof. Dr. A. K. Azad',
    roleTitle: 'Co-Founder & Founding Patron',
    eraLabel: 'Since 1992',
    photoUrl: '/assets/founders/founder_1_azad.png',
    initials: 'AA',
    featured: false,
    quote:
      'Service to humanity begins when compassion becomes an everyday medical responsibility.',
    bio: 'A distinguished mentor and co-founder who helped shape the academic and ethical charter of Sondhani SZMC Unit from its earliest gathering in 1992.',
    contributions: [
      'Co-authored the founding voluntary donor pledge',
      'Guided institutional recognition with hospital faculty',
      'Mentored the pioneer student volunteer batch',
    ],
  },
  {
    id: 'founder-kamal',
    name: 'Dr. M. Kamal Uddin',
    roleTitle: 'Co-Founder & Organizing Pioneer',
    eraLabel: 'Since 1992',
    photoUrl: '/assets/founders/founder_2_kamal.png',
    initials: 'KU',
    featured: false,
    quote:
      'A single organized drop of blood can restore hope to an entire family in their darkest hour.',
    bio: 'Helped build the earliest campus blood grouping registries and volunteer dispatch traditions that turned compassion into dependable emergency action.',
    contributions: [
      'Organized the earliest campus blood grouping camps',
      'Established handwritten donor registry ledgers',
      'Built inter-hostel emergency response teams',
    ],
  },
  {
    id: 'founder-rezaul',
    name: 'Dr. S. Rezaul Karim',
    roleTitle: 'Founding President & Chief Visionary',
    eraLabel: 'Since 1992',
    photoUrl: '/assets/founders/founder_3_rezaul.png',
    initials: 'RK',
    featured: true,
    quote:
      'Sondhani was born with a quiet promise — that no life in need of blood should ever stand alone.',
    bio: 'Spearheaded the founding movement of Sondhani in 1992, uniting passionate medical students around a lifelong mission of free, voluntary blood donation and community care.',
    contributions: [
      'Led the founding assembly of Sondhani in 1992',
      'Established the non-commercial voluntary blood ethos',
      'Inspired generations of student physicians to serve',
    ],
  },
  {
    id: 'founder-farhana',
    name: 'Dr. Farhana Akter',
    roleTitle: 'Co-Founder & Community Outreach Lead',
    eraLabel: 'Since 1992',
    photoUrl: '/assets/founders/founder_4_farhana.png',
    initials: 'FA',
    featured: false,
    quote:
      'Awareness transforms hesitation into generosity — every conversation can save a life.',
    bio: 'Championed public health awareness seminars, rural outreach initiatives, and volunteer mobilization across Bogura and neighboring districts.',
    contributions: [
      'Launched early safe blood awareness campaigns',
      'Coordinated volunteer mobilization for rural drives',
      'Supported hospital ward patient counseling',
    ],
  },
  {
    id: 'founder-hasan',
    name: 'Dr. Hasan Mahmud',
    roleTitle: 'Co-Founder & Humanitarian Coordinator',
    eraLabel: 'Since 1992',
    photoUrl: '/assets/founders/founder_5_hasan.png',
    initials: 'HM',
    featured: false,
    quote:
      'Together for life is more than a motto — it is the enduring bond linking every donor to hope.',
    bio: 'Strengthened Sondhani’s emergency blood coordination and humanitarian relief efforts, helping sustain the unit’s enduring spirit across decades.',
    contributions: [
      'Structured emergency ward blood dispatch shifts',
      'Coordinated annual volunteer orientation programs',
      'Advanced humanitarian relief for indigent patients',
    ],
  },
];
