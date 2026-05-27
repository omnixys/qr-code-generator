import { impressumSections, legalMetadata } from "@/features/legal/content";
import { LegalPage } from "@/features/legal/legal-page";

export const metadata = legalMetadata.impressum;

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum" eyebrow="Legal notice" sections={impressumSections} />
  );
}
