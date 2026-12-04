import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { STORED_PHOTO_PREFIX } from '../common/domain/guards';
import { PhotosService } from './photos.service';
import { InMemoryPhotoRepository } from './repositories/in-memory-photo.repository';
import { PhotoRepository } from './repositories/photo.repository';
import { TINY_PNG_DATA_URL } from './testing/photo.fixtures';

describe('PhotosService', () => {
  let service: PhotosService;
  let photos: PhotoRepository;
  const keep = (picture: string | null | undefined) => Promise.resolve(picture);
  const idOf = (path: string | null | undefined) => path!.slice(STORED_PHOTO_PREFIX.length);

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [PhotosService, { provide: PhotoRepository, useClass: InMemoryPhotoRepository }],
    }).compile();
    service = moduleRef.get(PhotosService);
    photos = moduleRef.get(PhotoRepository);
  });

  it('stores an upload and hands its path to apply', async () => {
    const path = await service.replace('alice', TINY_PNG_DATA_URL, null, keep);

    expect(path).toMatch(new RegExp(`^${STORED_PHOTO_PREFIX}`));
    expect((await service.findOne(idOf(path))).mimeType).toBe('image/png');
  });

  it('passes web addresses, null, and undefined through without storing anything', async () => {
    expect(await service.replace('alice', 'https://example.com/a.png', null, keep)).toBe(
      'https://example.com/a.png',
    );
    expect(await service.replace('alice', null, null, keep)).toBeNull();
    expect(await service.replace('alice', undefined, null, keep)).toBeUndefined();
    expect(await photos.findAll()).toHaveLength(0);
  });

  it('deletes the new photo again if apply fails', async () => {
    const failing = () => Promise.reject(new Error('invalid recipe'));

    await expect(service.replace('alice', TINY_PNG_DATA_URL, null, failing)).rejects.toThrow(
      'invalid recipe',
    );
    expect(await photos.findAll()).toHaveLength(0);
  });

  it('deletes the previous photo when the picture changes, and keeps it otherwise', async () => {
    const first = (await service.replace('alice', TINY_PNG_DATA_URL, null, keep)) as string;

    await service.replace('alice', first, first, keep);
    await service.replace('alice', undefined, first, keep);
    expect(await photos.findAll()).toHaveLength(1);

    await service.replace('alice', null, first, keep);
    await expect(service.findOne(idOf(first))).rejects.toThrow(NotFoundException);
  });

  it('only deletes photos the user owns', async () => {
    const alices = await service.replace('alice', TINY_PNG_DATA_URL, null, keep);

    await service.removeOwned('bob', alices);
    await service.removeOwned('bob', 'https://example.com/a.png');

    expect(await photos.findAll()).toHaveLength(1);
  });
});
