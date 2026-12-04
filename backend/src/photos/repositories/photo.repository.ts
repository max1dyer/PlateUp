import { Repository } from '../../common/persistence/repository';
import { Photo } from '../entities/photo.entity';

/** DI token and contract for photo storage (photos are only looked up by id). */
export abstract class PhotoRepository extends Repository<Photo> {}
