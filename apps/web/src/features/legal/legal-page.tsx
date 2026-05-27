import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

interface LegalSection {
  title: string;
  body: string[];
}

interface LegalPageProps {
  title: string;
  eyebrow: string;
  sections: LegalSection[];
}

export function LegalPage({ title, eyebrow, sections }: LegalPageProps) {
  return (
    <Box sx={{ minHeight: "100svh", py: { xs: 4, md: 8 } }}>
      <Container maxWidth="md">
        <Stack spacing={3}>
          <Link href="/" color="text.secondary" sx={{ fontWeight: 700 }}>
            QR Studio
          </Link>
          <Paper
            elevation={0}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: "28px",
              p: { xs: 3, md: 5 },
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.84), rgba(255,255,255,0.62))",
              boxShadow: "0 28px 90px rgba(8,9,11,0.09)",
            }}
          >
            <Stack spacing={4}>
              <Stack spacing={1.2}>
                <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                  {eyebrow}
                </Typography>
                <Typography component="h1" variant="h2" sx={{ fontSize: { xs: 42, md: 66 } }}>
                  {title}
                </Typography>
              </Stack>
              <Stack spacing={3}>
                {sections.map((section) => (
                  <Stack key={section.title} spacing={1}>
                    <Typography component="h2" variant="h5" sx={{ fontWeight: 760 }}>
                      {section.title}
                    </Typography>
                    {section.body.map((paragraph) => (
                      <Typography key={paragraph} color="text.secondary" sx={{ lineHeight: 1.75 }}>
                        {paragraph}
                      </Typography>
                    ))}
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
}
