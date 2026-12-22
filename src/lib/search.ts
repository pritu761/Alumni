import Fuse from "fuse.js";

export type SearchEntityType = "alumni" | "events" | "jobs" | "campaigns";

const searchConfigs: Record<SearchEntityType, { keys: Array<{ name: string; weight: number }> }> = {
  alumni: {
    keys: [
      { name: "name", weight: 0.35 },
      { name: "department", weight: 0.2 },
      { name: "currentJobTitle", weight: 0.2 },
      { name: "currentCompany", weight: 0.15 },
      { name: "location", weight: 0.1 },
    ],
  },
  events: {
    keys: [
      { name: "title", weight: 0.4 },
      { name: "description", weight: 0.25 },
      { name: "location", weight: 0.2 },
      { name: "category", weight: 0.15 },
    ],
  },
  jobs: {
    keys: [
      { name: "title", weight: 0.35 },
      { name: "company", weight: 0.25 },
      { name: "location", weight: 0.15 },
      { name: "description", weight: 0.15 },
      { name: "jobType", weight: 0.1 },
    ],
  },
  campaigns: {
    keys: [
      { name: "title", weight: 0.45 },
      { name: "description", weight: 0.35 },
      { name: "category", weight: 0.2 },
    ],
  },
};

export function fuzzySearchItems<T extends Record<string, unknown>>(
  entityType: SearchEntityType,
  items: T[],
  query: string,
  limit = 50
): T[] {
  const trimmed = query.trim();
  if (!trimmed) return items.slice(0, limit);

  const fuse = new Fuse(items, {
    keys: searchConfigs[entityType].keys,
    threshold: 0.38,
    ignoreLocation: true,
    includeScore: true,
  });

  return fuse.search(trimmed, { limit }).map((result) => result.item);
}
