import { FlatList, StyleSheet, Text, View } from "react-native";

const history = [
  { id: "1", title: "Maison Noire Wedding", status: "Available offline" },
  { id: "2", title: "Nord Menu System", status: "Synced 2 min ago" },
  { id: "3", title: "Founders Summit", status: "Draft" },
];

export default function HistoryScreen() {
  return (
    <FlatList
      contentContainerStyle={styles.container}
      data={history}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={<Text style={styles.title}>QR history</Text>}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={styles.qrMark} />
          <View style={styles.copy}>
            <Text style={styles.name}>{item.title}</Text>
            <Text style={styles.status}>{item.status}</Text>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 24,
    paddingTop: 72,
    backgroundColor: "#0c0c10",
  },
  title: {
    color: "#fffaf1",
    fontSize: 40,
    fontWeight: "900",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,250,241,0.12)",
    backgroundColor: "rgba(255,250,241,0.08)",
    padding: 16,
  },
  qrMark: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: "#c8a45d",
  },
  copy: {
    flex: 1,
  },
  name: {
    color: "#fffaf1",
    fontSize: 17,
    fontWeight: "800",
  },
  status: {
    color: "rgba(255,250,241,0.62)",
    marginTop: 4,
  },
});
