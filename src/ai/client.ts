import { AIResponse } from './tools';
import { buildContext } from './contextBuilder';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8787';

export async function askAI(text: string): Promise<AIResponse> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${API_URL}/command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, context: buildContext() }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`Server ${res.status}`);
    return (await res.json()) as AIResponse;
  } finally {
    clearTimeout(timer);
  }
}
