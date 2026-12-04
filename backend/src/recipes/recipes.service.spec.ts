import { STORED_PHOTO_PREFIX } from '../common/domain/guards';
import { TINY_PNG_DATA_URL } from '../photos/testing/photo.fixtures';
import { PhotosService } from '../photos/photos.service';
import { PhotoRepository } from '../photos/repositories/photo.repository';
import { InMemoryPhotoRepository } from '../photos/repositories/in-memory-photo.repository';
import { ForbiddenException, NotFoundException, ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Unit } from '../common/domain/quantity';
import { RecipeVisibility } from './entities/recipe.entity';
import { RecipesService } from './recipes.service';
import { InMemoryRecipeRepository } from './repositories/in-memory-recipe.repository';
import { RecipeRepository } from './repositories/recipe.repository';
import { buildCreateRecipeDto } from './testing/recipe.fixtures';
import { DomainValidationError } from '../common/errors/domain-validation.error';

describe('RecipesService', () => {
  let service: RecipesService;
  let moduleRef: TestingModule;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      providers: [
        RecipesService,
        { provide: RecipeRepository, useClass: InMemoryRecipeRepository },
        PhotosService,
        { provide: PhotoRepository, useClass: InMemoryPhotoRepository },
      ],
    }).compile();
    service = moduleRef.get(RecipesService);
  });

  it('create stores a recipe owned by the author', async () => {
    const recipe = await service.create('alice', buildCreateRecipeDto());

    expect(recipe.authorId).toBe('alice');
    expect((await service.findOne(recipe.id, 'alice')).toJSON()).toEqual(recipe.toJSON());
  });

  it('create defaults to public visibility', async () => {
    const recipe = await service.create('alice', buildCreateRecipeDto({ visibility: undefined }));
    expect(recipe.visibility).toBe(RecipeVisibility.Public);
  });

  describe('photos', () => {
    const photoCount = async () => (await photoRepository().findAll()).length;
    const photoRepository = () => moduleRef.get(PhotoRepository);

    it('stores an uploaded photo apart from the recipe, which keeps only its path', async () => {
      const recipe = await service.create(
        'alice',
        buildCreateRecipeDto({ thumbnailUrl: TINY_PNG_DATA_URL }),
      );

      expect(recipe.toJSON().thumbnailUrl).toMatch(new RegExp(`^${STORED_PHOTO_PREFIX}`));
      expect(await photoCount()).toBe(1);
    });

    it('keeps web addresses as they are', async () => {
      const recipe = await service.create(
        'alice',
        buildCreateRecipeDto({ thumbnailUrl: 'https://example.com/taco.png' }),
      );

      expect(recipe.toJSON().thumbnailUrl).toBe('https://example.com/taco.png');
      expect(await photoCount()).toBe(0);
    });

    it('deletes the old photo when it is replaced or removed, and with the recipe', async () => {
      const recipe = await service.create(
        'alice',
        buildCreateRecipeDto({ thumbnailUrl: TINY_PNG_DATA_URL }),
      );
      const first = recipe.toJSON().thumbnailUrl;

      const replaced = await service.update(recipe.id, 'alice', {
        thumbnailUrl: TINY_PNG_DATA_URL,
      });
      expect(replaced.toJSON().thumbnailUrl).not.toBe(first);
      expect(await photoCount()).toBe(1);

      await service.update(recipe.id, 'alice', { title: 'Renamed' });
      expect(await photoCount()).toBe(1);

      await service.remove(recipe.id, 'alice');
      expect(await photoCount()).toBe(0);
    });

    it('does not keep the photo of a recipe that failed validation', async () => {
      await expect(
        service.create(
          'alice',
          buildCreateRecipeDto({ title: '', thumbnailUrl: TINY_PNG_DATA_URL }),
        ),
      ).rejects.toThrow(DomainValidationError);
      expect(await photoCount()).toBe(0);
    });
  });

  it('findAllVisibleTo hides other users’ private recipes', async () => {
    await service.create('alice', buildCreateRecipeDto({ title: 'Public' }));
    await service.create(
      'alice',
      buildCreateRecipeDto({ title: 'Secret', visibility: RecipeVisibility.Private }),
    );

    const forBob = await service.findAllVisibleTo('bob');
    const forAlice = await service.findAllVisibleTo('alice');

    expect(forBob.map((recipe) => recipe.title)).toEqual(['Public']);
    expect(forAlice).toHaveLength(2);
  });

  it('findOne treats another user’s private recipe as not found', async () => {
    const recipe = await service.create(
      'alice',
      buildCreateRecipeDto({ visibility: RecipeVisibility.Private }),
    );
    await expect(service.findOne(recipe.id, 'bob')).rejects.toThrow(NotFoundException);
  });

  it('findManyVisibleTo skips missing and hidden recipes', async () => {
    const visible = await service.create('alice', buildCreateRecipeDto());
    const hidden = await service.create(
      'alice',
      buildCreateRecipeDto({ visibility: RecipeVisibility.Private }),
    );

    const result = await service.findManyVisibleTo([visible.id, hidden.id, 'missing'], 'bob');

    expect(result).toEqual([visible]);
  });

  it('update lets the author edit and converts ingredient DTOs', async () => {
    const recipe = await service.create('alice', buildCreateRecipeDto());

    const updated = await service.update(recipe.id, 'alice', {
      title: 'Spicy Chicken and Rice',
      ingredients: [{ name: 'Chili', quantity: { amount: 1, unit: Unit.Teaspoon } }],
    });

    expect(updated.title).toBe('Spicy Chicken and Rice');
    expect(updated.ingredients.map((ingredient) => ingredient.name)).toEqual(['Chili']);
  });

  it('update and remove are forbidden for non-authors', async () => {
    const recipe = await service.create('alice', buildCreateRecipeDto());

    await expect(service.update(recipe.id, 'bob', { title: 'Mine now' })).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.remove(recipe.id, 'bob')).rejects.toThrow(ForbiddenException);
  });

  it('review stores the reviewer’s rating on the recipe', async () => {
    const recipe = await service.create('alice', buildCreateRecipeDto());

    const reviewed = await service.review(recipe.id, 'bob', { rating: 4, comment: 'Solid' });

    expect(reviewed.averageRating).toBe(4);
    expect(reviewed.reviews[0]).toMatchObject({ reviewerId: 'bob', comment: 'Solid' });
  });

  it('review treats another user’s private recipe as not found', async () => {
    const recipe = await service.create(
      'alice',
      buildCreateRecipeDto({ visibility: RecipeVisibility.Private }),
    );

    await expect(service.review(recipe.id, 'bob', { rating: 5 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('remove deletes the recipe', async () => {
    const recipe = await service.create('alice', buildCreateRecipeDto());

    await service.remove(recipe.id, 'alice');

    await expect(service.findOne(recipe.id, 'alice')).rejects.toThrow(NotFoundException);
  });

  describe('sharing', () => {
    const privateRecipe = () =>
      service.create('alice', buildCreateRecipeDto({ visibility: RecipeVisibility.Private }));

    it('a shared private recipe is visible to the recipient until it is revoked', async () => {
      const recipe = await privateRecipe();

      await service.shareWith(recipe.id, 'alice', 'bob');
      expect((await service.findOne(recipe.id, 'bob')).id).toBe(recipe.id);
      expect((await service.findSharedWith('bob')).map((shared) => shared.id)).toEqual([recipe.id]);
      expect(await service.findAllVisibleTo('carol')).toHaveLength(0);

      await service.revokeShare(recipe.id, 'alice', 'bob');
      await expect(service.findOne(recipe.id, 'bob')).rejects.toThrow(NotFoundException);
      expect(await service.findSharedWith('bob')).toHaveLength(0);
    });

    it('refuses sharing twice, with yourself, or revoking what was never shared', async () => {
      const recipe = await privateRecipe();
      await service.shareWith(recipe.id, 'alice', 'bob');

      await expect(service.shareWith(recipe.id, 'alice', 'bob')).rejects.toThrow(ConflictException);
      await expect(service.shareWith(recipe.id, 'alice', 'alice')).rejects.toThrow(
        DomainValidationError,
      );
      await expect(service.revokeShare(recipe.id, 'alice', 'carol')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('only the author can share or revoke', async () => {
      const recipe = await service.create('alice', buildCreateRecipeDto());

      await expect(service.shareWith(recipe.id, 'bob', 'carol')).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.revokeShare(recipe.id, 'bob', 'carol')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
