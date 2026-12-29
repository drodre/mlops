import { useEffect, useState } from 'react';
import type { Resource } from './data';
import type { GeneratedContent, GenerationFormat } from './types';

type StrataStatus = { configured: boolean; model: string | null };

async function callStrata<T>(action: string, data?: unknown): Promise<T> {
  const response = await fetch(`/api/strata/${action}`, data === undefined ? undefined : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error ?? 'El servidor de IA local no está disponible.');
  return result;
}

export function useStrataStatus() {
  const [status, setStatus] = useState<StrataStatus | null>(null);
  useEffect(() => {
    let active = true;
    callStrata<StrataStatus>('status').then((value) => { if (active) setStatus(value); }, () => {
      if (active) setStatus({ configured: false, model: null });
    });
    return () => { active = false; };
  }, []);
  return status;
}

export async function classifyWithStrata(resources: Resource[]) {
  const suggestions = new Map<string, string>();
  for (let offset = 0; offset < resources.length; offset += 10) {
    const batch = resources.slice(offset, offset + 10);
    const result = await callStrata<{ assignments: { index: number; moduleId: string | null }[] }>('classify', {
      sections: batch.map(({ title, material, description }) => ({ title: title.slice(0, 180), excerpt: (material ?? description).slice(0, 600) })),
    });
    for (const { index, moduleId } of result.assignments) if (batch[index] && moduleId) suggestions.set(batch[index].id, moduleId);
  }
  return suggestions;
}

export const searchesWithStrata = (topic: string) => callStrata<{ queries: string[] }>('search', { topic });

export type StrataGenerationRequest = {
  topic: string;
  format: GenerationFormat;
  level: string;
  sources: { title: string; source: string; url?: string; excerpt: string }[];
};

export function generateWithStrata(request: StrataGenerationRequest) {
  return callStrata<GeneratedContent>('generate', request);
}
