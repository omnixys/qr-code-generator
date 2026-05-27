import { datenschutzSections, legalMetadata } from "@/features/legal/content";
import { LegalPage } from "@/features/legal/legal-page";

export const metadata = legalMetadata.datenschutz;

export default function DatenschutzPage() {
  return (
    <LegalPage
      title="Datenschutzerklaerung"
      eyebrow="Privacy notice"
      sections={datenschutzSections}
    />
  );
}
