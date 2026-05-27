"use client";

import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { auricTheme } from "@qr/theme";
import type { AbstractIntlMessages } from "next-intl";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { useEffect, useMemo } from "react";

type ProvidersProps = {
  children: ReactNode;
  messages: AbstractIntlMessages;
};

export function Providers({ children, messages }: ProvidersProps) {
  const client = useMemo(
    () =>
      new ApolloClient({
        cache: new InMemoryCache(),
        link: new HttpLink({
          uri: "/api/graphql",
        }),
      }),
    [],
  );

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  return (
    <NextIntlClientProvider locale="en" messages={messages}>
      <ApolloProvider client={client}>
        <ThemeProvider theme={auricTheme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </ApolloProvider>
    </NextIntlClientProvider>
  );
}
