import { Injectable, NotFoundException } from '@nestjs/common';
import { STORED_PHOTO_PREFIX } from '../common/domain/guards';
import { Photo } from './entities/photo.entity';
import { PhotoRepository } from './repositories/photo.repository';

/**
 * Stores uploaded pictures as `Photo`s so recipes and users keep only a short path to them, and
 * deletes a photo once nothing shows it any more.
 */
@Injectable()
export class PhotosService {
  constructor(private readonly photos: PhotoRepository) {}

  /**
   * Loads a photo to send to the browser.
   *
   * @throws NotFoundException if there is no such photo.
   */
  public async findOne(photoId: string): Promise<Photo> {
    const photo = await this.photos.findById(photoId);
    if (!photo) {
      throw new NotFoundException(`Photo ${photoId} not found.`);
    }
    return photo;
  }

  /**
   * Sets a picture field. An uploaded image (data URL) is first stored as a photo owned by
   * `ownerId`, and `apply` receives its `/api/photos/<id>` path; any other value (a web address, an
   * existing path, null to remove, or undefined for "unchanged") is passed through as is.
   *
   * If `apply` fails, the newly stored photo is deleted again. If it succeeds and the picture
   * changed, the `previous` photo is deleted, so the database keeps only photos in use.
   *
   * @param ownerId - The user setting the picture; only their own photos are ever deleted.
   * @param upload - The picture from the request.
   * @param previous - The picture currently shown (null for a new recipe or user).
   * @param apply - Saves the recipe or user with the picture it is given.
   */
  public async replace<R>(
    ownerId: string,
    upload: string | null | undefined,
    previous: string | null,
    apply: (picture: string | null | undefined) => Promise<R>,
  ): Promise<R> {
    const picture = Photo.isUpload(upload) ? await this.store(ownerId, upload) : upload;
    let result: R;
    try {
      result = await apply(picture);
    } catch (error) {
      if (picture !== upload) {
        await this.removeOwned(ownerId, picture);
      }
      throw error;
    }
    if (picture !== undefined && picture !== previous) {
      await this.removeOwned(ownerId, previous);
    }
    return result;
  }

  /** Deletes the stored photo at `picture` if it is one of `ownerId`'s (e.g. its recipe was deleted). */
  public async removeOwned(ownerId: string, picture: string | null | undefined): Promise<void> {
    if (!picture?.startsWith(STORED_PHOTO_PREFIX)) {
      return;
    }
    const photo = await this.photos.findById(picture.slice(STORED_PHOTO_PREFIX.length));
    if (photo?.isOwnedBy(ownerId)) {
      await this.photos.delete(photo.id);
    }
  }

  /** Stores an uploaded image and returns the path it is served from. */
  private async store(ownerId: string, dataUrl: string): Promise<string> {
    const photo = await this.photos.save(Photo.fromDataUrl(ownerId, dataUrl));
    return `${STORED_PHOTO_PREFIX}${photo.id}`;
  }
}
