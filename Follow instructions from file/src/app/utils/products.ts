export const normalizeProductKey = (value?: string) => String(value || "").trim().toLowerCase();
export const normalizeCategoryKey = (value?: string | null) => String(value || "").trim().toLowerCase();

const SELLABLE_CATEGORIES = new Set(["siomai", "menu", "product", "add-ons", "addons", "add on", "drinks", "drink", "beverage", "beverages"]);
const NON_SELLABLE_KEYWORDS = ["lpg", "cooking oil", "engine oil", "fuel", "gas tank", "paper plate", "toothpick", "cup", "straw"];

export function isSellableMenuProduct(category?: string | null, name?: string): boolean {
  const categoryKey = normalizeCategoryKey(category);
  const productKey = normalizeProductKey(name);

  if (NON_SELLABLE_KEYWORDS.some((kw) => productKey.includes(kw))) return false;
  if (SELLABLE_CATEGORIES.has(categoryKey)) return true;
  return productKey.includes("siomai");
}
