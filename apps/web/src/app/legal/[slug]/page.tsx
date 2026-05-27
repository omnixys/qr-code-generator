import { Box, Container, Divider, Stack, Typography } from "@mui/material";
import { notFound } from "next/navigation";
import { FloatingNav } from "../../../components/floating-nav";
import { legalDocuments } from "../../../features/legal/documents";

type LegalPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return legalDocuments.map((document) => ({
    slug: document.slug,
  }));
}

export async function generateMetadata({ params }: LegalPageProps) {
  const { slug } = await params;
  const document = legalDocuments.find((item) => item.slug === slug);

  if (!document) {
    return {};
  }

  return {
    title: `${document.title} | Auric QR`,
    description: document.summary,
  };
}

export default async function LegalPage({ params }: LegalPageProps) {
  const { slug } = await params;
  const document = legalDocuments.find((item) => item.slug === slug);

  if (!document) {
    notFound();
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#fffaf1", color: "#17171f", pb: 12 }}>
      <FloatingNav elevated />
      <Container maxWidth="md" sx={{ pt: { xs: 14, md: 18 } }}>
        <Stack spacing={3}>
          <Typography variant="overline" sx={{ color: "rgba(23,23,31,0.62)", fontWeight: 800 }}>
            Legal infrastructure
          </Typography>
          <Typography variant="h2" sx={{ color: "#17171f" }}>
            {document.title}
          </Typography>
          <Typography variant="body1" sx={{ color: "rgba(23,23,31,0.72)", maxWidth: 720 }}>
            {document.summary}
          </Typography>
          <Divider sx={{ borderColor: "rgba(23,23,31,0.14)", my: 2 }} />
          {document.sections.map((section) => (
            <Stack key={section.heading} spacing={1.5}>
              <Typography variant="h4" sx={{ color: "#17171f" }}>
                {section.heading}
              </Typography>
              <Typography variant="body1" sx={{ color: "rgba(23,23,31,0.76)" }}>
                {section.body}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
