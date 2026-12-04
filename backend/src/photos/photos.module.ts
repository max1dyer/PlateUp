import { Module } from '@nestjs/common';
import { repositoryProvider, StorageModule } from '../common/persistence/storage.module';
import { PhotosController } from './photos.controller';
import { PhotosService } from './photos.service';
import { InMemoryPhotoRepository } from './repositories/in-memory-photo.repository';
import { PostgresPhotoRepository } from './repositories/postgres-photo.repository';
import { PhotoRepository } from './repositories/photo.repository';

/**
 * Photo feature: stores uploaded recipe photos and profile pictures and serves them at
 * `/api/photos/:photoId`. Exports `PhotosService` for the recipes and users features.
 */
@Module({
  imports: [StorageModule],
  controllers: [PhotosController],
  providers: [
    PhotosService,
    repositoryProvider(PhotoRepository, InMemoryPhotoRepository, PostgresPhotoRepository),
  ],
  exports: [PhotosService],
})
export class PhotosModule {}
