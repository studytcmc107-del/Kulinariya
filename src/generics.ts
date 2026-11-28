import type { Recipe } from "./types.js";

export function identity<T>(value: T): T { return value; }

export function getProperty<T, K extends keyof T>(object: T, key: K): T[K] {
  return object[key];
}

export function pair<T, U>(first: T, second: U): [T, U] {
  return [first, second];
}

export type ApiResult<T, E = string> =
  | { ok: true; data: T }
  | { ok: false; error: E };

export function updateById<T, Id>(
  items: T[], getId: (item: T) => Id, targetId: Id, update: (item: T) => T
): T[] {
  return items.map(item => getId(item) === targetId ? update(item) : item);
}

export function groupBy<T>(items: T[], getKey: (item: T) => string): Record<string, T[]> {
  // Map корректно обрабатывает и ключи вроде __proto__.
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = getKey(item);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  return Object.fromEntries(groups);
}

export function groupRecipesByCategory(recipes: Recipe[]): Record<string, Recipe[]> {
  return groupBy(recipes, recipe => recipe.category);
}
