import heroDonationPhoto from '../assets/images/hero_szmc_donation_editorial_1797318849117.jpg';
import {
  ADVISORY_COMMITTEE_MEMBERS,
  EXECUTIVE_COMMITTEE_MEMBERS,
} from './leadershipData';
import {
  DONATION_CAMPAIGNS,
  EVENTS_AND_NEWS,
  ONGOING_PROJECTS,
} from './homepageProgramsData';
import type { BrandNameLanguage, SiteContent, SiteContentOverride } from '../types';

export const DEFAULT_UNIT_NAME_BN = 'সন্ধানী, শহীদ জিয়াউর রহমান মেডিকেল কলেজ ইউনিট';
export const DEFAULT_UNIT_NAME_EN = 'Sandhani, Shaheed Ziaur Rahman Medical College, Unit';

export function getActiveUnitName(homepage?: {
  unitNameLanguage?: BrandNameLanguage;
  unitNameBn?: string;
  unitNameEn?: string;
}): string {
  const lang: BrandNameLanguage = homepage?.unitNameLanguage === 'en' ? 'en' : 'bn';
  if (lang === 'en') {
    const en = homepage?.unitNameEn?.trim();
    return en && en.length > 0 ? en : DEFAULT_UNIT_NAME_EN;
  }
  const bn = homepage?.unitNameBn?.trim();
  return bn && bn.length > 0 ? bn : DEFAULT_UNIT_NAME_BN;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  executiveCommittee: EXECUTIVE_COMMITTEE_MEMBERS,
  advisoryCommittee: ADVISORY_COMMITTEE_MEMBERS,
  about: {
    pageSubtitle:
      'A student-led voluntary blood donation and humanitarian healthcare organization at Shaheed Ziaur Rahman Medical College, Bogura—connecting verified donors with patients in critical need.',
    backgroundHeading: 'Background',
    backgroundParagraphs: [
      'Sondhani began in 1977 at Dhaka Medical College as a student-led movement dedicated to voluntary blood donation and posthumous eye donation across Bangladesh. Established as an institutional unit at Shaheed Ziaur Rahman Medical College (SZMC), Bogura, Sondhani SZMC Unit carries that legacy forward across North Bengal.',
      'Managed by medical students, intern doctors, and alumni volunteers under faculty guidance, the unit coordinates round-the-clock emergency blood requests for SZMC Hospital wards, organizes campus blood grouping camps, conducts preventive Hepatitis B vaccination drives, and extends seasonal humanitarian support to underserved families.',
    ],
    pullQuote:
      '“Every voluntary unit of safe blood is a promise that no patient in our hospital faces an emergency alone.”',
    closingNote:
      'This digital platform serves as the official unit registry—replacing fragmented phone lists with verified donor eligibility tracking, transparent 90-day recovery protection, and instant QR-verifiable certificates of honour.',
    missionHeading: 'Mission',
    missionText:
      'To build a compassionate, self-reliant voluntary blood donor community at SZMC and across Bogura—ensuring timely, safe, and non-commercial blood support for critical surgical, obstetric, thalassemia, and emergency patients 24/7.',
    visionHeading: 'Vision',
    visionText:
      'A Bangladesh where no life is lost due to preventable blood shortage, where voluntary donation is a celebrated civic responsibility among medical youth, and where preventive health awareness reaches every neighborhood.',
    objectivesHeading: 'Core Objectives',
    objectives: [
      'Maintain a verified, privacy-protected directory of active voluntary blood donors across all SZMC batches and alumni.',
      'Respond rapidly to emergency blood requests from SZMC Hospital and surrounding healthcare centers in Bogura.',
      'Promote safe blood transfusion practices, voluntary blood group testing, and Hepatitis B screening & immunization.',
      'Safeguard donor health through transparent 90-day post-donation rest tracking and medical eligibility guidance.',
      'Recognize milestone donors with official QR-verifiable Certificates of Honour and nurture lifelong humanitarian leadership.',
    ],
    pillarsHeading: 'Operating Principles',
    pillars: [
      {
        num: '01',
        title: 'Voluntary & Non-Commercial',
        desc: '100% free, humanitarian service led by SZMC medical students and alumni.',
      },
      {
        num: '02',
        title: 'Donor Safety First',
        desc: 'Mandatory 90-day recovery periods and transparent clinical eligibility checks.',
      },
      {
        num: '03',
        title: 'Privacy & Verification',
        desc: 'Phone numbers stay masked until verified need; certificates carry instant QR audit.',
      },
    ],
    contactSubtitle:
      'For urgent hospital blood coordination, donor verification, or volunteer camp partnerships, reach our medical student desk directly.',
    faqs: [
      {
        q: 'Who can donate blood through Sondhani SZMC?',
        a: 'Healthy volunteers aged 18–60 weighing at least 50 kg, with normal hemoglobin and no recent major illness or surgery. Donors must wait at least 90 days between whole-blood donations.',
      },
      {
        q: 'Is there any fee for requesting blood?',
        a: 'No. Sondhani SZMC is a 100% voluntary, non-commercial humanitarian student organization. Blood donor coordination is completely free; patients only cover standard hospital blood-bank cross-matching charges where applicable.',
      },
      {
        q: 'Why are donor phone numbers masked in the directory?',
        a: 'To protect student donors from spam and misuse. Signed-in requesters and verified admins can send structured emergency contact requests, and pledged donors coordinate directly.',
      },
      {
        q: 'How do I receive my verified Certificate of Honour?',
        a: 'After donating blood, submit your hospital donation slip in the Donor Dashboard. Once an SZMC coordinator approves the record, your digital certificate with a public QR verification ID is issued automatically.',
      },
    ],
  },
  ongoingProjects: ONGOING_PROJECTS,
  eventsAndNews: EVENTS_AND_NEWS,
  donationCampaigns: DONATION_CAMPAIGNS,
  homepage: {
    heroViewVariant: 'centered',
    unitNameLanguage: 'bn',
    unitNameBn: DEFAULT_UNIT_NAME_BN,
    unitNameEn: DEFAULT_UNIT_NAME_EN,
    heroImageUrl: heroDonationPhoto,
    heroTrustNote: 'A voluntary initiative of Shaheed Ziaur Rahman Medical College, Bogura.',
    journeyEyebrow: 'How Sondhani Works',
    journeyTitle: 'One Journey. Many Lives Saved.',
    journeyQuote: 'Every verified unit strengthens the life-saving promise of SZMC.',
    journeySteps: [
      {
        num: '01',
        title: 'Donate',
        desc: 'Respond to urgent patient calls or campus blood drives.',
      },
      {
        num: '02',
        title: 'Verify',
        desc: 'Coordinators confirm your donation at the SZMC desk.',
      },
      {
        num: '03',
        title: 'Achieve',
        desc: 'Unlock donor milestones as your contributions grow.',
      },
      {
        num: '04',
        title: 'Certify',
        desc: 'Receive an official QR-verifiable Certificate of Honour.',
      },
      {
        num: '05',
        title: 'Inspire',
        desc: 'Strengthen voluntary solidarity across our medical campus.',
      },
    ],
    communityEyebrow: 'Our Community',
    communityTitle: 'One Medical Family. One Life-Saving Community.',
    executiveEyebrow: 'Sondhani SZMC Unit Leadership',
    executiveHeading: 'Executive Committee',
    executiveSubtitle:
      'Dedicated student leaders guiding voluntary blood donation, medical camps, and humanitarian relief across SZMC and Bogura.',
    advisoryEyebrow: 'Faculty Patrons & Senior Mentors',
    advisoryHeading: 'Advisory Committee',
    advisorySubtitle:
      'Senior faculty physicians and founding alumni providing clinical ethics, transfusion oversight, and institutional stewardship.',
    projectsEyebrow: 'Active Blood & Humanitarian Initiatives',
    projectsHeading: 'On-Going Projects',
    projectsSubtitle:
      'Six active programs uniting voluntary blood dispatch with preventive healthcare, free medical camps, and winter humanitarian relief.',
    eventsEyebrow: 'Campus Dispatches · সংবাদ ও কার্যক্রম',
    eventsHeading: 'Events & News',
    eventsSubtitle:
      'Bilingual highlights from voluntary blood drives, preventive health camps, and humanitarian campaigns led by Sondhani SZMC Unit.',
    noticeEyebrow: 'Official Circulars & Announcements',
    noticeHeading: 'Notice Board',
    noticeSubtitle:
      'Live circulars, emergency blood calls, and camp directives published by the Sondhani SZMC Executive Desk.',
    campaignsEyebrow: 'Humanitarian Support & Relief Drives',
    campaignsHeading: 'Support Our Humanitarian Campaigns',
    campaignsSubtitle:
      'While all blood donation services are 100% voluntary and free, you can stand beside underprivileged patients and winter relief efforts through our campus unit office.',
  },
};

export function mergeSiteContent(override?: SiteContentOverride | null): SiteContent {
  if (!override || typeof override !== 'object') {
    return DEFAULT_SITE_CONTENT;
  }

  return {
    executiveCommittee:
      Array.isArray(override.executiveCommittee) && override.executiveCommittee.length > 0
        ? override.executiveCommittee
        : DEFAULT_SITE_CONTENT.executiveCommittee,
    advisoryCommittee:
      Array.isArray(override.advisoryCommittee) && override.advisoryCommittee.length > 0
        ? override.advisoryCommittee
        : DEFAULT_SITE_CONTENT.advisoryCommittee,
    about: {
      ...DEFAULT_SITE_CONTENT.about,
      ...(override.about ?? {}),
      backgroundParagraphs:
        Array.isArray(override.about?.backgroundParagraphs) &&
        override.about.backgroundParagraphs.length > 0
          ? override.about.backgroundParagraphs
          : DEFAULT_SITE_CONTENT.about.backgroundParagraphs,
      objectives:
        Array.isArray(override.about?.objectives) && override.about.objectives.length > 0
          ? override.about.objectives
          : DEFAULT_SITE_CONTENT.about.objectives,
      pillars:
        Array.isArray(override.about?.pillars) && override.about.pillars.length > 0
          ? override.about.pillars
          : DEFAULT_SITE_CONTENT.about.pillars,
      faqs:
        Array.isArray(override.about?.faqs) && override.about.faqs.length > 0
          ? override.about.faqs
          : DEFAULT_SITE_CONTENT.about.faqs,
    },
    ongoingProjects:
      Array.isArray(override.ongoingProjects) && override.ongoingProjects.length > 0
        ? override.ongoingProjects
        : DEFAULT_SITE_CONTENT.ongoingProjects,
    eventsAndNews:
      Array.isArray(override.eventsAndNews) && override.eventsAndNews.length > 0
        ? override.eventsAndNews
        : DEFAULT_SITE_CONTENT.eventsAndNews,
    donationCampaigns:
      Array.isArray(override.donationCampaigns) && override.donationCampaigns.length > 0
        ? override.donationCampaigns
        : DEFAULT_SITE_CONTENT.donationCampaigns,
    homepage: {
      ...DEFAULT_SITE_CONTENT.homepage,
      ...(override.homepage ?? {}),
      heroViewVariant:
        override.homepage?.heroViewVariant === 'editorial_split' ? 'editorial_split' : 'centered',
      unitNameLanguage: override.homepage?.unitNameLanguage === 'en' ? 'en' : 'bn',
      unitNameBn:
        typeof override.homepage?.unitNameBn === 'string' &&
        override.homepage.unitNameBn.trim().length > 0
          ? override.homepage.unitNameBn
          : DEFAULT_UNIT_NAME_BN,
      unitNameEn:
        typeof override.homepage?.unitNameEn === 'string' &&
        override.homepage.unitNameEn.trim().length > 0
          ? override.homepage.unitNameEn
          : DEFAULT_UNIT_NAME_EN,
      heroImageUrl:
        typeof override.homepage?.heroImageUrl === 'string' &&
        override.homepage.heroImageUrl.trim().length > 0
          ? override.homepage.heroImageUrl
          : DEFAULT_SITE_CONTENT.homepage.heroImageUrl,
      journeySteps:
        Array.isArray(override.homepage?.journeySteps) &&
        override.homepage.journeySteps.length > 0
          ? override.homepage.journeySteps
          : DEFAULT_SITE_CONTENT.homepage.journeySteps,
    },
    updatedAt: override.updatedAt,
    updatedBy: override.updatedBy,
  };
}
