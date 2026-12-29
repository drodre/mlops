import type { Module, Resource } from './data';
import { moduleWeeks, resourceModuleId } from './resourcePlacement';

export function getModuleLinks(module: Module, resources: Resource[]) {
  const weeks = moduleWeeks(module.id);
  const byWeek = new Map<number | undefined, Resource[]>([...weeks, undefined].map((week) => [week, []]));
  const seen = new Map<string, number>();
  for (const resource of resources) {
    if (!resource.url || resourceModuleId(resource) !== module.id) continue;
    try {
      const url = new URL(resource.url);
      if (!['https:', 'http:'].includes(url.protocol)) continue;
      const week = resource.placement ? resource.placement.week : resource.reading?.week;
      const group = week != null && weeks.includes(week) ? week : undefined;
      const key = `${group}:${url.href}`;
      const links = byWeek.get(group)!;
      const index = seen.get(key);
      if (index != null) {
        if (resource.reading && !links[index].reading) links[index] = { ...links[index], reading: resource.reading, description: resource.description };
        continue;
      }
      seen.set(key, links.length);
      links.push(resource);
    } catch { /* Skip invalid links. */ }
  }
  return [...byWeek].filter(([, links]) => links.length).map(([week, links]) => ({ week, links }));
}

export function moduleLinksMarkdown(module: Module, groups: ReturnType<typeof getModuleLinks>) {
  return [`# Enlaces · ${module.title}`, '', ...groups.flatMap(({ week, links }) => [
    `## ${week == null ? 'Lecturas complementarias' : `Semana ${week}`}`, '',
    ...links.flatMap((resource) => [
      `- ${resource.title}${resource.bibliography?.language || resource.reading?.language ? ` (${(resource.bibliography?.language ?? resource.reading?.language)?.toUpperCase()})` : ''}: <${resource.url}>`,
      ...(resource.bibliography ? [`  - ${resource.bibliography.note}`] : []),
      ...(resource.reading ? [`  - Práctica: ${resource.description}`] : []),
    ]), '',
  ])].join('\n');
}
