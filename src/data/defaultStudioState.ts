import type {
  AdminPermissionProfile,
  FeatureFlagConfig,
  HomepageSectionMeta,
  PageBlockItem,
  PageBlockType,
  PermissionActions,
  PermissionMatrix,
  PermissionModuleKey,
  StudioContentBundle,
  StudioFullState,
} from '../types/studio';

export const HOMEPAGE_SECTIONS: HomepageSectionMeta[] = [
  {
    key: 'hero',
    label: 'Hero Banner',
    description: 'Primary welcome headline, call-to-action buttons, and quick donor actions.',
    protectedHint: 'Visitors expect a hero introduction at the top of the homepage.',
  },
  {
    key: 'live_stats',
    label: 'Live Impact Counter',
    description: 'Real-time database counters with animated RBC stage.',
  },
  {
    key: 'blood_groups',
    label: 'Blood Group Availability',
    description: 'Live donor availability grid for all eight blood groups.',
  },
  {
    key: 'journey',
    label: 'Donor Journey',
    description: 'Step-by-step guide explaining how donating and requesting blood works.',
  },
  {
    key: 'ongoing_projects',
    label: 'Ongoing Projects',
    description: 'Featured active humanitarian programs and medical initiatives.',
  },
  {
    key: 'community',
    label: 'Our Community',
    description: 'Snapshot of camps, posts, and verified donations driving community impact.',
  },
  {
    key: 'leadership',
    label: 'Committees & Leadership',
    description: 'Executive and Advisory committee showcase cards.',
  },
  {
    key: 'events_news',
    label: 'Events & News',
    description: 'Recent campus drives, health camps, and official news dispatches.',
  },
  {
    key: 'notice_board',
    label: 'Notice Board',
    description: 'Pinned announcements, urgent notices, and operational updates.',
  },
  {
    key: 'donation_campaigns',
    label: 'Donation Campaigns',
    description: 'Humanitarian fundraising and support campaign cards.',
  },
];

export const DEFAULT_HOMEPAGE_SECTION_ORDER: string[] = HOMEPAGE_SECTIONS.map((s) => s.key);

export const PERMISSION_MODULES: Array<{ key: PermissionModuleKey; label: string }> = [
  { key: 'pages', label: 'Pages & Live Editor' },
  { key: 'navigation', label: 'Menus & Footer' },
  { key: 'feature_flags', label: 'Feature Toggles' },
  { key: 'forms', label: 'Forms & Inbox' },
  { key: 'directories', label: 'Custom Directories' },
  { key: 'campaigns', label: 'Scheduled Campaigns' },
  { key: 'automations', label: 'Alerts & Templates' },
  { key: 'data_crud', label: 'Core Data Explorer' },
  { key: 'recycle_bin', label: 'Recycle Bin' },
  { key: 'versions', label: 'Versions & Rollback' },
  { key: 'media', label: 'Media Library' },
  { key: 'backups', label: 'Backups & Export' },
  { key: 'audit_logs', label: 'Audit Diff Viewer' },
];

export function createEmptyPermissionMatrix(defaults: Partial<PermissionActions> = {}): PermissionMatrix {
  const base: PermissionActions = {
    view: Boolean(defaults.view),
    create: Boolean(defaults.create),
    edit: Boolean(defaults.edit),
    delete: Boolean(defaults.delete),
    publish: Boolean(defaults.publish),
  };
  return PERMISSION_MODULES.reduce((acc, mod) => {
    acc[mod.key] = { ...base };
    return acc;
  }, {} as PermissionMatrix);
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlagConfig[] = [
  {
    key: 'home',
    label: 'Homepage',
    description: 'Primary Sondhani SZMC landing experience and live overview sections.',
    mode: 'live',
    maintenanceMessage: 'Homepage is temporarily being updated. Use Find Blood or Emergency Requests.',
    protectedCore: true,
  },
  {
    key: 'find_blood',
    label: 'Find Blood Directory',
    description: 'Searchable verified donor directory with blood group compatibility.',
    mode: 'live',
    maintenanceMessage: 'Donor directory is briefly under maintenance. Call the emergency desk for urgent matching.',
    protectedCore: true,
  },
  {
    key: 'blood_requests',
    label: 'Emergency Blood Requests',
    description: 'Public emergency request feed and donor pledge coordination.',
    mode: 'live',
    maintenanceMessage: 'Online request board is paused briefly. Please call the SZMC Emergency Desk.',
    protectedCore: true,
  },
  {
    key: 'camps',
    label: 'Donation Camps',
    description: 'Upcoming and live blood donation camps with RSVP registration.',
    mode: 'live',
    maintenanceMessage: 'Camp registration is temporarily paused while schedules are updated.',
  },
  {
    key: 'community',
    label: 'Community Feed',
    description: 'Donor stories, achievements, discussions, and volunteer updates.',
    mode: 'live',
    maintenanceMessage: 'Community feed is temporarily under moderation maintenance.',
  },
  {
    key: 'leaderboard',
    label: 'Hero Leaderboard',
    description: 'Top donor recognition leaderboard and milestone rankings.',
    mode: 'live',
    maintenanceMessage: 'Leaderboard standings are currently being recalculated.',
  },
  {
    key: 'certificates',
    label: 'QR Certificate Verification',
    description: 'Public verification portal for issued Certificates of Honour.',
    mode: 'live',
    maintenanceMessage: 'Certificate verification is temporarily unavailable.',
    protectedCore: true,
  },
  {
    key: 'our_works',
    label: 'Our Works & Projects',
    description: 'Ongoing humanitarian initiatives and unit programs.',
    mode: 'live',
    maintenanceMessage: 'Project showcase is being updated with recent reports.',
  },
  {
    key: 'leadership',
    label: 'Committee Directory',
    description: 'Executive and Advisory committee profiles.',
    mode: 'live',
    maintenanceMessage: 'Committee directory is being updated for the new term.',
  },
  {
    key: 'events_news',
    label: 'Events & News Archive',
    description: 'Bilingual dispatches, health camps, and campus highlights.',
    mode: 'live',
    maintenanceMessage: 'Events and news archive is temporarily hidden.',
  },
  {
    key: 'donation_campaigns',
    label: 'Humanitarian Campaigns',
    description: 'Support campaigns and seasonal relief drives.',
    mode: 'live',
    maintenanceMessage: 'Humanitarian campaigns section is currently closed.',
  },
  {
    key: 'about',
    label: 'About / Who We Are',
    description: 'Organization history, mission, vision, and operating principles.',
    mode: 'live',
    maintenanceMessage: 'About page is being updated.',
  },
  {
    key: 'contact',
    label: 'Contact & Help Desk',
    description: 'Emergency hotline, campus desk location, and FAQ page.',
    mode: 'live',
    maintenanceMessage: 'Contact portal is updating. Please reach the hospital desk directly.',
  },
  {
    key: 'public_registration',
    label: 'Public Donor Sign-Up',
    description: 'Allow new donors and volunteers to register accounts online.',
    mode: 'live',
    maintenanceMessage: 'New donor registration is temporarily paused. Contact an SZMC coordinator.',
  },
];

export const DEFAULT_PERMISSION_PROFILES: AdminPermissionProfile[] = [
  {
    id: 'profile-media',
    name: 'Media & Content Manager',
    description: 'Can edit pages, menus, media assets, and campaigns without touching donor data.',
    matrix: {
      ...createEmptyPermissionMatrix(),
      pages: { view: true, create: true, edit: true, delete: false, publish: false },
      navigation: { view: true, create: true, edit: true, delete: false, publish: false },
      media: { view: true, create: true, edit: true, delete: true, publish: false },
      campaigns: { view: true, create: true, edit: true, delete: false, publish: false },
      versions: { view: true, create: false, edit: false, delete: false, publish: false },
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'profile-campaigns',
    name: 'Forms & Campaign Lead',
    description: 'Manages custom forms, submissions inbox, directories, and scheduled announcements.',
    matrix: {
      ...createEmptyPermissionMatrix(),
      forms: { view: true, create: true, edit: true, delete: true, publish: true },
      directories: { view: true, create: true, edit: true, delete: false, publish: true },
      campaigns: { view: true, create: true, edit: true, delete: true, publish: true },
      automations: { view: true, create: false, edit: true, delete: false, publish: false },
      media: { view: true, create: true, edit: false, delete: false, publish: false },
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'profile-auditor',
    name: 'Read-Only Governance Auditor',
    description: 'Inspects audit diffs, version history, recycle bin, and backups without making changes.',
    matrix: {
      ...createEmptyPermissionMatrix(),
      audit_logs: { view: true, create: false, edit: false, delete: false, publish: false },
      versions: { view: true, create: false, edit: false, delete: false, publish: false },
      recycle_bin: { view: true, create: false, edit: false, delete: false, publish: false },
      backups: { view: true, create: false, edit: false, delete: false, publish: false },
      feature_flags: { view: true, create: false, edit: false, delete: false, publish: false },
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export const DEFAULT_STUDIO_BUNDLE: StudioContentBundle = {
  customPages: [
    {
      id: 'page-volunteer-drive',
      slug: 'volunteer-drive',
      title: 'Join SZMC Volunteers',
      seoTitle: 'Join Sondhani SZMC Volunteers',
      seoDescription: 'Sign up for campus blood drives, emergency coordination, and humanitarian relief.',
      visibility: 'public',
      isPublished: true,
      updatedAt: '2026-01-01T00:00:00.000Z',
      updatedBy: 'System',
      blocks: [
        {
          id: 'blk-vol-hero',
          type: 'hero',
          label: 'Hero Banner',
          spacing: 'normal',
          surface: 'subtle',
          data: {
            eyebrow: 'Sondhani SZMC Recruitment',
            heading: 'Stand Ready for Every Emergency Call',
            subtitle:
              'Join medical students, interns, and alumni coordinating voluntary blood donation, hospital drives, and free medical camps across Bogura.',
            primaryLabel: 'Submit Volunteer Form',
            primaryTarget: '#form-volunteer-interest',
            secondaryLabel: 'Find Blood Donors',
            secondaryTarget: 'tab:find_blood',
          },
        },
        {
          id: 'blk-vol-stats',
          type: 'stats_strip',
          label: 'Impact Highlights',
          spacing: 'compact',
          surface: 'plain',
          data: {
            items: [
              { value: '24/7', label: 'Hospital Desk Coverage' },
              { value: '100%', label: 'Voluntary & Free Service' },
              { value: '90 Days', label: 'Donor Recovery Tracking' },
              { value: '6+', label: 'Active Relief Programs' },
            ],
          },
        },
        {
          id: 'blk-vol-form',
          type: 'embedded_form',
          label: 'Volunteer Interest Form',
          spacing: 'normal',
          surface: 'plain',
          data: {
            formId: 'form-volunteer-interest',
            anchorId: 'form-volunteer-interest',
          },
        },
      ],
    },
    {
      id: 'page-partner-hospitals',
      slug: 'partner-hospitals',
      title: 'Partner Hospitals & Desks',
      seoTitle: 'Partner Hospitals & Blood Desks — Sondhani SZMC',
      seoDescription: 'Search verified blood banks, partner wards, and emergency coordination contacts around Bogura.',
      visibility: 'public',
      isPublished: true,
      updatedAt: '2026-01-01T00:00:00.000Z',
      updatedBy: 'System',
      blocks: [
        {
          id: 'blk-hosp-hero',
          type: 'hero',
          label: 'Directory Header',
          spacing: 'compact',
          surface: 'subtle',
          data: {
            eyebrow: 'Regional Coordination Directory',
            heading: 'Partner Hospitals & Blood Desks',
            subtitle:
              'Quickly search verified transfusion centers, emergency desks, and coordination contacts across Bogura and North Bengal.',
            primaryLabel: 'Post Blood Request',
            primaryTarget: 'tab:blood_requests',
          },
        },
        {
          id: 'blk-hosp-dir',
          type: 'embedded_directory',
          label: 'Hospitals Directory',
          spacing: 'normal',
          surface: 'plain',
          data: {
            collectionId: 'col-partner-hospitals',
          },
        },
      ],
    },
  ],
  navigation: {
    headerLinks: [
      { id: 'nav-home', label: 'Home', targetType: 'internal_tab', targetValue: 'home', visibleTo: 'all' },
      { id: 'nav-find', label: 'Find Blood', targetType: 'internal_tab', targetValue: 'find_blood', visibleTo: 'all' },
      { id: 'nav-requests', label: 'Requests', targetType: 'internal_tab', targetValue: 'blood_requests', visibleTo: 'all' },
      { id: 'nav-camps', label: 'Camps', targetType: 'internal_tab', targetValue: 'camps', visibleTo: 'all' },
      { id: 'nav-volunteer', label: 'Volunteer', targetType: 'custom_page', targetValue: 'volunteer-drive', visibleTo: 'all' },
      { id: 'nav-hospitals', label: 'Hospitals', targetType: 'custom_page', targetValue: 'partner-hospitals', visibleTo: 'all' },
    ],
    mobileLinks: [
      { id: 'mob-home', label: 'Home', targetType: 'internal_tab', targetValue: 'home', visibleTo: 'all' },
      { id: 'mob-find', label: 'Find Blood', targetType: 'internal_tab', targetValue: 'find_blood', visibleTo: 'all' },
      { id: 'mob-requests', label: 'Requests', targetType: 'internal_tab', targetValue: 'blood_requests', visibleTo: 'all' },
      { id: 'mob-camps', label: 'Camps', targetType: 'internal_tab', targetValue: 'camps', visibleTo: 'all' },
    ],
    footerColumns: [
      {
        id: 'foot-org',
        heading: 'Organization',
        links: [
          { id: 'fl-about', label: 'Who We Are', targetType: 'internal_tab', targetValue: 'about', visibleTo: 'all' },
          { id: 'fl-works', label: 'Our Works', targetType: 'internal_tab', targetValue: 'our_works', visibleTo: 'all' },
          { id: 'fl-leadership', label: 'Committees', targetType: 'internal_tab', targetValue: 'leadership', visibleTo: 'all' },
          { id: 'fl-events', label: 'Events & News', targetType: 'internal_tab', targetValue: 'events_news', visibleTo: 'all' },
        ],
      },
      {
        id: 'foot-services',
        heading: 'Services & Guides',
        links: [
          { id: 'fl-volunteer', label: 'Join Volunteers', targetType: 'custom_page', targetValue: 'volunteer-drive', visibleTo: 'all' },
          { id: 'fl-hospitals', label: 'Partner Hospitals', targetType: 'custom_page', targetValue: 'partner-hospitals', visibleTo: 'all' },
          { id: 'fl-contact', label: 'Contact & Help', targetType: 'internal_tab', targetValue: 'contact', visibleTo: 'all' },
          { id: 'fl-privacy', label: 'Privacy Policy', targetType: 'internal_tab', targetValue: 'privacy', visibleTo: 'all' },
        ],
      },
    ],
  },
  featureFlags: DEFAULT_FEATURE_FLAGS,
  customForms: [
    {
      id: 'form-volunteer-interest',
      slug: 'volunteer-interest',
      title: 'Volunteer & Camp Coordinator Signup',
      description: 'Apply to assist with emergency blood coordination, campus grouping drives, or seasonal relief camps.',
      accessMode: 'public',
      submitLabel: 'Submit Application',
      confirmationMessage: 'Thank you for volunteering with Sondhani SZMC! Our coordinator desk has received your application.',
      isActive: true,
      notifyStaff: true,
      updatedAt: '2026-01-01T00:00:00.000Z',
      fields: [
        { id: 'f-name', type: 'short_text', label: 'Full Name', placeholder: 'e.g., Tanvir Ahmed', required: true },
        { id: 'f-phone', type: 'phone', label: 'Mobile Number', placeholder: '+880 1XXX-XXXXXX', required: true },
        { id: 'f-email', type: 'email', label: 'Email Address', placeholder: 'you@example.com', required: false },
        { id: 'f-blood', type: 'blood_group', label: 'Blood Group', required: false },
        {
          id: 'f-role',
          type: 'dropdown',
          label: 'Preferred Volunteer Team',
          required: true,
          options: ['Emergency Blood Dispatch', 'Campus Blood Grouping Camp', 'Media & Awareness', 'Medical Relief Logistics'],
        },
        { id: 'f-notes', type: 'long_text', label: 'Availability or Notes', placeholder: 'Mention your batch/department or preferred shift times.' },
        { id: 'f-consent', type: 'consent', label: 'I agree to be contacted by the Sondhani SZMC executive desk.', required: true },
      ],
    },
  ],
  customCollections: [
    {
      id: 'col-partner-hospitals',
      slug: 'partner-hospitals',
      title: 'Partner Hospitals & Blood Desks',
      description: 'Verified hospital transfusion units and partner coordination points served by Sondhani SZMC.',
      displayMode: 'card_grid',
      visibility: 'public',
      primaryFieldKey: 'name',
      secondaryFieldKey: 'area',
      updatedAt: '2026-01-01T00:00:00.000Z',
      fields: [
        { id: 'cf-name', key: 'name', label: 'Hospital / Desk Name', type: 'text', searchable: true, required: true },
        { id: 'cf-category', key: 'category', label: 'Facility Type', type: 'tag', filterable: true, options: ['Medical College', 'Blood Bank', 'District Hospital', 'Clinic'] },
        { id: 'cf-area', key: 'area', label: 'Area / District', type: 'text', searchable: true, filterable: true },
        { id: 'cf-phone', key: 'phone', label: 'Desk Hotline', type: 'phone', searchable: true },
        { id: 'cf-open24', key: 'open24', label: '24/7 Emergency Support', type: 'boolean', filterable: true },
        { id: 'cf-notes', key: 'notes', label: 'Coordination Notes', type: 'notes', searchable: true },
      ],
    },
  ],
  scheduledCampaigns: [],
  notificationTemplates: [
    {
      id: 'tpl-emergency-request',
      name: 'Critical Blood Request Alert',
      titleTemplate: 'Urgent {{blood_group}} Needed at {{hospital}}',
      bodyTemplate: 'Patient requires {{units}} unit(s) of {{blood_group}} at {{hospital}}. Contact coordinator desk immediately.',
      type: 'emergency',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'tpl-form-received',
      name: 'New Form Submission Alert',
      titleTemplate: 'New Submission: {{form_title}}',
      bodyTemplate: '{{submitter}} just submitted {{form_title}}. Review details in the Forms Submission Inbox.',
      type: 'system',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  automationRules: [
    {
      id: 'rule-form-inbox',
      name: 'Notify Staff on Form Submission',
      triggerEvent: 'form_submitted',
      enabled: true,
      templateId: 'tpl-form-received',
      channel: 'admin_inbox',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  homepageSectionOrder: [...DEFAULT_HOMEPAGE_SECTION_ORDER],
  hiddenHomepageSections: [],
  inlineOverrides: {},
};

export const INITIAL_COLLECTION_ITEMS = [
  {
    id: 'ci-szmch-main',
    collectionId: 'col-partner-hospitals',
    orderIndex: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    data: {
      name: 'Shaheed Ziaur Rahman Medical College Hospital',
      category: 'Medical College',
      area: 'Silimpur, Bogura',
      phone: '+880 51-69955',
      open24: true,
      notes: 'Primary transfusion center and Sondhani SZMC unit emergency coordination room.',
    },
  },
  {
    id: 'ci-bogura-sadar',
    collectionId: 'col-partner-hospitals',
    orderIndex: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
    data: {
      name: 'Mohammad Ali Hospital (District Hospital)',
      category: 'District Hospital',
      area: 'Sherpur Road, Bogura',
      phone: '+880 51-66122',
      open24: true,
      notes: 'Coordinates surgical and obstetric blood requests through SZMC on-call volunteers.',
    },
  },
  {
    id: 'ci-red-crescent',
    collectionId: 'col-partner-hospitals',
    orderIndex: 2,
    createdAt: '2026-01-01T00:00:00.000Z',
    data: {
      name: 'Bogura Red Crescent Blood Center',
      category: 'Blood Bank',
      area: 'Satmatha, Bogura',
      phone: '+880 1711-000000',
      open24: false,
      notes: 'Cross-matching backup and screening support for rare blood groups.',
    },
  },
];

export const BLOCK_TEMPLATES: Array<{
  type: PageBlockType;
  title: string;
  description: string;
  createDefault: () => PageBlockItem;
}> = [
  {
    type: 'hero',
    title: 'Hero Banner',
    description: 'Large title, subtitle, and up to two call-to-action buttons.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'hero',
      label: 'Hero Banner',
      spacing: 'normal',
      surface: 'subtle',
      data: {
        eyebrow: 'Sondhani SZMC',
        heading: 'Add Your Compelling Headline Here',
        subtitle: 'Summarize the purpose of this page or campaign clearly in one or two sentences.',
        primaryLabel: 'Take Action',
        primaryTarget: 'tab:blood_requests',
        secondaryLabel: 'Learn More',
        secondaryTarget: 'tab:about',
      },
    }),
  },
  {
    type: 'rich_text',
    title: 'Text Section',
    description: 'Clean editorial heading with structured paragraphs.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'rich_text',
      label: 'Text Section',
      spacing: 'normal',
      surface: 'plain',
      data: {
        heading: 'Section Heading',
        body: 'Write your story, guidelines, or announcement here. Use blank lines to separate paragraphs cleanly.',
      },
    }),
  },
  {
    type: 'stats_strip',
    title: 'Key Metrics Row',
    description: 'Four aligned tabular highlight numbers with labels.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'stats_strip',
      label: 'Key Metrics Row',
      spacing: 'compact',
      surface: 'subtle',
      data: {
        items: [
          { value: '1,200+', label: 'Active Donors' },
          { value: '24/7', label: 'Emergency Response' },
          { value: '100%', label: 'Free Coordination' },
          { value: '90 Days', label: 'Safe Recovery Gap' },
        ],
      },
    }),
  },
  {
    type: 'card_grid',
    title: 'Feature Cards Grid',
    description: 'Responsive 3-column grid of highlights or programs.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'card_grid',
      label: 'Feature Cards',
      spacing: 'normal',
      surface: 'plain',
      data: {
        heading: 'Program Highlights',
        cards: [
          { title: 'Rapid Matching', description: 'Connects patients with eligible nearby donors quickly.' },
          { title: 'Safe Screening', description: 'Promotes standard hospital cross-matching and recovery safety.' },
          { title: 'Community Care', description: 'Free medical camps, vaccines, and winter humanitarian drives.' },
        ],
      },
    }),
  },
  {
    type: 'media_split',
    title: 'Image + Text Split',
    description: 'Side-by-side editorial photo and descriptive callout.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'media_split',
      label: 'Image + Text Split',
      spacing: 'normal',
      surface: 'plain',
      data: {
        heading: 'Serving Patients Together',
        body: 'Describe your initiative, camp impact, or medical team alongside a photo.',
        imageUrl: '',
        imageAlt: 'Sondhani SZMC community photo',
        imagePosition: 'right',
        ctaLabel: 'Explore Works',
        ctaTarget: 'tab:our_works',
      },
    }),
  },
  {
    type: 'faq_accordion',
    title: 'FAQ Accordion',
    description: 'Expandable question-and-answer list for visitors.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'faq_accordion',
      label: 'FAQ Accordion',
      spacing: 'normal',
      surface: 'plain',
      data: {
        heading: 'Frequently Asked Questions',
        items: [
          { q: 'Who can participate?', a: 'Any healthy volunteer or SZMC student aged 18–60.' },
          { q: 'Is there any fee?', a: 'No. All Sondhani coordination services are completely free.' },
        ],
      },
    }),
  },
  {
    type: 'timeline',
    title: 'Step Timeline',
    description: 'Numbered milestones or process steps.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'timeline',
      label: 'Step Timeline',
      spacing: 'normal',
      surface: 'plain',
      data: {
        heading: 'How It Works',
        steps: [
          { num: '01', title: 'Register', desc: 'Complete your donor or volunteer profile.' },
          { num: '02', title: 'Verify', desc: 'SZMC coordinators verify eligibility and details.' },
          { num: '03', title: 'Participate', desc: 'Respond to emergency requests or campus drives.' },
        ],
      },
    }),
  },
  {
    type: 'cta_banner',
    title: 'Call-to-Action Banner',
    description: 'Focused conversion band prompting immediate action.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'cta_banner',
      label: 'CTA Banner',
      spacing: 'compact',
      surface: 'accent',
      data: {
        heading: 'Ready to Save a Life?',
        subtitle: 'Post an emergency request or register as a verified voluntary donor.',
        buttonLabel: 'Get Started',
        buttonTarget: 'tab:find_blood',
      },
    }),
  },
  {
    type: 'embedded_form',
    title: 'Embedded Custom Form',
    description: 'Place any form from the Forms Builder directly on this page.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'embedded_form',
      label: 'Embedded Form',
      spacing: 'normal',
      surface: 'plain',
      data: { formId: 'form-volunteer-interest' },
    }),
  },
  {
    type: 'embedded_directory',
    title: 'Embedded Searchable Directory',
    description: 'Embed any custom data list or directory with live search.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'embedded_directory',
      label: 'Embedded Directory',
      spacing: 'normal',
      surface: 'plain',
      data: { collectionId: 'col-partner-hospitals' },
    }),
  },
  {
    type: 'spacer_divider',
    title: 'Spacer / Divider',
    description: 'Adds clean breathing room or a subtle horizontal hairline.',
    createDefault: () => ({
      id: `blk-${Date.now()}`,
      type: 'spacer_divider',
      label: 'Divider',
      spacing: 'compact',
      surface: 'plain',
      data: { showLine: true },
    }),
  },
];

export function createDefaultStudioFullState(): StudioFullState {
  const now = new Date().toISOString();
  return {
    draft: structuredClone(DEFAULT_STUDIO_BUNDLE),
    published: structuredClone(DEFAULT_STUDIO_BUNDLE),
    hasUnpublishedChanges: false,
    publishedVersionNumber: 1,
    draftUpdatedAt: now,
    draftUpdatedBy: 'System',
    versions: [
      {
        id: 'ver-initial-1',
        versionNumber: 1,
        note: 'Initial Studio baseline snapshot',
        authorEmail: 'system',
        createdAt: now,
        summary: '2 pages · 1 form · 1 directory · 14 module toggles',
        bundle: structuredClone(DEFAULT_STUDIO_BUNDLE),
      },
    ],
    submissions: [],
    collectionItems: structuredClone(INITIAL_COLLECTION_ITEMS),
    recycleBin: [],
    mediaAssets: [],
    permissionProfiles: structuredClone(DEFAULT_PERMISSION_PROFILES),
    userPermissionAssignments: [],
    auditDiffs: [],
  };
}
