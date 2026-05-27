import { StyleSheet, Text, View } from "react-native";

export default function ScannerScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.frame}>
        <View style={styles.cornerTopLeft} />
        <View style={styles.cornerTopRight} />
        <View style={styles.cornerBottomLeft} />
        <View style={styles.cornerBottomRight} />
      </View>
      <Text style={styles.title}>Secure scanner</Text>
      <Text style={styles.body}>Fraud, malicious URL, and redirect-chain checks are evaluated before opening a scan.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    padding: 24,
    backgroundColor: "#0c0c10",
  },
  frame: {
    position: "relative",
    width: 260,
    height: 260,
    borderRadius: 32,
    backgroundColor: "rgba(255,250,241,0.06)",
  },
  cornerTopLeft: {
    position: "absolute",
    top: 18,
    left: 18,
    width: 64,
    height: 64,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: "#c8a45d",
    borderTopLeftRadius: 20,
  },
  cornerTopRight: {
    position: "absolute",
    top: 18,
    right: 18,
    width: 64,
    height: 64,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: "#0fae96",
    borderTopRightRadius: 20,
  },
  cornerBottomLeft: {
    position: "absolute",
    bottom: 18,
    left: 18,
    width: 64,
    height: 64,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: "#4568dc",
    borderBottomLeftRadius: 20,
  },
  cornerBottomRight: {
    position: "absolute",
    right: 18,
    bottom: 18,
    width: 64,
    height: 64,
    borderRightWidth: 4,
    borderBottomWidth: 4,
    borderColor: "#d65076",
    borderBottomRightRadius: 20,
  },
  title: {
    color: "#fffaf1",
    fontSize: 34,
    fontWeight: "800",
  },
  body: {
    maxWidth: 320,
    color: "rgba(255,250,241,0.68)",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
});
