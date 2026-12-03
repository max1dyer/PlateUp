import { Injectable } from '@nestjs/common';
import { Database } from '../../common/persistence/database';
import { PostgresRepository } from '../../common/persistence/postgres.repository';
import { Photo, PhotoRecord } from '../entities/photo.entity';
import { PhotoRepository } from './photo.repository';

/** `PhotoRepository` backed by PostgreSQL (the "photos" collection in `entity_records`). */
@Injectable()
export class PostgresPhotoRepository
  extends PostgresRepository<Photo, PhotoRecord>
  implements PhotoRepository
{
  /** @param database - The connection `StorageModule` provides. */
  constructor(database: Database) {
    super(database, 'photos', (record) => Photo.fromRecord(record));
  }
}
