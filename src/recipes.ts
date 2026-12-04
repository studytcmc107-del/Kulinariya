import type { Recipe, RecipeDraft, RecipeFilter, CategoryLabels, RecipeSortKey } from "./types.js";

export const CATEGORY_LABELS = {
  "Завтрак": "Завтрак",
  "Обед": "Обед",
  "Ужин": "Ужин",
  "Десерт": "Десерт"
} satisfies CategoryLabels;

export function filterRecipes(
  recipes: Recipe[],
  filter: RecipeFilter
): Recipe[] {
  const query = filter.query.trim().toLowerCase();

  return recipes.filter((recipe) => {
    const matchesQuery = recipe.title.toLowerCase().includes(query);
    const matchesCategory =
      filter.category === "Все" || recipe.category === filter.category;
    const matchesFavorite =
      !filter.favoritesOnly || recipe.favorite;

    return matchesQuery && matchesCategory && matchesFavorite;
  });
}

export function createRecipe(draft: RecipeDraft): Recipe {
  return {
    ...draft,
    id: crypto.randomUUID(),
    favorite: false
  };
}

export function toggleFavorite(
  recipes: Recipe[],
  id: string
): Recipe[] {
  return recipes.map((recipe) =>
    recipe.id === id
      ? { ...recipe, favorite: !recipe.favorite }
      : recipe
  );
}

export function deleteRecipe(recipes: Recipe[], id: string): Recipe[] {
  return recipes.filter((recipe) => recipe.id !== id);
}

export function sortRecipes(
  recipes: Recipe[], key: RecipeSortKey, direction: "asc" | "desc" = "asc"
): Recipe[] {
  return [...recipes].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    const result = typeof left === "number" && typeof right === "number"
      ? left - right
      : String(left).localeCompare(String(right), "ru");
    return direction === "asc" ? result : -result;
  });
}

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
