import { useCallback, useState } from 'react';
import { askAI } from '../ai/client';
import { offlineParse } from '../ai/fallback';
import { executeToolCalls } from '../ai/toolExecutor';
import { useSceneStore } from '../store/sceneStore';
import { useUserStore } from '../store/userStore';

export function useAICommand() {
  const [reply, setReply] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);

  const run = useCallback(async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const setThinking = useSceneStore.getState().setThinking;
    setThinking(true);
    setReply(null);
    let res;
    try {
      res = await askAI(clean);
      setOffline(false);
    } catch (e) {
      res = offlineParse(clean);
      setOffline(true);
    }
    executeToolCalls(res.actions);
    setReply(res.message);
    useUserStore.getState().record({ text: clean, at: Date.now(), reply: res.message });
    setThinking(false);
  }, []);

  return { run, reply, offline, clearReply: () => setReply(null) };
}
