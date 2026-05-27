import { legalMetadata, termsSections } from "@/features/legal/content";
import { LegalPage } from "@/features/legal/legal-page";

export const metadata = legalMetadata.terms;

export default function TermsPage() {
  return <LegalPage title="Terms" eyebrow="Simple terms" sections={termsSections} />;
}
