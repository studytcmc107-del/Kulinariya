import { CATEGORY_LABELS } from "./recipes.js";
function requireElement(selector) {
    const element = document.querySelector(selector);
    if (!element) {
        throw new Error(`Не найден элемент: ${selector}`);
    }
    return element;
}
export const searchInput = requireElement("#search");
export const categoryFilter = requireElement("#category-filter");
export const favoritesOnly = requireElement("#favorites-only");
export const sortKey = requireElement("#sort-key");
export const sortDirection = requireElement("#sort-direction");
export const fastOnly = requireElement("#fast-only");
export const clearFiltersButton = requireElement("#clear-filters-btn");
export const recipeForm = requireElement("#recipe-form");
export const editRecipeForm = requireElement("#edit-recipe-form");
export const editSection = requireElement("#edit-section");
export const editRecipeId = requireElement("#edit-recipe-id");
export const editRecipeTitle = requireElement("#edit-recipe-title");
export const editRecipeCategory = requireElement("#edit-recipe-category");
export const editRecipeServings = requireElement("#edit-recipe-servings");
export const editRecipeTime = requireElement("#edit-recipe-time");
export const editRecipeIngredients = requireElement("#edit-recipe-ingredients");
export const editRecipeInstructions = requireElement("#edit-recipe-instructions");
export const editMessage = requireElement("#edit-message");
export const cancelEditButton = requireElement("#cancel-edit");
export const recipeList = requireElement("#recipe-list");
export const formMessage = requireElement("#form-message");
export const resultsCount = requireElement("#results-count");
export const retryButton = requireElement("#retry-button");
export const pagination = requireElement("#pagination");
export const prevPageButton = requireElement("#prev-page");
export const nextPageButton = requireElement("#next-page");
export const pageInfo = requireElement("#page-info");
export function renderMessage(text) {
    recipeList.innerHTML = "";
    resultsCount.textContent = "";
    const p = document.createElement("p");
    p.textContent = text;
    recipeList.append(p);
}
export function renderRecipes(recipes) {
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
        card.append(title, meta, ingredients, instructions, favoriteButton, detailsButton, editButton, deleteButton);
        recipeList.append(card);
    }
}
export const recentRecipesContainer = requireElement("#recent-recipes");
export function renderRecentRecipes(recipes) {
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
