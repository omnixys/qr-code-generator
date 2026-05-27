import { legalMetadata, privacySections } from "@/features/legal/content";
import { LegalPage } from "@/features/legal/legal-page";

export const metadata = legalMetadata.privacy;

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" eyebrow="Privacy" sections={privacySections} />;
}
