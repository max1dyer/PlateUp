import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { addDays, daysBetween } from '../common/domain/calendar-date';
import { GroceryListsService } from '../grocery-lists/grocery-lists.service';
import { PantryService } from '../pantry/pantry.service';
import { PlannerService } from '../planner/planner.service';
import { Recipe } from '../recipes/entities/recipe.entity';
import { RecipesService } from '../recipes/recipes.service';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { DEMO_AUTHOR_USERNAME, DEMO_REVIEWER_USERNAME } from './demo-accounts';
import {
  REVIEWS_BY_TEST_CHEF,
  REVIEWS_OF_TEST_CHEF,
  SAVED_BY_TEST_CHEF,
  SeedGroceryItem,
  SHARED_LIST_ITEMS,
  SHARED_LIST_NAME,
  TEST_CHEF_PANTRY,
  TEST_CHEF_PLAN_END,
  TEST_CHEF_PLAN_START,
  TEST_CHEF_PREFERENCES,
  TEST_CHEF_RECIPES,
  TEST_CHEF_USERNAME,
  TEST_CHEF_WEEK,
  TEST_CHEF_WEEKLY_LIST,
  TestChefRecipeKey,
} from './test-chef.data';

/** Today's date (`YYYY-MM-DD`) in the server's time zone. */
function localToday(): string {
  const now = new Date();
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * Adds `test-chef`, a demo account with fuller data than `demo-chef`: ten meal-prep recipes,
 * macro goals, a planner filled from `TEST_CHEF_PLAN_START` to `TEST_CHEF_PLAN_END` (days before
 * today marked eaten), a stocked pantry, a weekly grocery list, a list shared with the demo chef,
 * and reviews and saves between it and the other demo accounts. Runs only when `test-chef` does
 * not exist yet. Expects `demo-chef` and `demo-reviewer` to exist (see `DemoDataSeeder`).
 */
@Injectable()
export class TestChefSeeder {
  private readonly logger = new Logger(TestChefSeeder.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly recipesService: RecipesService,
    private readonly plannerService: PlannerService,
    private readonly pantryService: PantryService,
    private readonly groceryListsService: GroceryListsService,
  ) {}

  /** Seeds the account unless it exists; `today` decides which planned meals count as eaten. */
  public async seed(today: string = localToday()): Promise<void> {
    if (await this.findUser(TEST_CHEF_USERNAME)) {
      this.logger.log('Test chef data already present');
      return;
    }
    const demoChef = await this.usersService.findByUsername(DEMO_AUTHOR_USERNAME);
    const reviewer = await this.usersService.findByUsername(DEMO_REVIEWER_USERNAME);
    const chef = await this.usersService.register({
      username: TEST_CHEF_USERNAME,
      displayName: 'Test Chef',
      bio: 'Lifts four days a week and meal-preps on Sundays. High protein, simple food, one grocery run.',
    });
    await this.usersService.updatePreferences(chef.id, TEST_CHEF_PREFERENCES);

    const recipes = await this.createRecipes(chef.id);
    await this.fillPlanner(chef.id, recipes, today);
    for (const item of TEST_CHEF_PANTRY) {
      await this.pantryService.add(chef.id, item);
    }
    await this.createWeeklyList(chef.id);
    await this.createSharedList(chef, demoChef);
    await this.addReviews(chef, demoChef, reviewer, recipes);

    this.logger.log(`Seeded ${TEST_CHEF_USERNAME} with ${Object.keys(recipes).length} recipes`);
  }

  /** Creates the recipes one at a time, so they keep the order they are listed in. */
  private async createRecipes(chefId: string): Promise<Record<TestChefRecipeKey, Recipe>> {
    const recipes = {} as Record<TestChefRecipeKey, Recipe>;
    for (const [key, dto] of Object.entries(TEST_CHEF_RECIPES)) {
      recipes[key as TestChefRecipeKey] = await this.recipesService.create(chefId, dto);
    }
    return recipes;
  }

  /** Plans every day of the range from the weekly template, marking days before today eaten. */
  private async fillPlanner(
    chefId: string,
    recipes: Record<TestChefRecipeKey, Recipe>,
    today: string,
  ): Promise<void> {
    const days = daysBetween(TEST_CHEF_PLAN_START, TEST_CHEF_PLAN_END);
    for (let offset = 0; offset <= days; offset++) {
      const date = addDays(TEST_CHEF_PLAN_START, offset);
      const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
      for (const [slot, key, servings] of TEST_CHEF_WEEK[weekday]) {
        const meal = await this.plannerService.plan(chefId, {
          recipeId: recipes[key].id,
          date,
          slot,
          servings,
        });
        if (date < today) {
          await this.plannerService.update(chefId, meal.id, { eaten: true });
        }
      }
    }
  }

  /** The test chef's own shopping list for the week. */
  private async createWeeklyList(chefId: string): Promise<void> {
    const list = await this.groceryListsService.create(chefId, { name: 'Weekly Groceries' });
    for (const item of TEST_CHEF_WEEKLY_LIST) {
      await this.addItem(chefId, list.id, item);
    }
  }

  /** A live list shared with the demo chef, where both of them add and check off items. */
  private async createSharedList(chef: User, demoChef: User): Promise<void> {
    const list = await this.groceryListsService.create(chef.id, { name: SHARED_LIST_NAME });
    await this.groceryListsService.addMember(chef.id, list.id, { username: demoChef.username });
    for (const { by, ...item } of SHARED_LIST_ITEMS) {
      await this.addItem(by === 'test' ? chef.id : demoChef.id, list.id, item);
    }
  }

  /** Adds an item as `userId` and checks it off when it is marked purchased. */
  private async addItem(userId: string, listId: string, item: SeedGroceryItem): Promise<void> {
    const { purchased, ...dto } = item;
    const list = await this.groceryListsService.addItem(userId, listId, dto);
    if (purchased) {
      const added = list.items.find((each) => each.name === dto.name);
      if (added) {
        await this.groceryListsService.updateItem(userId, listId, added.id, { purchased: true });
      }
    }
  }

  /**
   * Reviews from the other demo accounts on the test chef's recipes, and the test chef's reviews
   * and saves of the demo chef's recipes (skipped if the demo chef no longer has them).
   */
  private async addReviews(
    chef: User,
    demoChef: User,
    reviewer: User,
    recipes: Record<TestChefRecipeKey, Recipe>,
  ): Promise<void> {
    for (const { by, recipe, rating, comment } of REVIEWS_OF_TEST_CHEF) {
      const author = by === DEMO_AUTHOR_USERNAME ? demoChef : reviewer;
      await this.recipesService.review(recipes[recipe].id, author.id, { rating, comment });
    }
    const demoRecipes = (await this.recipesService.findAllVisibleTo(chef.id)).filter(
      (recipe) => recipe.authorId === demoChef.id,
    );
    const byTitle = (title: string): Recipe | undefined =>
      demoRecipes.find((recipe) => recipe.title === title);
    for (const { title, rating, comment } of REVIEWS_BY_TEST_CHEF) {
      const recipe = byTitle(title);
      if (recipe) {
        await this.recipesService.review(recipe.id, chef.id, { rating, comment });
      }
    }
    for (const title of SAVED_BY_TEST_CHEF) {
      const recipe = byTitle(title);
      if (recipe) {
        await this.usersService.saveRecipe(chef.id, recipe.id);
      }
    }
  }

  /** The user with this username, or null. */
  private async findUser(username: string): Promise<User | null> {
    try {
      return await this.usersService.findByUsername(username);
    } catch (error) {
      if (error instanceof NotFoundException) {
        return null;
      }
      throw error;
    }
  }
}
