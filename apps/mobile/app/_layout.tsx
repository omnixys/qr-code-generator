import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#0c0c10",
        },
        headerTintColor: "#fffaf1",
        contentStyle: {
          backgroundColor: "#0c0c10",
        },
      }}
    />
  );
}
