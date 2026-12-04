const STORAGE_KEY = "recent-recipe-ids";
const LIMIT = 5;
function readRecentIds() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        if (!Array.isArray(data))
            return [];
        return data.filter((id) => typeof id === "string");
    }
    catch {
        return [];
    }
}
export function rememberRecipe(id) {
    const ids = [id, ...readRecentIds().filter(oldId => oldId !== id)].slice(0, LIMIT);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}
export function getRecentRecipes(recipes) {
    return readRecentIds()
        .map(id => recipes.find(recipe => recipe.id === id))
        .filter((recipe) => recipe !== undefined);
}
