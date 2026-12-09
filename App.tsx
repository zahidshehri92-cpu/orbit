import React from "react";
import { ScrollView, Pressable, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Scene } from "./src/scene/Scene";
import { CommandBar } from "./src/ui/CommandBar";
import { Toast } from "./src/ui/Toast";
import { useAICommand } from "./src/hooks/useAICommand";
import { useSceneStore } from "./src/store/sceneStore";
import { themes } from "./src/theme/themes";

function Main() {
  const insets = useSafeAreaInsets();
  const mode = useSceneStore((s) => s.themeMode);
  const orbs = useSceneStore((s) => s.orbs);
  const focusId = useSceneStore((s) => s.focusId);
  const thinking = useSceneStore((s) => s.thinking);
  const theme = themes[mode];
  const { run, reply, offline, clearReply } = useAICommand();

  return (
    <View style={[s.root, { backgroundColor: theme.bg }]}>
      <StatusBar style="light" />
      <Scene />

      <View
        style={[s.top, { paddingTop: insets.top + 8 }]}
        pointerEvents="box-none"
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}
        >
          {orbs.map((o) => (
            <Pressable
              key={o.id}
              onPress={() =>
                useSceneStore
                  .getState()
                  .focusOrb(focusId === o.id ? null : o.id)
              }
              style={[
                s.pill,
                {
                  backgroundColor: theme.panel,
                  borderColor: focusId === o.id ? o.color : "transparent",
                },
              ]}
            >
              <View style={[s.swatch, { backgroundColor: o.color }]} />
              <Text
                style={{ color: theme.text, fontSize: 13 }}
                numberOfLines={1}
              >
                {o.title}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        {orbs.length === 0 && (
          <Text
            style={{ color: theme.muted, textAlign: "center", marginTop: 40 }}
          >
            Nothing here yet. Say "add reading tonight".
          </Text>
        )}
      </View>

      <View
        style={[s.bottom, { paddingBottom: insets.bottom }]}
        pointerEvents="box-none"
      >
        <Toast
          message={reply}
          bg={theme.panel}
          color={theme.text}
          onDone={clearReply}
        />
        <CommandBar
          onSubmit={run}
          thinking={thinking}
          theme={theme}
          offline={offline}
        />
        {offline && (
          <Text
            style={{
              color: "#ff8a8a",
              textAlign: "center",
              fontSize: 11,
              marginBottom: 6,
            }}
          >
            Offline: basic commands only
          </Text>
        )}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  top: { position: "absolute", top: 0, left: 0, right: 0 },
  bottom: { position: "absolute", bottom: 0, left: 0, right: 0, gap: 10 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1.5,
    maxWidth: 220,
  },
  swatch: { width: 10, height: 10, borderRadius: 5 },
});
