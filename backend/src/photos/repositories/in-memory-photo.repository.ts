import { Injectable } from '@nestjs/common';
import { InMemoryRepository } from '../../common/persistence/in-memory.repository';
import { Photo, PhotoRecord } from '../entities/photo.entity';
import { PhotoRepository } from './photo.repository';

/** `PhotoRepository` backed by an in-memory map (data is lost on restart). */
@Injectable()
export class InMemoryPhotoRepository
  extends InMemoryRepository<Photo, PhotoRecord>
  implements PhotoRepository
{
  /** Restores stored records with `Photo.fromRecord`. */
  constructor() {
    super((record) => Photo.fromRecord(record));
  }
}
