import { IngredientCategory } from '../common/domain/ingredient-category';
import { Unit } from '../common/domain/quantity';
import { AddGroceryItemDto } from '../grocery-lists/dto/add-grocery-item.dto';
import { CreatePantryItemDto } from '../pantry/dto/create-pantry-item.dto';
import { MealSlot } from '../planner/entities/planned-meal.entity';
import { CreateRecipeDto } from '../recipes/dto/create-recipe.dto';
import { RecipeVisibility } from '../recipes/entities/recipe.entity';
import { UpdatePreferencesDto } from '../users/dto/update-preferences.dto';

/** Username of the fuller demo account; if it already exists, its data is already stored. */
export const TEST_CHEF_USERNAME = 'test-chef';

/** First and last day (inclusive) of the test chef's planner. */
export const TEST_CHEF_PLAN_START = '2026-12-03';
export const TEST_CHEF_PLAN_END = '2026-12-13';

/**
 * A high-protein cut of about 2,400 kcal a day (160 g protein, 290 g carbs, 65 g fat). The planned
 * days below land close to it.
 */
export const TEST_CHEF_PREFERENCES: UpdatePreferencesDto = {
  defaultServings: 1,
  dailyCalories: 2400,
  macroGoals: { protein: 160, carbohydrates: 290, fat: 65 },
};

/** Keys for the test chef's recipes, used by the weekly plan below. */
export type TestChefRecipeKey =
  | 'eggBagel'
  | 'oatmeal'
  | 'yogurtBowl'
  | 'riceCakes'
  | 'snackBox'
  | 'turkeySandwich'
  | 'beefBowl'
  | 'turkeyRigatoni'
  | 'tunaPotatoes'
  | 'salmon';

/** The test chef's recipes: simple, repeatable meal-prep food built from one grocery run. */
export const TEST_CHEF_RECIPES: Readonly<Record<TestChefRecipeKey, CreateRecipeDto>> = {
  eggBagel: {
    title: 'BBQ Fried Egg Bagel',
    description: 'Two fried eggs on a toasted plain bagel with a swipe of BBQ sauce.',
    servings: 1,
    prepTimeMinutes: 10,
    ingredients: [
      { name: 'Plain bagel', quantity: { amount: 1, unit: Unit.Piece } },
      { name: 'Eggs', quantity: { amount: 2, unit: Unit.Piece } },
      { name: 'BBQ sauce', quantity: { amount: 1, unit: Unit.Tablespoon } },
      { name: 'Cooking spray', quantity: { amount: 1, unit: Unit.Teaspoon } },
    ],
    steps: [
      'Toast the bagel halves.',
      'Fry the eggs in a sprayed pan until the whites set, about 3 minutes.',
      'Spread BBQ sauce on the bagel, add the eggs, and close it up.',
    ],
    nutrition: { calories: 470, protein: 24, fat: 14, carbohydrates: 62 },
    visibility: RecipeVisibility.Public,
    tags: ['Breakfast', 'Quick'],
  },
  oatmeal: {
    title: 'Protein Blueberry Oatmeal',
    description: 'Quick oats with Greek yogurt stirred in, topped with blueberries and raw honey.',
    servings: 1,
    prepTimeMinutes: 5,
    ingredients: [
      { name: 'Quick oats', quantity: { amount: 0.75, unit: Unit.Cup } },
      { name: 'Water', quantity: { amount: 1.25, unit: Unit.Cup } },
      { name: 'Nonfat Greek yogurt', quantity: { amount: 0.75, unit: Unit.Cup } },
      { name: 'Blueberries', quantity: { amount: 0.5, unit: Unit.Cup } },
      { name: 'Raw honey', quantity: { amount: 1, unit: Unit.Teaspoon } },
    ],
    steps: [
      'Microwave the oats and water for 90 seconds, then let them sit for a minute.',
      'Stir in the Greek yogurt.',
      'Top with blueberries and a drizzle of honey.',
    ],
    nutrition: { calories: 420, protein: 26, fat: 6, carbohydrates: 68 },
    visibility: RecipeVisibility.Public,
    tags: ['Breakfast', 'High Protein', 'Vegetarian', 'Budget'],
  },
  yogurtBowl: {
    title: 'Kiwi Greek Yogurt Bowl',
    description: 'A cold, high-protein bowl for breakfast or an evening snack.',
    servings: 1,
    prepTimeMinutes: 3,
    ingredients: [
      { name: 'Nonfat Greek yogurt', quantity: { amount: 1.25, unit: Unit.Cup } },
      { name: 'Kiwis', quantity: { amount: 2, unit: Unit.Piece } },
      { name: 'Raw honey', quantity: { amount: 1, unit: Unit.Teaspoon } },
    ],
    steps: ['Spoon the yogurt into a bowl.', 'Peel and slice the kiwis on top, then add honey.'],
    nutrition: { calories: 280, protein: 25, fat: 1, carbohydrates: 44 },
    visibility: RecipeVisibility.Public,
    tags: ['Breakfast', 'Snack', 'High Protein', 'Vegetarian'],
  },
  riceCakes: {
    title: 'Peanut Butter Banana Rice Cakes',
    description: 'Salt-free rice cakes with peanut butter and sliced banana. The go-to snack.',
    servings: 1,
    prepTimeMinutes: 3,
    ingredients: [
      { name: 'Salt-free rice cakes', quantity: { amount: 2, unit: Unit.Piece } },
      { name: 'Peanut butter', quantity: { amount: 2, unit: Unit.Tablespoon } },
      { name: 'Banana', quantity: { amount: 1, unit: Unit.Piece } },
    ],
    steps: ['Spread the peanut butter over the rice cakes.', 'Slice the banana on top.'],
    nutrition: { calories: 390, protein: 11, fat: 17, carbohydrates: 52 },
    visibility: RecipeVisibility.Public,
    tags: ['Snack', 'Quick', 'Vegetarian', 'Budget'],
  },
  snackBox: {
    title: 'Crunchy Snack Box',
    description: 'Baby carrots, a handful of mixed nuts, and a few pickle spears.',
    servings: 1,
    prepTimeMinutes: 2,
    ingredients: [
      { name: 'Baby carrots', quantity: { amount: 1, unit: Unit.Cup } },
      { name: 'Mixed nuts', quantity: { amount: 1, unit: Unit.Ounce } },
      { name: 'Pickle spears', quantity: { amount: 3, unit: Unit.Piece } },
    ],
    steps: ['Pack everything into a container and keep it cold until snack time.'],
    nutrition: { calories: 260, protein: 7, fat: 18, carbohydrates: 20 },
    visibility: RecipeVisibility.Private,
    tags: ['Snack', 'Vegetarian'],
  },
  turkeySandwich: {
    title: 'Honey Turkey Dijon Sandwich',
    description: 'Whole wheat bread, honey turkey breast, and Dijon mustard. Lunch in two minutes.',
    servings: 1,
    prepTimeMinutes: 3,
    ingredients: [
      { name: 'Whole wheat sandwich bread', quantity: { amount: 2, unit: Unit.Piece } },
      { name: 'Honey turkey deli meat', quantity: { amount: 4, unit: Unit.Ounce } },
      { name: 'Dijon mustard', quantity: { amount: 1, unit: Unit.Tablespoon } },
    ],
    steps: ['Spread Dijon on both slices of bread.', 'Pile on the turkey and close it up.'],
    nutrition: { calories: 340, protein: 30, fat: 6, carbohydrates: 40 },
    visibility: RecipeVisibility.Public,
    tags: ['Lunch', 'Quick', 'High Protein'],
  },
  beefBowl: {
    title: 'BBQ Beef Rice Bowls',
    description:
      'Meal-prep bowls of lean ground beef, rice, and corn, finished with BBQ sauce and cottage cheese.',
    servings: 4,
    prepTimeMinutes: 30,
    ingredients: [
      { name: 'Lean ground beef (90/10)', quantity: { amount: 2, unit: Unit.Pound } },
      { name: 'White rice', quantity: { amount: 1.5, unit: Unit.Cup } },
      { name: 'Frozen corn', quantity: { amount: 2, unit: Unit.Cup } },
      { name: 'BBQ sauce', quantity: { amount: 0.5, unit: Unit.Cup } },
      { name: '2% cottage cheese', quantity: { amount: 2, unit: Unit.Cup } },
    ],
    steps: [
      'Cook the rice.',
      'Brown the beef in a large pan, breaking it up, and drain any fat.',
      'Stir in the corn and cook until hot, then add the BBQ sauce.',
      'Divide the rice and beef between four containers.',
      'Top each bowl with half a cup of cottage cheese when serving.',
    ],
    nutrition: { calories: 640, protein: 50, fat: 17, carbohydrates: 68 },
    visibility: RecipeVisibility.Public,
    tags: ['Meal Prep', 'High Protein', 'Dinner'],
  },
  turkeyRigatoni: {
    title: 'BBQ Turkey Rigatoni',
    description: 'Extra-lean ground turkey and mezzi rigatoni in BBQ sauce, with cottage cheese.',
    servings: 4,
    prepTimeMinutes: 25,
    ingredients: [
      { name: 'Ground turkey (99/1)', quantity: { amount: 2, unit: Unit.Pound } },
      { name: 'Mezzi rigatoni', quantity: { amount: 340, unit: Unit.Gram } },
      { name: 'Frozen green beans', quantity: { amount: 2, unit: Unit.Cup } },
      { name: 'BBQ sauce', quantity: { amount: 0.5, unit: Unit.Cup } },
      { name: '2% cottage cheese', quantity: { amount: 2, unit: Unit.Cup } },
    ],
    steps: [
      'Boil the rigatoni in salted water, adding the green beans for the last 3 minutes.',
      'Brown the turkey in a large pan and season with salt and pepper.',
      'Drain the pasta and beans, then toss everything with the BBQ sauce.',
      'Portion into four containers and top with cottage cheese when serving.',
    ],
    nutrition: { calories: 620, protein: 56, fat: 5, carbohydrates: 86 },
    visibility: RecipeVisibility.Public,
    tags: ['Meal Prep', 'High Protein', 'Dinner'],
  },
  tunaPotatoes: {
    title: 'BBQ Tuna Potato Bowl',
    description: 'Roasted cubed yellow potatoes with albacore tuna, BBQ sauce, and cottage cheese.',
    servings: 2,
    prepTimeMinutes: 35,
    ingredients: [
      { name: 'Yellow potatoes', quantity: { amount: 1.5, unit: Unit.Pound } },
      { name: 'Albacore tuna', quantity: { amount: 2, unit: Unit.Can } },
      { name: 'BBQ sauce', quantity: { amount: 4, unit: Unit.Tablespoon } },
      { name: '2% cottage cheese', quantity: { amount: 1, unit: Unit.Cup } },
      { name: 'Olive oil', quantity: { amount: 1, unit: Unit.Teaspoon } },
    ],
    steps: [
      'Heat the oven to 425°F.',
      'Cube the potatoes, toss with oil, salt, and pepper, and roast for 25 minutes.',
      'Drain the tuna and flake it over the potatoes.',
      'Finish with BBQ sauce and a scoop of cottage cheese.',
    ],
    nutrition: { calories: 500, protein: 46, fat: 6, carbohydrates: 64 },
    visibility: RecipeVisibility.Public,
    tags: ['High Protein', 'Budget', 'Lunch'],
  },
  salmon: {
    title: 'Salmon with Mashed Potatoes and Green Beans',
    description:
      'Pan-seared salmon with creamy mashed yellow potatoes, green beans, and blistered cherry tomatoes.',
    servings: 2,
    prepTimeMinutes: 40,
    ingredients: [
      { name: 'Salmon fillets', quantity: { amount: 12, unit: Unit.Ounce } },
      { name: 'Yellow potatoes', quantity: { amount: 1, unit: Unit.Pound } },
      { name: 'Frozen green beans', quantity: { amount: 2, unit: Unit.Cup } },
      { name: 'Cherry tomatoes', quantity: { amount: 1, unit: Unit.Cup } },
      { name: 'Milk', quantity: { amount: 0.25, unit: Unit.Cup } },
      { name: 'Butter', quantity: { amount: 1, unit: Unit.Tablespoon } },
      { name: 'Olive oil', quantity: { amount: 1, unit: Unit.Tablespoon } },
    ],
    steps: [
      'Boil the potatoes until fork-tender, about 15 minutes, then mash with the milk and butter.',
      'Steam the green beans.',
      'Season the salmon and sear it skin-side down in oil for 4 minutes, then flip for 3 more.',
      'Blister the cherry tomatoes in the same pan for 2 minutes.',
      'Plate the salmon over the mash with the beans and tomatoes.',
    ],
    nutrition: { calories: 640, protein: 44, fat: 25, carbohydrates: 55 },
    visibility: RecipeVisibility.Public,
    tags: ['Dinner', 'Seafood', 'High Protein'],
  },
};

/** One planned meal: which recipe, in which slot, and how many servings. */
export type PlannedEntry = readonly [MealSlot, TestChefRecipeKey, number];

const B = MealSlot.Breakfast;
const L = MealSlot.Lunch;
const S = MealSlot.Snack;
const D = MealSlot.Dinner;

/**
 * The repeating week, indexed by day of the week (0 = Sunday). Each day is about 2,250–2,400 kcal
 * with 145–170 g of protein. Meal-prep bowls are cooked Sunday and Wednesday, and salmon is the
 * Friday and Sunday dinner.
 */
export const TEST_CHEF_WEEK: readonly (readonly PlannedEntry[])[] = [
  // Sunday
  [
    [B, 'oatmeal', 1],
    [L, 'turkeySandwich', 2],
    [S, 'riceCakes', 1],
    [D, 'salmon', 1],
    [S, 'yogurtBowl', 1],
  ],
  // Monday
  [
    [B, 'eggBagel', 1],
    [L, 'beefBowl', 1],
    [S, 'riceCakes', 1],
    [D, 'turkeyRigatoni', 1],
    [S, 'snackBox', 1],
  ],
  // Tuesday
  [
    [B, 'oatmeal', 1],
    [L, 'turkeySandwich', 2],
    [S, 'riceCakes', 1],
    [D, 'beefBowl', 1],
    [S, 'snackBox', 1],
  ],
  // Wednesday
  [
    [B, 'eggBagel', 1],
    [L, 'turkeyRigatoni', 1],
    [S, 'riceCakes', 1],
    [D, 'tunaPotatoes', 1],
    [S, 'yogurtBowl', 1],
  ],
  // Thursday
  [
    [B, 'oatmeal', 1],
    [L, 'tunaPotatoes', 1],
    [S, 'riceCakes', 1],
    [D, 'beefBowl', 1],
    [S, 'yogurtBowl', 1],
  ],
  // Friday
  [
    [B, 'yogurtBowl', 1],
    [L, 'turkeySandwich', 2],
    [S, 'riceCakes', 1],
    [D, 'salmon', 1],
    [S, 'snackBox', 1],
  ],
  // Saturday
  [
    [B, 'eggBagel', 1],
    [L, 'turkeyRigatoni', 1],
    [S, 'riceCakes', 1],
    [D, 'beefBowl', 1],
    [S, 'yogurtBowl', 1],
  ],
];

/** What is already in the test chef's kitchen. */
export const TEST_CHEF_PANTRY: readonly CreatePantryItemDto[] = [
  { name: 'White rice', quantity: { amount: 2, unit: Unit.Kilogram } },
  { name: 'Mezzi rigatoni', quantity: { amount: 2, unit: Unit.Box } },
  { name: 'Quick oats', quantity: { amount: 1, unit: Unit.Box } },
  { name: 'Peanut butter', quantity: { amount: 1, unit: Unit.Jar } },
  { name: 'BBQ sauce', quantity: { amount: 1, unit: Unit.Bottle } },
  { name: 'Dijon mustard', quantity: { amount: 1, unit: Unit.Jar } },
  { name: 'Raw honey', quantity: { amount: 1, unit: Unit.Bottle } },
  {
    name: 'Salt-free rice cakes',
    quantity: { amount: 1, unit: Unit.Bag },
    category: IngredientCategory.Snacks,
  },
  {
    name: 'Albacore tuna',
    quantity: { amount: 3, unit: Unit.Can },
    category: IngredientCategory.Protein,
  },
  {
    name: 'Mixed nuts',
    quantity: { amount: 1, unit: Unit.Jar },
    category: IngredientCategory.Snacks,
  },
  {
    name: 'Frozen green beans',
    quantity: { amount: 1, unit: Unit.Bag },
    category: IngredientCategory.Frozen,
  },
  {
    name: 'Frozen corn',
    quantity: { amount: 1, unit: Unit.Bag },
    category: IngredientCategory.Frozen,
  },
  { name: 'Eggs', quantity: { amount: 8, unit: Unit.Piece }, expiresOn: '2026-12-22' },
  {
    name: 'Plain bagels',
    quantity: { amount: 4, unit: Unit.Piece },
    expiresOn: '2026-12-10',
    category: IngredientCategory.Carbs,
  },
  {
    name: 'Grillo pickles',
    quantity: { amount: 1, unit: Unit.Jar },
    expiresOn: '2027-01-15',
    category: IngredientCategory.Produce,
  },
  {
    name: '2% cottage cheese',
    quantity: { amount: 1, unit: Unit.Carton },
    expiresOn: '2026-12-09',
    category: IngredientCategory.Dairy,
  },
];

/** A grocery item and whether it is already checked off. */
export type SeedGroceryItem = AddGroceryItemDto & { readonly purchased?: boolean };

/** The test chef's own weekly shopping list. */
export const TEST_CHEF_WEEKLY_LIST: readonly SeedGroceryItem[] = [
  { name: 'Bananas', quantity: { amount: 6, unit: Unit.Pound }, purchased: true },
  {
    name: 'Nonfat plain Greek yogurt',
    quantity: { amount: 64, unit: Unit.Ounce },
    purchased: true,
  },
  { name: 'Blueberries', quantity: { amount: 2, unit: Unit.Cup } },
  { name: 'Kiwis', quantity: { amount: 6, unit: Unit.Piece } },
  {
    name: '2% cottage cheese',
    quantity: { amount: 2, unit: Unit.Carton },
    category: IngredientCategory.Dairy,
  },
  { name: 'Lean ground beef (90/10)', quantity: { amount: 2, unit: Unit.Pound } },
  { name: 'Ground turkey (99/1)', quantity: { amount: 2, unit: Unit.Pound } },
  {
    name: 'Honey turkey deli meat',
    quantity: { amount: 1, unit: Unit.Pound },
    category: IngredientCategory.Protein,
  },
  {
    name: 'Salmon fillets',
    quantity: { amount: 24, unit: Unit.Ounce },
    category: IngredientCategory.Protein,
  },
  {
    name: 'Yellow potatoes',
    quantity: { amount: 1, unit: Unit.Bag },
    category: IngredientCategory.Produce,
  },
  { name: 'Cherry tomatoes', quantity: { amount: 1, unit: Unit.Box } },
  {
    name: 'Whole wheat sandwich bread',
    quantity: { amount: 1, unit: Unit.Bag },
    category: IngredientCategory.Carbs,
  },
  {
    name: 'Baby carrots',
    quantity: { amount: 1, unit: Unit.Bag },
    category: IngredientCategory.Produce,
  },
  {
    name: 'Plain bagels',
    quantity: { amount: 1, unit: Unit.Bag },
    category: IngredientCategory.Carbs,
  },
];

/** Items on the list the test chef shares with the demo chef, with who added each one. */
export const SHARED_LIST_NAME = 'Costco Run (split with Demo Chef)';
export const SHARED_LIST_ITEMS: readonly (SeedGroceryItem & { readonly by: 'test' | 'demo' })[] = [
  { by: 'test', name: 'Eggs', quantity: { amount: 24, unit: Unit.Piece } },
  {
    by: 'test',
    name: 'Jasmine rice',
    quantity: { amount: 1, unit: Unit.Bag },
    category: IngredientCategory.Carbs,
  },
  {
    by: 'test',
    name: 'Mixed nuts',
    quantity: { amount: 1, unit: Unit.Jar },
    category: IngredientCategory.Snacks,
    purchased: true,
  },
  {
    by: 'test',
    name: 'Bananas',
    quantity: { amount: 3, unit: Unit.Pound },
  },
  { by: 'demo', name: 'Chicken thighs', quantity: { amount: 3, unit: Unit.Pound } },
  { by: 'demo', name: 'Olive oil', quantity: { amount: 1, unit: Unit.Bottle }, purchased: true },
  { by: 'demo', name: 'Butter', quantity: { amount: 1, unit: Unit.Pound } },
  { by: 'demo', name: 'Parmesan cheese', quantity: { amount: 8, unit: Unit.Ounce } },
];

/** Reviews other demo accounts leave on the test chef's recipes. */
export const REVIEWS_OF_TEST_CHEF: readonly {
  readonly by: 'demo-chef' | 'demo-reviewer';
  readonly recipe: TestChefRecipeKey;
  readonly rating: number;
  readonly comment: string;
}[] = [
  {
    by: 'demo-reviewer',
    recipe: 'beefBowl',
    rating: 5,
    comment:
      'Made four of these on Sunday and lunch was handled all week. The cottage cheese works.',
  },
  {
    by: 'demo-reviewer',
    recipe: 'eggBagel',
    rating: 4,
    comment: 'BBQ sauce on eggs sounded strange but it is great. I added a slice of cheese.',
  },
  {
    by: 'demo-chef',
    recipe: 'salmon',
    rating: 5,
    comment: 'Restaurant-level dinner for very little effort. The blistered tomatoes make it.',
  },
  {
    by: 'demo-chef',
    recipe: 'riceCakes',
    rating: 4,
    comment: 'Perfect pre-workout snack. A sprinkle of cinnamon on top is a nice upgrade.',
  },
  {
    by: 'demo-reviewer',
    recipe: 'turkeyRigatoni',
    rating: 4,
    comment: 'Very lean and filling. I would add some garlic to the turkey next time.',
  },
];

/** Reviews the test chef leaves on the demo chef's recipes, by recipe title. */
export const REVIEWS_BY_TEST_CHEF: readonly {
  readonly title: string;
  readonly rating: number;
  readonly comment: string;
}[] = [
  {
    title: 'Garlic Butter Chicken and Rice',
    rating: 4,
    comment: 'Great flavor. I swapped in chicken breast to fit my macros and it still held up.',
  },
  {
    title: 'Peanut Butter Overnight Oats',
    rating: 5,
    comment: 'Made with nonfat Greek yogurt for extra protein. Now on my weekly rotation.',
  },
];

/** Titles of the demo chef's recipes the test chef saves. */
export const SAVED_BY_TEST_CHEF: readonly string[] = [
  'Peanut Butter Overnight Oats',
  'Garlic Butter Chicken and Rice',
];
