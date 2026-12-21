import heroDonationPhoto from '../assets/images/hero_szmc_donation_editorial_1797318849117.jpg';
import donorHonorPhoto from '../assets/images/community_donor_honor_1797318853467.jpg';
import hepatitisVaccinationPhoto from '../assets/images/project_hepatitis_vaccination_1797408655991.jpg';
import winterBlanketReliefPhoto from '../assets/images/project_winter_blanket_relief_1797408656205.jpg';
import campDrivePhoto from '../assets/images/community_camp_drive_1797318850995.jpg';
import {
  ADVISORY_COMMITTEE_MEMBERS,
  EXECUTIVE_COMMITTEE_MEMBERS,
} from './leadershipData';
import { PAST_PRESIDENTS } from './pastPresidentsData';
import {
  DONATION_CAMPAIGNS,
  EVENTS_AND_NEWS,
  ONGOING_PROJECTS,
} from './homepageProgramsData';
import type {
  AchievementItem,
  BrandNameLanguage,
  CertificateTemplateConfig,
  SiteContent,
  SiteContentOverride,
} from '../types';

export const DEFAULT_CERTIFICATE_TEMPLATE: CertificateTemplateConfig = {
  mode: 'styled',
  themePreset: 'parchment',
  borderStyle: 'double',
  fontStyle: 'serif',
  accentColor: '#761D32',
  textColor: '#1A1815',
  orgTitle: 'SONDHANI',
  orgSubtitle: 'Shaheed Ziaur Rahman Medical College (SZMC) Unit, Bogura',
  certificateTitle: 'CERTIFICATE OF HONOUR',
  presentedText: 'This prestigious recognition is presented to',
  bodyPrefix: 'In profound appreciation of exemplary humanitarian dedication in completing',
  bodySuffix: 'awarding the prestigious distinction of',
  footerNote:
    'This verifiable certificate is permanently indexed in the Sondhani SZMC records archive.',
  primarySignerName: '',
  primarySignerTitle: 'President & General Secretary, Sondhani SZMC',
  secondarySignerName: '',
  secondarySignerTitle: '',
  customBackgroundUrl: '',
  backgroundFit: 'cover',
  backgroundOpacity: 100,
  overlayScrim: 'none',
  overlayScrimOpacity: 25,
  customLogoUrl: '',
  signatureImageUrl: '',
  secondarySignatureImageUrl: '',
  sealImageUrl: '',
  showLogo: true,
  showOrgHeader: true,
  showCertificateTitle: true,
  showBodyText: true,
  showAchievementBadge: true,
  showWatermark: true,
  watermarkOpacity: 6,
  showCornerOrnaments: true,
  showQr: true,
  showIssueMeta: true,
  showSignatures: true,
  showSeal: false,
  nameYPercent: 44,
  detailsYPercent: 60,
  footerYPercent: 84,
};

export function mergeCertificateTemplate(
  override?: Partial<CertificateTemplateConfig> | null
): CertificateTemplateConfig {
  if (!override || typeof override !== 'object') {
    return { ...DEFAULT_CERTIFICATE_TEMPLATE };
  }
  const merged: CertificateTemplateConfig = {
    ...DEFAULT_CERTIFICATE_TEMPLATE,
    ...override,
  };
  return merged;
}

export const DEFAULT_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-world-donor-honor',
    badgeLabel: 'Award',
    title: 'World Blood Donor Day Milestone Recognition',
    summary:
      'Regular SZMC student and alumni donors reaching 3, 5, and 10+ verified donations were honored with QR-verifiable certificates.',
    displayDate: '14 Jun 2026',
    venue: 'SZMC Seminar Hall, Bogura',
    impactLabel: '120+ Honored Donors',
    imageUrl: donorHonorPhoto,
    paragraphs: [
      'Each year on World Blood Donor Day, Sondhani SZMC Unit formally celebrates regular voluntary donors whose timely donations saved patients across surgical, obstetric, and pediatric wards.',
      'Verified milestone donors receive official Certificates of Honour with instant public QR verification codes backed by the unit registry.',
    ],
  },
  {
    id: 'ach-hepb-420-reach',
    badgeLabel: 'Milestone',
    title: '420+ Screened & Immunized in Hepatitis B Drive',
    summary:
      'Three-day campus screening and cold-chain 3-dose vaccination campaign achieved record student and staff participation.',
    displayDate: '18 Oct 2026',
    venue: 'SZMC Central Corridor, Bogura',
    impactLabel: '420+ Participants',
    imageUrl: hepatitisVaccinationPhoto,
    paragraphs: [
      'Protecting future physicians and surrounding residents against Hepatitis B remains a flagship preventive initiative of Sondhani SZMC Unit.',
      'Our volunteer clinical team maintained strict cold-chain integrity and scheduled automated reminders for 2nd and 3rd booster doses.',
    ],
  },
  {
    id: 'ach-national-blood-day-54',
    badgeLabel: 'Impact',
    title: 'National Blood & Eye Donation Day Drive',
    summary:
      'Collected 54 safe voluntary blood units and provided free ABO/Rh blood grouping to 280+ students and visitors in a single day.',
    displayDate: '02 Nov 2026',
    venue: 'SZMC Academic Courtyard, Bogura',
    impactLabel: '280+ Grouped · 54 Units',
    imageUrl: campDrivePhoto,
    paragraphs: [
      'With participation from faculty advisors, senior executives, and newly admitted MBBS batches, the campus courtyard rally highlighted safe voluntary blood and eye donation.',
      'Over 280 visitors learned their ABO and Rh blood groups on the spot, while 54 verified donors contributed directly to SZMC Hospital Blood Bank.',
    ],
  },
  {
    id: 'ach-winter-blanket-350',
    badgeLabel: 'Humanitarian',
    title: '350 Winter Blankets Delivered Across Bogura',
    summary:
      'Student volunteer teams conducted door-to-door surveys and delivered durable winter protection to elderly and shelterless families.',
    displayDate: '08 Dec 2026',
    venue: 'Bogura Sadar & Gabtali Unions',
    impactLabel: '350+ Families Reached',
    imageUrl: winterBlanketReliefPhoto,
    paragraphs: [
      'During the northern cold wave, Sondhani SZMC Unit mobilized faculty, alumni, and student batches to collect and distribute 350 new blankets and warm garments.',
      'Priority recipients were identified through volunteer-led community surveys to ensure dignified, direct support.',
    ],
  },
];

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
  pastPresidents: PAST_PRESIDENTS,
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
  achievements: DEFAULT_ACHIEVEMENTS,
  homepage: {
    heroViewVariant: 'centered',
    impactHubVariant: 'compact_hub',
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
  certificateTemplate: DEFAULT_CERTIFICATE_TEMPLATE,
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
    pastPresidents:
      Array.isArray(override.pastPresidents) && override.pastPresidents.length > 0
        ? override.pastPresidents
        : PAST_PRESIDENTS,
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
    achievements:
      Array.isArray(override.achievements) && override.achievements.length > 0
        ? override.achievements
        : DEFAULT_ACHIEVEMENTS,
    homepage: {
      ...DEFAULT_SITE_CONTENT.homepage,
      ...(override.homepage ?? {}),
      heroViewVariant:
        override.homepage?.heroViewVariant === 'editorial_split' ||
        override.homepage?.heroViewVariant === 'alternate_wave'
          ? override.homepage.heroViewVariant
          : 'centered',
      impactHubVariant:
        override.homepage?.impactHubVariant === 'classic' ? 'classic' : 'compact_hub',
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
    certificateTemplate: mergeCertificateTemplate(override.certificateTemplate),
    updatedAt: override.updatedAt,
    updatedBy: override.updatedBy,
  };
}
