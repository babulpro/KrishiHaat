import type { CropCategory } from "@/lib/types";

const TWEMOJI_BASE =
  "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72";

/** Builds a stable, colorful PNG icon URL from a Twemoji code point. */
export function twemojiIcon(code: string) {
  return `${TWEMOJI_BASE}/${code}.png`;
}

export interface CropIconSuggestion {
  /** Lowercase keyword matched against the crop name. */
  key: string;
  label: string;
  emoji: string;
  category: CropCategory;
  image: string;
}

function icon(
  key: string,
  label: string,
  emoji: string,
  category: CropCategory,
  code: string,
): CropIconSuggestion {
  return { key, label, emoji, category, image: twemojiIcon(code) };
}

export const CROP_ICON_SUGGESTIONS: CropIconSuggestion[] = [
  icon("mango", "Mango", "🥭", "Fruit", "1f96d"),
  icon("banana", "Banana", "🍌", "Fruit", "1f34c"),
  icon("jackfruit", "Jackfruit", "🍈", "Fruit", "1f348"),
  icon("lychee", "Lychee", "🍒", "Fruit", "1f352"),
  icon("watermelon", "Watermelon", "🍉", "Fruit", "1f349"),
  icon("pineapple", "Pineapple", "🍍", "Fruit", "1f34d"),
  icon("orange", "Orange", "🍊", "Fruit", "1f34a"),
  icon("lemon", "Lemon", "🍋", "Fruit", "1f34b"),
  icon("guava", "Guava", "🍐", "Fruit", "1f350"),
  icon("coconut", "Coconut", "🥥", "Fruit", "1f965"),
  icon("grape", "Grapes", "🍇", "Fruit", "1f347"),
  icon("strawberry", "Strawberry", "🍓", "Fruit", "1f353"),
  icon("tomato", "Tomato", "🍅", "Vegetable", "1f345"),
  icon("potato", "Potato", "🥔", "Vegetable", "1f954"),
  icon("onion", "Onion", "🧅", "Vegetable", "1f9c5"),
  icon("carrot", "Carrot", "🥕", "Vegetable", "1f955"),
  icon("brinjal", "Brinjal", "🍆", "Vegetable", "1f346"),
  icon("eggplant", "Eggplant", "🍆", "Vegetable", "1f346"),
  icon("spinach", "Spinach", "🥬", "Vegetable", "1f96c"),
  icon("cucumber", "Cucumber", "🥒", "Vegetable", "1f952"),
  icon("pumpkin", "Pumpkin", "🎃", "Vegetable", "1f383"),
  icon("cauliflower", "Cauliflower", "🥦", "Vegetable", "1f966"),
  icon("rice", "Rice", "🌾", "Rice & Grain", "1f33e"),
  icon("paddy", "Rice", "🌾", "Rice & Grain", "1f33e"),
  icon("wheat", "Wheat", "🌾", "Rice & Grain", "1f33e"),
  icon("corn", "Maize / Corn", "🌽", "Rice & Grain", "1f33d"),
  icon("maize", "Maize / Corn", "🌽", "Rice & Grain", "1f33d"),
  icon("lentil", "Lentil", "🌱", "Rice & Grain", "1f331"),
  icon("fish", "Fish", "🐟", "Fish", "1f41f"),
  icon("prawn", "Prawn", "🍤", "Fish", "1f364"),
  icon("milk", "Milk", "🥛", "Honey & Dairy", "1f95b"),
  icon("honey", "Honey", "🍯", "Honey & Dairy", "1f36f"),
  icon("cheese", "Cheese", "🧀", "Honey & Dairy", "1f9c0"),
  icon("butter", "Butter", "🧈", "Honey & Dairy", "1f9c8"),
  icon("egg", "Egg", "🥚", "Honey & Dairy", "1f95a"),
  icon("chili", "Chili", "🌶️", "Spice", "1f336"),
  icon("chilli", "Chili", "🌶️", "Spice", "1f336"),
  icon("turmeric", "Turmeric", "🌿", "Spice", "1f33f"),
  icon("garlic", "Garlic", "🧄", "Spice", "1f9c4"),
  icon("ginger", "Ginger", "🧄", "Spice", "1f9c4"),
];

export const CATEGORY_EMOJI: Record<CropCategory, string> = {
  Fruit: "🍎",
  Vegetable: "🥬",
  "Rice & Grain": "🌾",
  Fish: "🐟",
  "Honey & Dairy": "🍯",
  Spice: "🌶️",
};

const CATEGORY_ICON_CODE: Record<CropCategory, string> = {
  Fruit: "1f34e",
  Vegetable: "1f96c",
  "Rice & Grain": "1f33e",
  Fish: "1f41f",
  "Honey & Dairy": "1f36f",
  Spice: "1f336",
};

/** Icon used when a crop has no image, based on its name then its category. */
export function findCropIcon(
  name?: string,
  category?: CropCategory,
): CropIconSuggestion | undefined {
  const normalized = (name ?? "").trim().toLowerCase();
  if (normalized) {
    const match = CROP_ICON_SUGGESTIONS.find((item) =>
      normalized.includes(item.key),
    );
    if (match) return match;
  }
  if (category) {
    return {
      key: category.toLowerCase(),
      label: category,
      emoji: CATEGORY_EMOJI[category],
      category,
      image: twemojiIcon(CATEGORY_ICON_CODE[category]),
    };
  }
  return undefined;
}
