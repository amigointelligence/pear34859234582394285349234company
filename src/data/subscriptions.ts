export interface SubscriptionPlan {
  id: string
  name: string
  badge?: string
  monthlyPriceCents: number
  annualPriceCents: number
  description: string
  features: string[]
  popular?: boolean
  storage?: string
  usersCount?: string
}

export interface ServiceSubscription {
  id: string
  name: string
  tagline: string
  category: 'Bundle' | 'Entertainment' | 'Cloud & Productivity' | 'Support & Security'
  description: string
  iconName: 'Layers' | 'Music' | 'Tv' | 'Cloud' | 'Headphones' | 'Newspaper' | 'BookOpen' | 'Mail' | 'ShieldCheck'
  image: string
  accentColor: string
  trialDays: number
  bundledInPearOne?: boolean
  plans: SubscriptionPlan[]
  highlights: string[]
  specs: { label: string; value: string }[]
  faqs: { q: string; a: string }[]
}

export const services: ServiceSubscription[] = [
  {
    id: 'pear-one',
    name: 'Pear One',
    tagline: 'The ultimate entertainment and storage bundle.',
    category: 'Bundle',
    description: 'Get Pear Music, PearTV+, PearPodcasts+, PearNews+, PearBooks+, and PearCloud storage in a single monthly or annual plan. Save up to $35 every month compared to individual subscriptions.',
    iconName: 'Layers',
    image: '/img/pear/65903d723796.png',
    accentColor: '#0071e3',
    trialDays: 30,
    highlights: [
      'Six premier Pear services bundled in one simple subscription',
      'Share with up to five other people with Family and Premier plans',
      'Private accounts and libraries for each member',
      'Massive PearCloud storage with Private Relay and End-to-End Encryption',
      'Seamless integration across all Pear devices with pearOS',
    ],
    specs: [
      { label: 'Services Included', value: 'Pear Music, PearTV+, PearPodcasts+, PearNews+, PearBooks+, PearCloud' },
      { label: 'Free Trial', value: '30 days for new subscribers' },
      { label: 'Family Sharing', value: 'Up to 6 family members on Family & Premier plans' },
      { label: 'Device Support', value: 'PearPhone, PearPad, PearBook, Pear TV, and Web' },
    ],
    plans: [
      {
        id: 'individual',
        name: 'Individual',
        monthlyPriceCents: 1995,
        annualPriceCents: 19900,
        storage: '50GB',
        usersCount: '1 account',
        description: 'Perfect for enjoying all Pear entertainment and personal cloud storage on your own.',
        features: [
          'Pear Music (100M+ songs, Lossless, Spatial Audio)',
          'PearTV+ (Award-winning Pear Originals & 4K films)',
          'PearPodcasts+ (Ad-free subscriber listening & bonus shows)',
          'PearNews+ (300+ magazines and daily news publications)',
          'PearBooks+ (Curated library with audiobooks & eBooks)',
          '50GB PearCloud storage with Private Relay',
          '30-day free trial included',
        ],
      },
      {
        id: 'family',
        name: 'Family',
        popular: true,
        badge: 'Most Popular',
        monthlyPriceCents: 2595,
        annualPriceCents: 25900,
        storage: '200GB',
        usersCount: 'Up to 6 accounts',
        description: 'Share all six services with up to five family members with completely private profiles.',
        features: [
          'Full access to all 6 premier Pear services',
          'Share with up to 5 other family members (6 total)',
          'Each person gets their own private account and recommendations',
          '200GB shared PearCloud storage with private file isolation',
          'Family screen time & parental control management',
          'Compatible with all Pear devices in the household',
          '30-day free trial included',
        ],
      },
      {
        id: 'premier',
        name: 'Premier',
        badge: 'Best Value',
        monthlyPriceCents: 3795,
        annualPriceCents: 37900,
        storage: '2TB',
        usersCount: 'Up to 6 accounts',
        description: 'The definitive Pear experience with 2TB cloud storage, UPSMail Pro, and VIP priority support.',
        features: [
          'Everything in Family plus massive 2TB PearCloud storage',
          'UPSMail Pro business email with custom domains',
          'Unlimited HomeKit Secure Video storage',
          'PearCare VIP 24/7 priority concierge tech support',
          'Share with up to 5 other family members (6 total)',
          '4K HDR Dolby Vision & Lossless 24-bit Hi-Res audio everywhere',
          '30-day free trial included',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is Pear One?',
        a: 'Pear One is an all-in-one subscription that bundles up to six Pear services into one simple plan. It is the easiest way to get your favourite Pear entertainment services and cloud storage for less.',
      },
      {
        q: 'Can I share with family?',
        a: 'Yes! The Family and Premier plans allow you to share access with up to five family members (six total). Everyone has their own private Pear Account, personal libraries, and private storage.',
      },
      {
        q: 'What happens to my existing subscriptions?',
        a: 'When you sign up for Pear One, any overlapping active subscriptions (such as Pear Music or PearCloud) are automatically credited and rolled into your single Pear One bill.',
      },
    ],
  },
  {
    id: 'pear-music',
    name: 'Pear Music',
    tagline: '100 million songs. Zero ads. Spatial Audio with Dolby Atmos.',
    category: 'Entertainment',
    description: 'Immerse yourself in over 100 million songs in high-resolution lossless audio. Sing along with real-time lyrics, discover human-curated playlists, and download tracks for offline listening.',
    iconName: 'Music',
    image: '/img/pear/e04bfe729967.png',
    accentColor: '#ff3131',
    trialDays: 30,
    bundledInPearOne: true,
    highlights: [
      'Lossless audio up to 24-bit/192kHz across the entire catalog',
      'Spatial Audio with dynamic head tracking on AirBuds and PearPod',
      'Over 100 million songs, entirely ad-free',
      'Real-time synchronized lyrics with karaoke sing mode',
      'Listen offline without Wi-Fi or cellular connection',
    ],
    specs: [
      { label: 'Audio Quality', value: 'Lossless (24-bit/48kHz) and Hi-Res Lossless (up to 24-bit/192kHz)' },
      { label: 'Surround Format', value: 'Spatial Audio with Dolby Atmos' },
      { label: 'Catalog Size', value: '100+ million songs and music videos' },
      { label: 'Offline Mode', value: 'Unlimited downloads across up to 10 authorized devices' },
    ],
    plans: [
      {
        id: 'student',
        name: 'Student',
        badge: 'Student Discount',
        monthlyPriceCents: 599,
        annualPriceCents: 5900,
        usersCount: '1 student',
        description: 'Full Pear Music features at an exclusive rate for university and college students.',
        features: [
          'Over 100 million songs in full Lossless & Spatial Audio',
          'Includes free access to PearTV+ during enrollment',
          'Zero ads and unlimited offline downloads',
          'Siri & ChatNeo voice control across all devices',
        ],
      },
      {
        id: 'individual',
        name: 'Individual',
        popular: true,
        monthlyPriceCents: 1099,
        annualPriceCents: 10900,
        usersCount: '1 account',
        description: 'Complete ad-free listening across your phone, computer, watch, car, and home audio.',
        features: [
          'Full catalog of 100M+ songs with zero interruptions',
          'Studio-quality Lossless and Hi-Res Lossless audio',
          'Spatial Audio with Dolby Atmos',
          'Synchronized lyrics and Pear Music Sing',
          'Download up to 100,000 songs to your library',
          'Listen on all your Pear devices and on the Web',
        ],
      },
      {
        id: 'family',
        name: 'Family',
        monthlyPriceCents: 1699,
        annualPriceCents: 16900,
        usersCount: 'Up to 6 accounts',
        description: 'Unlimited music for up to 6 people with personalized libraries for every family member.',
        features: [
          'Unlimited access for up to 6 family members',
          'Individual music libraries and personalized recommendations',
          'Simultaneous streaming across all household devices',
          'Full parental controls and clean song filtering',
          'Shared family collaborative playlists',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Pear Music support lossless audio on all devices?',
        a: 'Yes, lossless and hi-res audio streaming are included with every plan at no extra charge. You can listen on PearPhone, PearPad, PearBook, and Pear TV.',
      },
      {
        q: 'Can I keep my music downloaded offline?',
        a: 'Yes! You can download as many songs, albums, and playlists as your device storage permits for listening on flights, commutes, or off-grid trips.',
      },
    ],
  },
  {
    id: 'peartv',
    name: 'PearTV+',
    tagline: 'Award-winning original stories from cinema’s greatest minds.',
    category: 'Entertainment',
    description: 'Watch critically acclaimed Pear Original series, blockbuster feature films, groundbreaking documentaries, and family entertainment in pristine 4K HDR with Spatial Audio.',
    iconName: 'Tv',
    image: '/img/pear/peartv-service.svg',
    accentColor: '#111113',
    trialDays: 7,
    bundledInPearOne: true,
    highlights: [
      'New Pear Originals premiering every month',
      'Pristine 4K HDR, Dolby Vision, and Dolby Atmos audio',
      'Always 100% ad-free streaming',
      'Download shows to your PearPhone or PearPad to watch anywhere',
      'Watch on the Pear TV app across smart TVs, gaming consoles, and web',
    ],
    specs: [
      { label: 'Video Quality', value: '4K Ultra HD, Dolby Vision, HDR10+' },
      { label: 'Audio Quality', value: 'Dolby Atmos and Spatial Audio' },
      { label: 'Ads', value: 'Zero ads, ever' },
      { label: 'Simultaneous Streams', value: 'Up to 6 concurrent streams per family' },
    ],
    plans: [
      {
        id: 'individual',
        name: 'Standard',
        popular: true,
        monthlyPriceCents: 999,
        annualPriceCents: 9900,
        usersCount: '1 account',
        description: 'Unlimited access to all Pear Originals on your personal screens and television.',
        features: [
          'Unlimited streaming of all Pear Original series and movies',
          '4K HDR, Dolby Vision, and Dolby Atmos support',
          'Download to watch offline on PearPhone, PearPad, and PearBook',
          'Zero ads and full 4K library access',
          '7-day free trial for new subscribers',
        ],
      },
      {
        id: 'family',
        name: 'Family',
        monthlyPriceCents: 1499,
        annualPriceCents: 14900,
        usersCount: 'Up to 6 accounts',
        description: 'Stream on multiple screens at once with separate profiles and watchlists for everyone.',
        features: [
          'Everything in Standard with up to 6 individual family profiles',
          'Simultaneous 4K streaming across all household TVs and screens',
          'Kid-safe profiles with content ratings and PIN protection',
          'Up to 15% discount when billed annually',
        ],
      },
    ],
    faqs: [
      {
        q: 'Where can I watch PearTV+?',
        a: 'You can watch on the Pear TV app across Pear devices, smart TVs, Apple TV, Roku, Fire TV, PlayStation, Xbox, and directly on the web.',
      },
      {
        q: 'Is there a free trial?',
        a: 'Yes, every new subscriber gets a 7-day free trial. If you purchase an eligible Pear hardware device, you also receive 3 months of PearTV+ included.',
      },
    ],
  },
  {
    id: 'pearcloud',
    name: 'PearCloud Go',
    tagline: 'Your photos, files, and backups securely synced across all devices.',
    category: 'Cloud & Productivity',
    description: 'Keep your photos, documents, notes, and full device backups secure and automatically updated across all your Pear devices. Built from the ground up with zero-knowledge end-to-end encryption.',
    iconName: 'Cloud',
    image: '/img/pear/86a1faed1e50.png',
    accentColor: '#38b6ff',
    trialDays: 30,
    bundledInPearOne: true,
    highlights: [
      'Automatic seamless backup for PearPhone, PearPad, and PearBook',
      'PearCloud Private Relay to protect your web browsing privacy',
      'Hide My Email: generate unique random email addresses instantly',
      'Custom Email Domain support for family and personal branding',
      'HomeKit Secure Video encrypted camera recording',
    ],
    specs: [
      { label: 'Encryption', value: 'End-to-end encryption with Advanced Data Protection' },
      { label: 'Privacy Tools', value: 'Private Relay, Hide My Email, Custom Domain' },
      { label: 'Backup Engine', value: 'Full nightly device backup over Wi-Fi' },
      { label: 'Sharing', value: 'Shared storage quota with Family Sharing' },
    ],
    plans: [
      {
        id: '50gb',
        name: '50 GB',
        monthlyPriceCents: 99,
        annualPriceCents: 999,
        storage: '50GB',
        description: 'Essential extra storage for photos, documents, and complete device backups.',
        features: [
          '50GB secure cloud storage',
          'PearCloud Private Relay web privacy',
          'Hide My Email burner aliases',
          'Custom email domain support',
          'Single HomeKit Secure Video camera',
        ],
      },
      {
        id: '200gb',
        name: '200 GB',
        popular: true,
        badge: 'Most Popular',
        monthlyPriceCents: 299,
        annualPriceCents: 2999,
        storage: '200GB',
        usersCount: 'Family eligible',
        description: 'Generous storage to share with your family for high-resolution photo libraries.',
        features: [
          '200GB secure cloud storage',
          'Share storage quota with up to 5 family members',
          'Private Relay & Hide My Email for everyone',
          'Up to 5 HomeKit Secure Video cameras',
          'Seamless full backup for all family devices',
        ],
      },
      {
        id: '2tb',
        name: '2 TB',
        badge: 'Pro Capacity',
        monthlyPriceCents: 999,
        annualPriceCents: 9999,
        storage: '2TB',
        usersCount: 'Family eligible',
        description: 'Huge capacity for 4K video shooters, creative libraries, and full-resolution raw photos.',
        features: [
          '2TB (2,000GB) expansive cloud storage',
          'Share with up to 5 family members',
          'Unlimited HomeKit Secure Video cameras',
          'Raw file sync and professional video project backup',
          'All PearCloud privacy features included',
        ],
      },
      {
        id: '6tb',
        name: '6 TB Enterprise',
        monthlyPriceCents: 2999,
        annualPriceCents: 29900,
        storage: '6TB',
        usersCount: 'Power Users & Teams',
        description: 'Maximum capacity designed for creative studios, professional workflows, and archival data.',
        features: [
          '6TB enterprise cloud storage',
          'Unlimited family or studio team sharing',
          'Priority bandwidth and accelerated upload speeds',
          'Unlimited encrypted security cameras',
          'Dedicated enterprise backup retention history',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can anyone else see my files in PearCloud?',
        a: 'No. With Advanced Data Protection enabled, your photos, backups, and notes are secured with end-to-end encryption. Not even Pear can access your data.',
      },
      {
        q: 'Can I share the 200GB or 2TB plan with family?',
        a: 'Yes! When you share with Family Sharing, each person uses the shared pool of storage, but everyone’s files, photos, and messages remain completely private to them.',
      },
    ],
  },
  {
    id: 'pearpodcasts',
    name: 'PearPodcasts+',
    tagline: 'Ad-free listening, bonus episodes, and early access to the world’s top shows.',
    category: 'Entertainment',
    description: 'Experience premium podcast channels from top creators and newsrooms. Enjoy ad-free listening, subscriber-only bonus episodes, archive access, and early premieres.',
    iconName: 'Headphones',
    image: '/img/pear/6df5663264e8.png',
    accentColor: '#8c52ff',
    trialDays: 14,
    bundledInPearOne: true,
    highlights: [
      'Zero ads on thousands of subscriber-only channels',
      'Exclusive bonus episodes, extended cuts, and insider commentary',
      'Early access to newly released series before the general public',
      'Auto-download to PearPhone and PearPad for offline listening',
      'Smart chapter navigation and interactive transcripts',
    ],
    specs: [
      { label: 'Audio Streaming', value: 'High-bitrate AAC, optimized voice clarity' },
      { label: 'Transcripts', value: 'Synchronized live interactive transcripts' },
      { label: 'Offline Listening', value: 'Automated background episode downloads' },
      { label: 'CarPlay / PearPlay', value: 'Seamless in-car voice dashboard integration' },
    ],
    plans: [
      {
        id: 'individual',
        name: 'Individual',
        popular: true,
        monthlyPriceCents: 499,
        annualPriceCents: 4900,
        usersCount: '1 account',
        description: 'Ad-free listening and exclusive bonus tracks across your favourite podcast channels.',
        features: [
          'Ad-free listening across all subscriber shows',
          'Exclusive subscriber bonus tracks and uncut editions',
          'Early access to weekly premieres',
          'Offline download sync across all devices',
          '14-day free trial included',
        ],
      },
      {
        id: 'family',
        name: 'Family',
        monthlyPriceCents: 799,
        annualPriceCents: 7900,
        usersCount: 'Up to 6 accounts',
        description: 'Share premium podcast channels with up to 5 family members with individual queues.',
        features: [
          'All Individual benefits for up to 6 family members',
          'Separate listening queues, histories, and bookmarks',
          'Family-friendly curated audio channels',
          'Save over 15% with annual billing',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do I need a subscription to listen to free podcasts?',
        a: 'No, the standard PearPodcasts app offers millions of free shows. PearPodcasts+ unlocks premium ad-free versions, bonus episodes, and subscriber-exclusive channels.',
      },
    ],
  },
  {
    id: 'pearnews',
    name: 'PearNews+',
    tagline: 'Over 300 world-class magazines, newspapers, and curated audio stories.',
    category: 'Entertainment',
    description: 'Unlock full digital access to hundreds of leading newspapers and premier magazines. Read cover-to-cover issues, listen to professionally narrated audio articles, and track live updates.',
    iconName: 'Newspaper',
    image: '/img/pear/7a6a5be46cdb.png',
    accentColor: '#ff5757',
    trialDays: 30,
    bundledInPearOne: true,
    highlights: [
      'Unrestricted digital access to leading national and international newspapers',
      'Full cover-to-cover digital magazine issues with stunning layouts',
      'Professionally narrated audio stories for your morning commute',
      'Offline reading with automatic background issue downloads',
      'Customized topic alerts and zero advertising trackers',
    ],
    specs: [
      { label: 'Publications', value: '300+ major newspapers and premium magazines' },
      { label: 'Audio Narration', value: 'Daily curated audio stories read by voice talent' },
      { label: 'Offline Access', value: 'Download issues to read anywhere' },
      { label: 'Family Sharing', value: 'Share with up to 5 family members' },
    ],
    plans: [
      {
        id: 'individual',
        name: 'Individual',
        popular: true,
        monthlyPriceCents: 1299,
        annualPriceCents: 12900,
        usersCount: '1 account',
        description: 'Unlimited journalism, magazines, and narrated audio stories on all your devices.',
        features: [
          'Access to 300+ magazines and major newspaper paywalls',
          'Narrated audio articles for listening on the go',
          'Cover-to-cover digital magazine archive',
          'Customizable My News feed and breaking alerts',
          '30-day free trial included',
        ],
      },
      {
        id: 'family',
        name: 'Family',
        monthlyPriceCents: 1799,
        annualPriceCents: 17900,
        usersCount: 'Up to 6 accounts',
        description: 'Full reading access for your entire household with individual reading feeds.',
        features: [
          'Share with up to 5 family members (6 total accounts)',
          'Independent reading lists and customized topics for everyone',
          'Parental filters and curated student reading feeds',
          'Save over $35 annually with yearly payment',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does PearNews+ bypass paywalls for member publications?',
        a: 'Yes, PearNews+ gives you full subscriber access to included publications without needing separate individual website paywall subscriptions.',
      },
    ],
  },
  {
    id: 'pearbooks',
    name: 'PearBooks+',
    tagline: 'Unlimited listening and reading across millions of titles.',
    category: 'Entertainment',
    description: 'Dive into bestselling eBooks and captivating audiobooks in one place. Switch seamlessly between reading on your PearPad and listening on your AirBuds with WhisperSync.',
    iconName: 'BookOpen',
    image: '/img/pear/218cad33d216.png',
    accentColor: '#ff914d',
    trialDays: 14,
    bundledInPearOne: true,
    highlights: [
      'Unlimited reading across a catalog of over 1 million titles',
      'WhisperSync: switch between reading and listening without losing your place',
      'Two monthly premium audiobook credits that never expire',
      'Custom typographic controls, dark mode reading, and note export',
      'Illustrated children’s book interactive read-along modes',
    ],
    specs: [
      { label: 'Catalog', value: '1,000,000+ eBooks and 200,000+ audiobooks' },
      { label: 'Sync Technology', value: 'Instant WhisperSync cross-device playback' },
      { label: 'Audio Formats', value: 'Crystal-clear speech narration and spatial sound' },
      { label: 'Credits', value: 'Monthly credits carry over for up to 12 months' },
    ],
    plans: [
      {
        id: 'individual',
        name: 'Individual',
        popular: true,
        monthlyPriceCents: 999,
        annualPriceCents: 9900,
        usersCount: '1 account',
        description: 'Unlimited access to the curated PearBooks library plus 2 audiobook credits every month.',
        features: [
          'Unlimited reading in the PearBooks Plus catalog',
          '2 premium bestseller audiobook credits every month',
          'WhisperSync audio/text position synchronization',
          'Offline reading and listening on all devices',
          '14-day free trial included',
        ],
      },
      {
        id: 'family',
        name: 'Family',
        monthlyPriceCents: 1499,
        annualPriceCents: 14900,
        usersCount: 'Up to 6 accounts',
        description: 'Reading and listening enjoyment for up to 6 family members with 4 credits monthly.',
        features: [
          'Share with up to 5 family members (6 accounts total)',
          '4 premium audiobook credits every month',
          'Kids and Young Adult dedicated safe libraries',
          'Independent bookmarks, reading streaks, and highlights',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do unused audiobook credits expire?',
        a: 'No, unused credits roll over every month and remain valid for up to 12 months as long as your subscription is active.',
      },
    ],
  },
  {
    id: 'upsmail',
    name: 'UPSMail Business',
    tagline: 'Encrypted, professional email infrastructure built for teams and organizations.',
    category: 'Cloud & Productivity',
    description: 'Deploy private, zero-tracking email servers on your custom domain. Engineered with quantum-resistant encryption, zero advertising surveillance, and lightning-fast pearOS sync.',
    iconName: 'Mail',
    image: '/img/pear/fe29e119e8fb.png',
    accentColor: '#38b6ff',
    trialDays: 14,
    highlights: [
      'Custom domain support with automated DNS configuration',
      'Zero advertising algorithms, tracking pixels blocked automatically',
      'Unlimited email aliases and temporary forwarding addresses',
      'Team shared inboxes, centralized admin console, and audit logs',
      'Seamless pearOS Mail integration with ChatNeo intelligent drafting',
    ],
    specs: [
      { label: 'Security', value: 'End-to-End PGP & Quantum-Resistant Encryption' },
      { label: 'Storage', value: 'Dedicated mailbox quota per team seat' },
      { label: 'Domain Hosting', value: 'Custom domains with SPF, DKIM, and DMARC auto-setup' },
      { label: 'SLA', value: '99.99% guaranteed enterprise uptime' },
    ],
    plans: [
      {
        id: 'starter',
        name: 'Business Starter',
        monthlyPriceCents: 2999,
        annualPriceCents: 29900,
        usersCount: 'Up to 10 mailboxes',
        description: 'Ideal for small businesses, agencies, and independent creators.',
        features: [
          'Up to 10 professional team mailboxes',
          '100GB secure mailbox storage per user',
          'Up to 3 custom business domains',
          'Automatic tracking pixel blocking',
          'ChatNeo smart email assistance integration',
          'Standard priority email and chat support',
        ],
      },
      {
        id: 'pro',
        name: 'Business Pro',
        popular: true,
        badge: 'Enterprise Grade',
        monthlyPriceCents: 5999,
        annualPriceCents: 59900,
        usersCount: 'Unlimited mailboxes',
        description: 'Comprehensive enterprise email infrastructure for scaling companies.',
        features: [
          'Unlimited professional team mailboxes',
          '1TB ultra-fast mailbox storage per seat',
          'Unlimited custom business domains & subdomains',
          'Advanced audit trails and compliance retention',
          '24/7 dedicated enterprise phone concierge support',
          '99.99% uptime enterprise SLA',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can I use my existing domain name?',
        a: 'Yes, you can easily connect your existing domains from any registrar with one-click DNS record verification.',
      },
    ],
  },
  {
    id: 'pearcare',
    name: 'PearCare+ Protection',
    tagline: 'Continuous hardware protection, unlimited repairs, and 24/7 priority support.',
    category: 'Support & Security',
    description: 'Keep your Pear investments safeguarded against accidental drops, spills, and hardware failures. Enjoy unlimited incident repairs with zero service fee deductible on eligible screen repairs.',
    iconName: 'ShieldCheck',
    image: '/img/pear/pearcare-service.svg',
    accentColor: '#1d8e3e',
    trialDays: 0,
    highlights: [
      'Unlimited repairs for accidental damage from handling',
      'Express replacement service: get a replacement device shipped before sending yours in',
      'Same-day screen and glass repairs at official Pear Stores',
      'Battery health guarantee: free replacement if capacity drops below 80%',
      '24/7 direct priority access to Pear technical experts',
    ],
    specs: [
      { label: 'Repair Coverage', value: 'Unlimited accidental damage incidents' },
      { label: 'Battery Coverage', value: '100% covered if health falls below 80%' },
      { label: 'Support Access', value: '24/7 direct priority chat and phone support' },
      { label: 'Turnaround Time', value: 'Same-day at Pear Stores, overnight express courier' },
    ],
    plans: [
      {
        id: 'single',
        name: 'Single Device Protection',
        monthlyPriceCents: 999,
        annualPriceCents: 9900,
        usersCount: '1 Pear device',
        description: 'Continuous month-to-month coverage for your primary Pear device.',
        features: [
          'Unlimited accidental damage repairs',
          'Same-day screen repairs at authorized service centers',
          'Battery health coverage guarantee',
          '24/7 priority technical support',
          'Cancel anytime without penalty',
        ],
      },
      {
        id: 'unlimited',
        name: 'PearCare One (All Devices)',
        popular: true,
        badge: 'Whole Household',
        monthlyPriceCents: 1999,
        annualPriceCents: 19900,
        usersCount: 'All account devices',
        description: 'Universal coverage protecting every Pear device registered to your Pear Account.',
        features: [
          'Protects all PearPhones, PearPads, PearBooks, and PearPods on your account',
          'Unlimited accidental damage incidents for all covered devices',
          'Express replacement device delivery',
          'Priority VIP queue for Genius Bar and online support',
          'Includes accidental loss & theft assistance',
        ],
      },
    ],
    faqs: [
      {
        q: 'When does coverage begin?',
        a: 'Coverage begins immediately upon subscribing. There is no waiting period for accidental damage claims.',
      },
    ],
  },
]

export function getAllServices(): ServiceSubscription[] {
  return services
}

export function getService(id: string): ServiceSubscription | undefined {
  return services.find((s) => s.id === id)
}

export function formatPriceCents(cents: number): string {
  return '$' + (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)
}

export function calculateAnnualDiscount(monthlyCents: number, annualCents: number): number {
  const yearlyIfMonthly = monthlyCents * 12
  const savings = yearlyIfMonthly - annualCents
  if (savings <= 0) return 0
  return Math.round((savings / yearlyIfMonthly) * 100)
}
