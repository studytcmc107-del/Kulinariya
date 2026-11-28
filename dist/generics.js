export function identity(value) { return value; }
export function getProperty(object, key) {
    return object[key];
}
export function pair(first, second) {
    return [first, second];
}
export function updateById(items, getId, targetId, update) {
    return items.map(item => getId(item) === targetId ? update(item) : item);
}
export function groupBy(items, getKey) {
    // Map корректно обрабатывает и ключи вроде __proto__.
    const groups = new Map();
    for (const item of items) {
        const key = getKey(item);
        const group = groups.get(key) ?? [];
        group.push(item);
        groups.set(key, group);
    }
    return Object.fromEntries(groups);
}
export function groupRecipesByCategory(recipes) {
    return groupBy(recipes, recipe => recipe.category);
}
