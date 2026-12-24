import { describe, it, expect } from "vitest";
import { paginate, filterRecipes } from "../../src/recipes";
import type { Recipe } from "../../src/types";

describe("paginate", () => {
  it("возвращает элементы второй страницы", () => {
    const items = ["A", "B", "C", "D", "E"];
    const result = paginate(items, 2, 2);
    expect(result).toEqual(["C", "D"]);
  });

  it("возвращает пустой массив за пределами списка", () => {
    expect(paginate(["A"], 3, 2)).toEqual([]);
  });
});

it("возвращает первую страницу", () => {
  expect(paginate([1, 2, 3], 1, 2)).toEqual([1, 2]);
});

it("возвращает последнюю неполную страницу", () => {
  expect(paginate([1, 2, 3], 2, 2)).toEqual([3]);
});

it("работает с пустым массивом", () => {
  expect(paginate([], 1, 2)).toEqual([]);
});

describe("filterRecipes", () => {
  const recipes: Recipe[] = [
    { id: "1", title: "Сырники", category: "Десерт", servings: 2, cookingTime: 20, ingredients: ["Творог"], instructions: "Обжарить", favorite: true },
    { id: "2", title: "Борщ", category: "Обед", servings: 4, cookingTime: 60, ingredients: ["Свёкла"], instructions: "Сварить", favorite: true },
    { id: "3", title: "Печенье с шоколадом", category: "Десерт", servings: 3, cookingTime: 30, ingredients: ["Мука"], instructions: "Выпечь", favorite: false }
  ];

  it("ищет без учёта регистра", () => {
    const result = filterRecipes(recipes, { query: "СЫРНИКИ", category: "Все", favoritesOnly: false });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Сырники");
  });

  it("ищет по части названия", () => {
    expect(filterRecipes(recipes, { query: "шоколад", category: "Все", favoritesOnly: false })).toEqual([recipes[2]]);
  });

  it("возвращает пустой массив без совпадений", () => {
    expect(filterRecipes(recipes, { query: "пицца", category: "Все", favoritesOnly: false })).toEqual([]);
  });

  it("фильтрует по категории", () => {
    expect(filterRecipes(recipes, { query: "", category: "Десерт", favoritesOnly: false })).toEqual([recipes[0], recipes[2]]);
  });

  it("показывает только избранное", () => {
    expect(filterRecipes(recipes, { query: "", category: "Все", favoritesOnly: true })).toEqual([recipes[0], recipes[1]]);
  });

  it("сочетает несколько фильтров", () => {
    expect(filterRecipes(recipes, { query: "сыр", category: "Десерт", favoritesOnly: true })).toEqual([recipes[0]]);
  });
});