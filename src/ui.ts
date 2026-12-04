import type { Recipe } from "./types.js";
import { CATEGORY_LABELS } from "./recipes.js";

function requireElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Не найден элемент: ${selector}`);
  }
  return element;
}

export const searchInput = requireElement<HTMLInputElement>("#search");
export const categoryFilter = requireElement<HTMLSelectElement>("#category-filter");
export const favoritesOnly = requireElement<HTMLInputElement>("#favorites-only");
export const sortKey = requireElement<HTMLSelectElement>("#sort-key");
export const sortDirection = requireElement<HTMLSelectElement>("#sort-direction");
export const fastOnly = requireElement<HTMLInputElement>("#fast-only");
export const clearFiltersButton = requireElement<HTMLButtonElement>("#clear-filters-btn");
export const recipeForm = requireElement<HTMLFormElement>("#recipe-form");
export const editRecipeForm = requireElement<HTMLFormElement>("#edit-recipe-form");
export const editSection = requireElement<HTMLElement>("#edit-section");
export const editRecipeId = requireElement<HTMLInputElement>("#edit-recipe-id");
export const editRecipeTitle = requireElement<HTMLInputElement>("#edit-recipe-title");
export const editRecipeCategory = requireElement<HTMLSelectElement>("#edit-recipe-category");
export const editRecipeServings = requireElement<HTMLInputElement>("#edit-recipe-servings");
export const editRecipeTime = requireElement<HTMLInputElement>("#edit-recipe-time");
export const editRecipeIngredients = requireElement<HTMLTextAreaElement>("#edit-recipe-ingredients");
export const editRecipeInstructions = requireElement<HTMLTextAreaElement>("#edit-recipe-instructions");
export const editMessage = requireElement<HTMLParagraphElement>("#edit-message");
export const cancelEditButton = requireElement<HTMLButtonElement>("#cancel-edit");
export const recipeList = requireElement<HTMLDivElement>("#recipe-list");
export const formMessage = requireElement<HTMLParagraphElement>("#form-message");
export const resultsCount = requireElement<HTMLParagraphElement>("#results-count");
export const retryButton = requireElement<HTMLButtonElement>("#retry-button");
export const pagination = requireElement<HTMLDivElement>("#pagination");
export const prevPageButton = requireElement<HTMLButtonElement>("#prev-page");
export const nextPageButton = requireElement<HTMLButtonElement>("#next-page");
export const pageInfo = requireElement<HTMLSpanElement>("#page-info");
export function renderMessage(text: string): void {
  recipeList.innerHTML = "";
  resultsCount.textContent = "";
  const p = document.createElement("p");
  p.textContent = text;
  recipeList.append(p);
}

export function renderRecipes(recipes: Recipe[]): void {
  recipeList.replaceChildren();
  resultsCount.textContent = `Найдено рецептов: ${recipes.length}`;

  if (recipes.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Ничего не найдено. Измените фильтр.";
    recipeList.append(empty);
    return;
  }

  for (const recipe of recipes) {
    const card = document.createElement("article");
    card.className = "recipe-card";

    const title = document.createElement("h3");
    title.textContent = recipe.title;

    const meta = document.createElement("p");
    meta.textContent = `${CATEGORY_LABELS[recipe.category]} · ${recipe.cookingTime} мин. · ${recipe.servings} порц.`;

    const ingredients = document.createElement("p");
    ingredients.textContent = `Ингредиенты: ${recipe.ingredients.join(", ")}`;

    const instructions = document.createElement("p");
    instructions.textContent = recipe.instructions;

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.dataset.action = "favorite";
    favoriteButton.dataset.id = recipe.id;
    favoriteButton.textContent = recipe.favorite
      ? "★ Убрать из избранного"
      : "☆ В избранное";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = recipe.id;
    deleteButton.textContent = "Удалить";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = recipe.id;
    editButton.textContent = "Редактировать";

    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.textContent = "Подробнее";
    detailsButton.dataset.action = "details";
    detailsButton.dataset.id = recipe.id;

    card.append(title, meta, ingredients, instructions, favoriteButton, detailsButton,
       editButton, deleteButton);
    recipeList.append(card);
  }
}
export const recentRecipesContainer = requireElement<HTMLDivElement>("#recent-recipes");

export function renderRecentRecipes(recipes: Recipe[]): void {
  recentRecipesContainer.replaceChildren();

  if (recipes.length === 0) {
    recentRecipesContainer.textContent = "Пока нет просмотренных рецептов.";
    return;
  }

  for (const recipe of recipes) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = recipe.title;
    button.dataset.action = "details";
    button.dataset.id = recipe.id;
    recentRecipesContainer.append(button);
  }
}