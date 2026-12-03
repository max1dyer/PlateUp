import { Module } from '@nestjs/common';
import { GroceryListsModule } from '../grocery-lists/grocery-lists.module';
import { PantryModule } from '../pantry/pantry.module';
import { PlannerModule } from '../planner/planner.module';
import { RecipesModule } from '../recipes/recipes.module';
import { UsersModule } from '../users/users.module';
import { DemoDataSeeder } from './demo-data.seeder';
import { TestChefSeeder } from './test-chef.seeder';

/** Loads the demo accounts and their data on first start; see `DemoDataSeeder`. */
@Module({
  imports: [UsersModule, RecipesModule, PlannerModule, PantryModule, GroceryListsModule],
  providers: [DemoDataSeeder, TestChefSeeder],
})
export class SeedModule {}
