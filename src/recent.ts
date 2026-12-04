import type { Recipe } from "./types.js";

const STORAGE_KEY = "recent-recipe-ids";
const LIMIT = 5;

function readRecentIds(): string[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function rememberRecipe(id: string): void {
  const ids = [id, ...readRecentIds().filter(oldId => oldId !== id)].slice(0, LIMIT);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function getRecentRecipes(recipes: Recipe[]): Recipe[] {
  return readRecentIds()
    .map(id => recipes.find(recipe => recipe.id === id))
    .filter((recipe): recipe is Recipe => recipe !== undefined);
}