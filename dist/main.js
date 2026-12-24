import { initAuth } from "./auth.js";
import { createRecipeOnServer, deleteRecipeOnServer, fetchRecipes, setFavorite, updateRecipeOnServer } from "./api.js";
import { debounce } from "./debounce.js";
import { isCategory } from "./parse.js";
import { deleteRecipe, filterRecipes, sortRecipes, paginate } from "./recipes.js";
import { withRetry } from "./retry.js";
import { assertNever, errorMessage } from "./state.js";
import { searchInput, categoryFilter, favoritesOnly, recipeForm, recipeList, formMessage, retryButton, renderMessage, renderRecipes, sortKey, sortDirection, fastOnly, clearFiltersButton, editRecipeForm, editSection, editRecipeId, editRecipeTitle, editRecipeCategory, editRecipeServings, editRecipeTime, editRecipeIngredients, editRecipeInstructions, editMessage, cancelEditButton, pagination, prevPageButton, nextPageButton, pageInfo, resultsCount, recentRecipesContainer, renderRecentRecipes } from "./ui.js";
import { getRecentRecipes, rememberRecipe } from "./recent.js";
let state = { status: "loading" };
let editFormDirty = false;
function setState(next) {
    state = next;
    render();
}
function updateRecipes(change) {
    if (state.status !== "success")
        return;
    setState({ status: "success", recipes: change(state.recipes) });
}
function getFilter() {
    return {
        query: "",
        category: isCategory(categoryFilter.value) ? categoryFilter.value : "Все",
        favoritesOnly: favoritesOnly.checked
    };
}
const PAGE_SIZE = 6;
let currentPage = 1;
function render() {
    retryButton.hidden = state.status !== "error";
    pagination.hidden = true;
    switch (state.status) {
        case "loading":
            renderMessage("Загружаем рецепты...");
            break;
        case "error":
            renderMessage(`Не удалось загрузить: ${state.message}`);
            break;
        case "success": {
            const key = sortKey.value;
            if (key !== "title" && key !== "servings" && key !== "cookingTime")
                return;
            const filtered = filterRecipes(state.recipes, getFilter()).filter(recipe => !fastOnly.checked || recipe.cookingTime <= 30);
            const sorted = sortRecipes(filtered, key, sortDirection.value === "desc" ? "desc" : "asc");
            const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
            currentPage = Math.min(currentPage, totalPages);
            renderRecipes(paginate(sorted, currentPage, PAGE_SIZE));
            renderRecentRecipes(getRecentRecipes(state.recipes));
            resultsCount.textContent = `Найдено рецептов: ${sorted.length}`;
            pagination.hidden = totalPages <= 1;
            pageInfo.textContent = `Страница ${currentPage} из ${totalPages}`;
            prevPageButton.disabled = currentPage === 1;
            nextPageButton.disabled = currentPage === totalPages;
            break;
        }
        default:
            assertNever(state);
    }
}
let controller;
async function search() {
    currentPage = 1;
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    try {
        const recipes = await fetchRecipes(searchInput.value, signal);
        setState({ status: "success", recipes });
    }
    catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            return;
        }
        setState({ status: "error", message: errorMessage(error) });
    }
}
searchInput.addEventListener("input", debounce(() => void search(), 300));
function resetPageAndRender() {
    currentPage = 1;
    render();
}
categoryFilter.addEventListener("change", resetPageAndRender);
favoritesOnly.addEventListener("change", resetPageAndRender);
sortKey.addEventListener("change", resetPageAndRender);
sortDirection.addEventListener("change", resetPageAndRender);
fastOnly.addEventListener("change", resetPageAndRender);
clearFiltersButton.addEventListener("click", () => {
    searchInput.value = "";
    categoryFilter.value = "Все";
    favoritesOnly.checked = false;
    fastOnly.checked = false;
    sortKey.value = "title";
    sortDirection.value = "asc";
    void search();
});
retryButton.addEventListener("click", () => void init());
prevPageButton.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        render();
    }
});
nextPageButton.addEventListener("click", () => {
    if (!nextPageButton.disabled) {
        currentPage++;
        render();
    }
});
function showRecipeDetails(id) {
    if (state.status !== "success")
        return;
    const recipe = state.recipes.find(item => item.id === id);
    if (!recipe)
        return;
    rememberRecipe(id);
    renderRecentRecipes(getRecentRecipes(state.recipes));
    window.alert([
        recipe.title,
        `Ингредиенты: ${recipe.ingredients.join(", ")}`,
        `Приготовление: ${recipe.instructions}`
    ].join("\n\n"));
}
recentRecipesContainer.addEventListener("click", (event) => {
    if (!(event.target instanceof HTMLElement))
        return;
    const button = event.target.closest('button[data-action="details"]');
    const id = button?.dataset.id;
    if (id)
        showRecipeDetails(id);
});
recipeList.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement))
        return;
    const button = target.closest("button[data-action]");
    const id = button?.dataset.id;
    const action = button?.dataset.action;
    if (!id || !action || state.status !== "success")
        return;
    if (action === "details") {
        showRecipeDetails(id);
        return;
    }
    try {
        if (action === "edit") {
            const current = state.recipes.find(recipe => recipe.id === id);
            if (!current)
                return;
            editFormDirty = false;
            editRecipeId.value = current.id;
            editRecipeTitle.value = current.title;
            editRecipeCategory.value = current.category;
            editRecipeServings.value = String(current.servings);
            editRecipeTime.value = String(current.cookingTime);
            editRecipeIngredients.value = current.ingredients.join(", ");
            editRecipeInstructions.value = current.instructions;
            editMessage.textContent = "";
            editSection.hidden = false;
            editRecipeForm.hidden = false;
            editRecipeTitle.focus();
        }
        else if (action === "favorite") {
            const current = state.recipes.find((recipe) => recipe.id === id);
            if (!current)
                return;
            const updated = await setFavorite(id, !current.favorite);
            updateRecipes((list) => list.map((recipe) => (recipe.id === updated.id ? updated : recipe)));
        }
        else if (action === "delete") {
            await deleteRecipeOnServer(id);
            updateRecipes((list) => deleteRecipe(list, id));
            if (editRecipeId.value === id)
                closeEditor();
        }
    }
    catch (error) {
        formMessage.textContent = `Не удалось выполнить действие: ${errorMessage(error)}`;
    }
});
function closeEditor() {
    editFormDirty = false;
    editRecipeForm.reset();
    editRecipeForm.hidden = true;
    editSection.hidden = true;
    editMessage.textContent = "";
}
cancelEditButton.addEventListener("click", () => {
    if (editFormDirty && !window.confirm("Отменить редактирование? Изменения не сохранятся.")) {
        return;
    }
    closeEditor();
});
editRecipeForm.addEventListener("input", () => {
    editFormDirty = true;
});
let savingEdit = false;
editRecipeForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (savingEdit || state.status !== "success")
        return;
    const id = editRecipeId.value;
    const category = editRecipeCategory.value;
    const title = editRecipeTitle.value.trim();
    const servings = editRecipeServings.valueAsNumber;
    const cookingTime = editRecipeTime.valueAsNumber;
    const ingredients = editRecipeIngredients.value.split(",").map(value => value.trim()).filter(Boolean);
    const instructions = editRecipeInstructions.value.trim();
    if (!isCategory(category) || !title || title.length > 80 || !instructions || !ingredients.length ||
        !Number.isInteger(servings) || servings < 1 || servings > 30 ||
        !Number.isInteger(cookingTime) || cookingTime < 1 || cookingTime > 600) {
        editMessage.textContent = "Проверьте поля: порции от 1 до 30, время от 1 до 600, все текстовые поля заполнены.";
        return;
    }
    const changes = { title, category, servings, cookingTime, ingredients, instructions };
    savingEdit = true;
    const buttons = editRecipeForm.querySelectorAll("button");
    buttons.forEach(button => button.disabled = true);
    try {
        const updated = await updateRecipeOnServer(id, changes);
        updateRecipes(list => list.map(recipe => recipe.id === id ? updated : recipe));
        closeEditor();
        formMessage.textContent = "Изменения сохранены.";
    }
    catch (error) {
        editMessage.textContent = `Не удалось сохранить: ${errorMessage(error)}`;
    }
    finally {
        savingEdit = false;
        buttons.forEach(button => button.disabled = false);
    }
});
recipeForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const titleInput = document.querySelector("#recipe-title");
    const categoryInput = document.querySelector("#recipe-category");
    const servingsInput = document.querySelector("#recipe-servings");
    const timeInput = document.querySelector("#recipe-time");
    const ingredientsInput = document.querySelector("#recipe-ingredients");
    const instructionsInput = document.querySelector("#recipe-instructions");
    if (!titleInput || !categoryInput || !servingsInput || !timeInput ||
        !ingredientsInput || !instructionsInput) {
        formMessage.textContent = "Ошибка разметки формы.";
        return;
    }
    const title = titleInput.value.trim();
    const category = categoryInput.value;
    const servings = Number(servingsInput.value);
    const cookingTime = Number(timeInput.value);
    const ingredients = ingredientsInput.value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    const instructions = instructionsInput.value.trim();
    if (!title || !instructions || ingredients.length === 0) {
        formMessage.textContent = "Заполните все поля формы.";
        return;
    }
    if (!isCategory(category)) {
        formMessage.textContent = "Выберите категорию из списка.";
        return;
    }
    if (!Number.isFinite(servings) || servings < 1 || servings > 30) {
        formMessage.textContent = "Количество порций должно быть от 1 до 30.";
        return;
    }
    if (!Number.isFinite(cookingTime) || cookingTime < 1 || cookingTime > 600) {
        formMessage.textContent = "Время должно быть от 1 до 600 минут.";
        return;
    }
    const draft = {
        title,
        category,
        servings,
        cookingTime,
        ingredients,
        instructions
    };
    const newRecipe = { ...draft, favorite: false };
    try {
        const created = await createRecipeOnServer(newRecipe);
        updateRecipes((list) => [created, ...list]);
        recipeForm.reset();
        formMessage.textContent = "Рецепт добавлен.";
    }
    catch (error) {
        formMessage.textContent = `Не удалось сохранить рецепт: ${errorMessage(error)}`;
    }
});
async function init() {
    setState({ status: "loading" });
    try {
        const recipes = await withRetry(() => fetchRecipes(), 3, 1000);
        setState({ status: "success", recipes });
    }
    catch (error) {
        setState({ status: "error", message: errorMessage(error) });
    }
}
initAuth(() => {
    void init();
});
window.addEventListener("beforeunload", (event) => {
    if (!editFormDirty)
        return;
    event.preventDefault();
    event.returnValue = "Есть несохранённые изменения.";
});
