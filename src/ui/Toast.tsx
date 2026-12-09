import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';

export function Toast({ message, bg, color, onDone }: { message: string | null; bg: string; color: string; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 5000);
    return () => clearTimeout(t);
  }, [message]);
  if (!message) return null;
  return (
    <Animated.View entering={FadeInDown.springify()} exiting={FadeOutUp} style={[s.box, { backgroundColor: bg }]}>
      <Text style={{ color, fontSize: 15, lineHeight: 21 }}>{message}</Text>
    </Animated.View>
  );
}
const s = StyleSheet.create({
  box: { marginHorizontal: 20, padding: 14, borderRadius: 18 },
});
