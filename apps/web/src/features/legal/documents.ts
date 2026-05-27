export const legalDocuments = [
  {
    slug: "terms",
    title: "Terms of Service",
    summary: "Commercial terms for workspace usage, generated assets, collaboration, billing, and acceptable platform operation.",
    sections: [
      {
        heading: "Service access",
        body: "Auric provides QR generation, dynamic redirects, analytics, collaboration, exports, developer APIs, and related infrastructure subject to plan limits and security controls.",
      },
      {
        heading: "Customer content",
        body: "Customers remain responsible for destinations, uploaded assets, campaign copy, public profiles, and template marketplace submissions.",
      },
      {
        heading: "Availability",
        body: "Production plans are designed for resilient delivery through edge redirects, cached assets, queue-backed analytics, and operational monitoring.",
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary: "Data processing disclosures for accounts, scans, analytics, device metadata, consent choices, and support operations.",
    sections: [
      {
        heading: "Data categories",
        body: "Auric processes account data, workspace membership, billing references, campaign metadata, scan events, device signals, and consent records.",
      },
      {
        heading: "Scan analytics",
        body: "Scan data is aggregated for campaign performance, fraud detection, abuse prevention, and customer reporting with retention controls per plan.",
      },
      {
        heading: "Rights",
        body: "Users can request export, deletion, correction, restriction, and objection workflows through privacy settings or support channels.",
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    summary: "Granular consent terms for essential, analytics, marketing, and preference storage.",
    sections: [
      {
        heading: "Essential storage",
        body: "Essential cookies maintain authentication, security, language preferences, and consent state.",
      },
      {
        heading: "Analytics consent",
        body: "Analytics events are collected only when the workspace or visitor consent state permits measurement.",
      },
      {
        heading: "Marketing consent",
        body: "Retargeting pixels for Meta, TikTok, Google Ads, and LinkedIn require opt-in consent before activation.",
      },
    ],
  },
  {
    slug: "gdpr",
    title: "GDPR Compliance",
    summary: "European privacy controls for lawful basis, processors, retention, transfers, and data subject rights.",
    sections: [
      {
        heading: "Lawful basis",
        body: "Auric supports contract, legitimate interest, legal obligation, and consent-based processing paths depending on the workflow.",
      },
      {
        heading: "Data export",
        body: "Workspace exports include QR definitions, dynamic rule history, scan aggregates, consent logs, and audit events.",
      },
      {
        heading: "Deletion",
        body: "Account deletion initiates staged removal from primary systems, backups, event stores, and third-party processors where applicable.",
      },
    ],
  },
  {
    slug: "dpa",
    title: "Data Processing Agreement",
    summary: "Processor terms for enterprise customers using Auric to manage QR campaigns and scan analytics.",
    sections: [
      {
        heading: "Processing instructions",
        body: "Auric processes customer personal data only according to documented instructions and the subscribed service scope.",
      },
      {
        heading: "Subprocessors",
        body: "Infrastructure, billing, storage, email, and monitoring subprocessors are reviewed under security and privacy controls.",
      },
      {
        heading: "Security measures",
        body: "The platform applies encryption, access controls, audit trails, incident procedures, vulnerability management, and least-privilege operations.",
      },
    ],
  },
  {
    slug: "security",
    title: "Security Policy",
    summary: "Operational security posture covering authentication, redirects, abuse detection, signed QR payloads, and incident response.",
    sections: [
      {
        heading: "Application security",
        body: "Auric uses rate limits, signed redirects, phishing checks, malware screening, CAPTCHA hooks, bot filtering, and audit logging.",
      },
      {
        heading: "Infrastructure",
        body: "The target architecture uses CDN delivery, Redis controls, queues, hardened object storage, and multi-region ready deployments.",
      },
      {
        heading: "Reporting",
        body: "Security reports are triaged by severity, reproduced in an isolated environment, and tracked through remediation and customer notice.",
      },
    ],
  },
  {
    slug: "refunds",
    title: "Refund Policy",
    summary: "Subscription, trial, coupon, invoice, VAT, and billing dispute terms.",
    sections: [
      {
        heading: "Trials",
        body: "Free trials can be cancelled before renewal from billing settings without contacting support.",
      },
      {
        heading: "Subscriptions",
        body: "Plan changes are prorated where supported by billing infrastructure and reflected on the next invoice.",
      },
      {
        heading: "Disputes",
        body: "Billing disputes are reviewed with invoice history, usage limits, workspace ownership, and applicable consumer rights.",
      },
    ],
  },
  {
    slug: "acceptable-use",
    title: "Acceptable Use Policy",
    summary: "Rules against phishing, malware, deceptive redirects, illegal content, spam, and platform abuse.",
    sections: [
      {
        heading: "Prohibited activity",
        body: "Customers may not use Auric for phishing, credential theft, malware distribution, deceptive impersonation, spam, or illegal goods.",
      },
      {
        heading: "Enforcement",
        body: "Auric may pause codes, disable redirects, preserve audit evidence, and terminate accounts for material abuse.",
      },
      {
        heading: "Appeals",
        body: "Customers can request review of moderation actions with workspace, campaign, and destination context.",
      },
    ],
  },
  {
    slug: "copyright",
    title: "Copyright Policy",
    summary: "Marketplace, template, brand asset, logo upload, and takedown process terms.",
    sections: [
      {
        heading: "Rights ownership",
        body: "Creators must own or have rights to uploaded logos, template assets, fonts, campaign imagery, and marketplace listings.",
      },
      {
        heading: "Takedowns",
        body: "Copyright notices are reviewed with source links, ownership details, affected assets, and counter-notice procedures.",
      },
      {
        heading: "Marketplace",
        body: "Template sellers retain rights to their creative work while granting Auric distribution permissions under marketplace terms.",
      },
    ],
  },
  {
    slug: "impressum",
    title: "Impressum",
    summary: "Publisher, contact, commercial registry, VAT, and responsible editorial contact details for regulated markets.",
    sections: [
      {
        heading: "Provider",
        body: "Auric QR Platform, Example Street 1, 10115 Berlin, Germany.",
      },
      {
        heading: "Contact",
        body: "Email: legal@auric.example. Phone: +49 30 000000.",
      },
      {
        heading: "Responsible content",
        body: "Responsible for editorial content under applicable law: Auric Legal Operations.",
      },
    ],
  },
] as const;
