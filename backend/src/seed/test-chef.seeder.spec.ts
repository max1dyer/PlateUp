import { Test, TestingModule } from '@nestjs/testing';
import { GroceryListsModule } from '../grocery-lists/grocery-lists.module';
import { GroceryListsService } from '../grocery-lists/grocery-lists.service';
import { PantryModule } from '../pantry/pantry.module';
import { PantryService } from '../pantry/pantry.service';
import { PlannerModule } from '../planner/planner.module';
import { PlannerService } from '../planner/planner.service';
import { RecipesModule } from '../recipes/recipes.module';
import { RecipesService } from '../recipes/recipes.service';
import { UsersModule } from '../users/users.module';
import { UsersService } from '../users/users.service';
import { DEMO_AUTHOR_USERNAME } from './demo-accounts';
import { DemoDataSeeder } from './demo-data.seeder';
import {
  TEST_CHEF_PANTRY,
  TEST_CHEF_RECIPES,
  TEST_CHEF_USERNAME,
  TEST_CHEF_WEEK,
} from './test-chef.data';
import { TestChefSeeder } from './test-chef.seeder';

describe('TestChefSeeder', () => {
  let moduleRef: TestingModule;
  let users: UsersService;

  beforeEach(async () => {
    delete process.env.DATABASE_URL;
    moduleRef = await Test.createTestingModule({
      imports: [UsersModule, RecipesModule, PlannerModule, PantryModule, GroceryListsModule],
      providers: [TestChefSeeder],
    }).compile();
    users = moduleRef.get(UsersService);
    // The basic demo accounts first, without the test chef the real seeder adds afterwards.
    await new DemoDataSeeder(users, moduleRef.get(RecipesService), {
      seed: jest.fn(),
    } as unknown as TestChefSeeder).onApplicationBootstrap();
    await moduleRef.get(TestChefSeeder).seed('2026-12-07');
  });

  it('creates the account with its recipes, macro goals, and pantry', async () => {
    const chef = await users.findByUsername(TEST_CHEF_USERNAME);
    const recipes = (await moduleRef.get(RecipesService).findAllVisibleTo(chef.id)).filter(
      (recipe) => recipe.authorId === chef.id,
    );

    expect(recipes).toHaveLength(Object.keys(TEST_CHEF_RECIPES).length);
    expect((await users.getPreferences(chef.id)).dailyCalories).toBe(2400);
    expect(await moduleRef.get(PantryService).findAll(chef.id)).toHaveLength(
      TEST_CHEF_PANTRY.length,
    );
    expect((await users.getSavedRecipes(chef.id)).length).toBeGreaterThan(0);
  });

  it('fills the planner through Dec 13, marking the days before today eaten', async () => {
    const chef = await users.findByUsername(TEST_CHEF_USERNAME);
    const meals = await moduleRef
      .get(PlannerService)
      .findBetween(chef.id, '2026-12-01', '2026-12-31');
    const perWeek = TEST_CHEF_WEEK.reduce((total, day) => total + day.length, 0);

    expect(meals.length).toBeGreaterThan(perWeek);
    expect(meals[0].date).toBe('2026-12-03');
    expect(meals[meals.length - 1].date).toBe('2026-12-13');
    expect(meals.filter((meal) => meal.date < '2026-12-07').every((meal) => meal.eaten)).toBe(true);
    expect(meals.some((meal) => meal.date >= '2026-12-07' && meal.eaten)).toBe(false);
  });

  it('shares a grocery list with the demo chef and reviews recipes both ways', async () => {
    const chef = await users.findByUsername(TEST_CHEF_USERNAME);
    const demoChef = await users.findByUsername(DEMO_AUTHOR_USERNAME);
    const recipes = await moduleRef.get(RecipesService).findAllVisibleTo(demoChef.id);

    const demoLists = await moduleRef.get(GroceryListsService).findAll(demoChef.id);
    expect(demoLists.some((list) => list.isOwnedBy(chef.id))).toBe(true);
    expect(recipes.some((recipe) => recipe.authorId === chef.id && recipe.numRatings > 0)).toBe(
      true,
    );
    expect(recipes.some((recipe) => recipe.authorId === demoChef.id && recipe.numRatings > 1)).toBe(
      true,
    );
  });

  it('does nothing when the test chef already exists', async () => {
    await moduleRef.get(TestChefSeeder).seed('2026-12-07');

    const chef = await users.findByUsername(TEST_CHEF_USERNAME);
    const lists = await moduleRef.get(GroceryListsService).findAll(chef.id);
    expect(lists).toHaveLength(2);
  });
});
