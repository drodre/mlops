import { categoryFor, initialResources, modules, type Resource } from './data';
import { loadLibraryResources } from './libraryStorage';

export { libraryStorageKey as importStorageKey } from './libraryStorage';

export function resourceModuleId(resource: Resource) {
  const assigned = resource.placement?.moduleId;
  if (assigned && modules.some((module) => module.id === assigned)) return assigned;
  const readingModule = modules.find((module) => module.title === resource.reading?.module)?.id;
  if (readingModule) return readingModule;
  // Base lessons do not always carry an explicit placement.
  return modules.find((module) => module.category === resource.category)?.id;
}

export function suggestPlacement(resource: Resource): Resource {
  if (resource.placement) return resource;
  const category = categoryFor(resource.title, categoryFor(resource.description, ''));
  const module = modules.find((item) => item.category === category);
  return { ...resource, placement: { moduleId: module?.id ?? '' } };
}

export function moduleWeeks(moduleId: string): number[] {
  const index = modules.findIndex((module) => module.id === moduleId);
  return index < 0 ? [] : Array.from({ length: 4 }, (_, offset) => index * 4 + offset + 1);
}

export function mergeResources(current: Resource[], incoming: Resource[]): Resource[] {
  const key = (resource: Resource) => JSON.stringify([resource.source, resource.title]);
  const merged = new Map(current.map((resource) => [key(resource), resource]));
  for (const resource of incoming) {
    const existing = merged.get(key(resource));
    const module = modules.find((item) => item.id === resource.placement?.moduleId);
    merged.set(key(resource), { ...existing, ...resource, id: existing?.id ?? resource.id, category: module?.category ?? resource.category, imported: true });
  }
  return [...merged.values()];
}

export function loadResources(): Resource[] {
  return mergeResources(initialResources, loadLibraryResources());
}
