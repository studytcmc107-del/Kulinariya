export const CATEGORIES = ["Завтрак", "Обед", "Ужин", "Десерт"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Recipe {
  readonly id: string;
  title: string;
  category: Category;
  servings: number;
  cookingTime: number;
  ingredients: string[];
  instructions: string;
  favorite: boolean;
}

export type RecipeDraft = Omit<Recipe, "id" | "favorite">;
export type NewRecipe = Omit<Recipe, "id">;
export type RecipeUpdate = Partial<Omit<Recipe, "id">>;

export type RecipeFilter = {
  query: string;
  category: Category | "Все";
  favoritesOnly: boolean;
};

// keyof ограничивает ключи существующими полями Recipe.
export type RecipeSortKey = Extract<keyof Recipe, "title" | "servings" | "cookingTime">;
export type RecipeSortValue = Recipe[RecipeSortKey];
export type CategoryLabels = Record<Category, string>;

// Учебные примеры Utility Types из методички.
export type RecipeCardData = Pick<Recipe, "id" | "title" | "category">;
export type RecipeWithoutId = Omit<Recipe, "id">;
export type ReadonlyRecipe = Readonly<Recipe>;
export type CategoryCounts = Record<Category, number>;
export type EditableRecipeFields = Exclude<keyof Recipe, "id">;
export type MainRecipeFields = Extract<keyof Recipe, "title" | "category">;
export type OptionalRecipeTitle = { title?: Recipe["title"] };
export type RequiredRecipeTitle = Required<OptionalRecipeTitle>;
