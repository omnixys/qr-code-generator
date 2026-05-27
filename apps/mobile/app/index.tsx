import { buildQrPayload, defaultDesignerState, scoreQrHealth } from "@qr/utils";
import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function MobileHome() {
  const payload = buildQrPayload({
    type: "url",
    title: "Auric mobile QR",
    destination: "https://auric.example/mobile",
    metadata: {},
  });
  const health = scoreQrHealth(defaultDesignerState, payload.length);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.eyebrow}>Auric Mobile</Text>
      <Text style={styles.title}>Generate, scan, share, and keep QR history offline.</Text>
      <View style={styles.panel}>
        <Text style={styles.metric}>{health.overall}/100</Text>
        <Text style={styles.body}>Readability, contrast, printability, accessibility, and scan reliability.</Text>
      </View>
      <View style={styles.actions}>
        <Link href="/scanner" asChild>
          <TouchableOpacity style={styles.primaryButton}>
            <Text style={styles.primaryText}>Open scanner</Text>
          </TouchableOpacity>
        </Link>
        <Link href="/history" asChild>
          <TouchableOpacity style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>QR history</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
    padding: 24,
    paddingTop: 72,
  },
  eyebrow: {
    color: "#c8a45d",
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  title: {
    color: "#fffaf1",
    fontSize: 42,
    fontWeight: "800",
    lineHeight: 44,
  },
  body: {
    color: "rgba(255,250,241,0.68)",
    fontSize: 16,
    lineHeight: 24,
  },
  panel: {
    gap: 8,
    padding: 20,
    borderRadius: 24,
    backgroundColor: "rgba(255,250,241,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,250,241,0.12)",
  },
  metric: {
    color: "#fffaf1",
    fontSize: 48,
    fontWeight: "900",
  },
  actions: {
    gap: 12,
  },
  primaryButton: {
    alignItems: "center",
    borderRadius: 999,
    backgroundColor: "#c8a45d",
    padding: 16,
  },
  primaryText: {
    color: "#0c0c10",
    fontWeight: "800",
  },
  secondaryButton: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,250,241,0.18)",
    padding: 16,
  },
  secondaryText: {
    color: "#fffaf1",
    fontWeight: "800",
  },
});
