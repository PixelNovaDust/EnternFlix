import { siteConfig } from "@/config/site";

export type LegalDocumentId = "privacy" | "terms" | "about";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  id: LegalDocumentId;
  title: string;
  lastUpdated: string;
  summary: string;
  sections: LegalSection[];
}

const SUPPORT_EMAIL = "support@enternflix.com";

export const legalDocuments: Record<LegalDocumentId, LegalDocument> = {
  privacy: {
    id: "privacy",
    title: "Privacy Policy",
    lastUpdated: "December 17, 2025",
    summary:
      "How we collect, use, and protect information when you use this adults-only streaming service.",
    sections: [
      {
        heading: "Adults only",
        paragraphs: [
          `${siteConfig.name} is an adult entertainment platform intended exclusively for viewers who are at least 18 years of age (or the age of majority in your jurisdiction, whichever is higher). We do not knowingly collect personal information from anyone under the age of 18. If you believe a minor has provided us data, contact us immediately at ${SUPPORT_EMAIL} and we will take steps to delete it.`,
        ],
      },
      {
        heading: "Information we collect",
        paragraphs: [
          "We may collect technical and usage information such as IP address, browser type, device identifiers, pages viewed, and approximate region derived from your connection. This helps us operate the service, prevent abuse, and improve performance.",
          "If you contact support, we process the information you choose to send (for example, your email address and message content) solely to respond to your request.",
        ],
      },
      {
        heading: "Cookies and similar technologies",
        paragraphs: [
          "We use cookies and local storage where necessary for core functionality, security, and remembering preferences. You can limit cookies through your browser settings; some features may not work correctly if you disable them.",
        ],
      },
      {
        heading: "How we use information",
        paragraphs: [
          "We use collected information to provide and secure the service, comply with legal obligations, analyze aggregated usage, and communicate with you when you reach out to us.",
          "We do not sell your personal information. We share data only with service providers who process it on our behalf under appropriate safeguards, or when required by law.",
        ],
      },
      {
        heading: "Data retention and security",
        paragraphs: [
          "We retain information only as long as needed for the purposes described above or as required by law. We apply reasonable administrative and technical measures to protect data; no online service can guarantee absolute security.",
        ],
      },
      {
        heading: "Your choices",
        paragraphs: [
          `You may request access, correction, or deletion of personal information we hold about you, subject to applicable law, by emailing ${SUPPORT_EMAIL}. We may need to verify your request before acting on it.`,
        ],
      },
      {
        heading: "Changes",
        paragraphs: [
          "We may update this policy from time to time. The “Last updated” date at the top reflects the latest revision. Continued use of the service after changes constitutes acceptance of the updated policy.",
        ],
      },
    ],
  },
  terms: {
    id: "terms",
    title: "Terms of Service",
    lastUpdated: "December 17, 2025",
    summary:
      "Rules for accessing and using our adult streaming platform.",
    sections: [
      {
        heading: "Acceptance and eligibility",
        paragraphs: [
          `By accessing ${siteConfig.name}, you agree to these Terms of Service. You represent that you are at least 18 years old (or the age of majority where you live), that viewing sexually explicit material is legal in your location, and that you will not permit minors to access the service.`,
        ],
      },
      {
        heading: "Nature of the service",
        paragraphs: [
          `${siteConfig.name} provides access to adult-oriented video content for personal, non-commercial viewing. All performers depicted are adults. Content is provided “as is” without warranties of uninterrupted availability or fitness for a particular purpose.`,
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "You agree not to: (a) use the service for any unlawful purpose; (b) attempt to circumvent security, access controls, or geographic restrictions; (c) scrape, redistribute, or publicly perform content without authorization; (d) harass other users or our staff; or (e) upload malware or interfere with network operations.",
          "We may suspend or terminate access if we reasonably believe you have violated these terms or applicable law.",
        ],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          "The service, its design, and licensed content remain the property of their respective owners. These terms do not grant you any ownership rights—only a limited right to stream content through the platform for personal use.",
        ],
      },
      {
        heading: "Disclaimer and limitation of liability",
        paragraphs: [
          "To the fullest extent permitted by law, we disclaim liability for indirect, incidental, or consequential damages arising from your use of the service. Our total liability for any claim relating to the service is limited to the amount you paid us in the twelve months preceding the claim, or one hundred U.S. dollars if you have not paid any fees.",
        ],
      },
      {
        heading: "Governing law",
        paragraphs: [
          "These terms are governed by the laws applicable in our principal place of business, without regard to conflict-of-law principles. Disputes will be resolved in the courts of that jurisdiction unless otherwise required by mandatory local law.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          `Questions about these terms may be sent to ${SUPPORT_EMAIL}.`,
        ],
      },
    ],
  },
  about: {
    id: "about",
    title: "About Us",
    lastUpdated: "December 17, 2025",
    summary: `What ${siteConfig.name} is and how we operate.`,
    sections: [
      {
        heading: "Who we are",
        paragraphs: [
          `${siteConfig.name} is a streaming platform focused on adult films, scenes, and related entertainment. We organize titles so you can browse, discover performers, and watch in a modern, privacy-conscious experience.`,
        ],
      },
      {
        heading: "Our commitment",
        paragraphs: [
          "We are committed to lawful operation: all content is intended for adults, and we expect users to comply with local laws regarding access to explicit material.",
          "We invest in performance, accessibility, and clear policies so you understand how the service works and how your data is handled.",
        ],
      },
      {
        heading: "Content and community",
        paragraphs: [
          "Catalog availability may vary by region and licensing. Metadata and imagery are provided for discovery; playback is subject to rights and technical requirements.",
          "We welcome feedback about accessibility, policy clarity, or technical issues at " +
            SUPPORT_EMAIL +
            ".",
        ],
      },
      {
        heading: "Responsible viewing",
        paragraphs: [
          "Please watch responsibly. Do not share your access with minors. If explicit content is not appropriate for you or your environment, close the site.",
        ],
      },
    ],
  },
};