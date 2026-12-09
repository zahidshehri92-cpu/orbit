import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, KeyboardAvoidingView, Platform } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, cancelAnimation } from 'react-native-reanimated';
import { Theme } from '../theme/themes';

interface Props { onSubmit: (t: string) => void; thinking: boolean; theme: Theme; offline: boolean }

const SUGGESTIONS = ['Add gym tomorrow, high priority', "I'm stressed, calm things down", 'Focus on my most urgent task', 'Night mode'];

export function CommandBar({ onSubmit, thinking, theme, offline }: Props) {
  const [text, setText] = useState('');
  const dot = useSharedValue(1);

  useEffect(() => {
    if (thinking) dot.value = withRepeat(withTiming(0.3, { duration: 450 }), -1, true);
    else { cancelAnimation(dot); dot.value = withTiming(1); }
  }, [thinking]);
  const dotStyle = useAnimatedStyle(() => ({ opacity: dot.value, transform: [{ scale: 0.7 + dot.value * 0.5 }] }));

  const send = (t: string) => { if (!t.trim() || thinking) return; onSubmit(t); setText(''); };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={s.chips}>
        {SUGGESTIONS.map((q) => (
          <Pressable key={q} onPress={() => send(q)} style={[s.chip, { borderColor: theme.muted }]}>
            <Text style={{ color: theme.muted, fontSize: 12 }}>{q}</Text>
          </Pressable>
        ))}
      </View>
      <View style={[s.bar, { backgroundColor: theme.panel }]}>
        <Animated.View style={[s.dot, { backgroundColor: thinking ? theme.accent : offline ? '#ff6b6b' : theme.muted }, dotStyle]} />
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => send(text)}
          placeholder="Tell Orbit what to do…"
          placeholderTextColor={theme.muted}
          style={[s.input, { color: theme.text }]}
          returnKeyType="send"
        />
        <Pressable onPress={() => send(text)} style={[s.send, { backgroundColor: theme.accent }]}>
          <Text style={{ color: '#000', fontWeight: '700' }}>Go</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 20, marginBottom: 10 },
  chip: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginBottom: 16, padding: 8, paddingLeft: 16, borderRadius: 30 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  input: { flex: 1, fontSize: 16, paddingVertical: 8 },
  send: { height: 44, paddingHorizontal: 18, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
