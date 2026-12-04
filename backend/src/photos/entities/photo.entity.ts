import { EntityRecord } from '../../common/domain/base.entity';
import { requireText } from '../../common/domain/guards';
import { OwnedEntity } from '../../common/domain/owned.entity';
import { DomainValidationError } from '../../common/errors/domain-validation.error';

/**
 * Largest photo accepted, in bytes. The browser shrinks pictures well below this before upload, so
 * it only stops oversized uploads from other clients from filling the free database.
 */
export const MAX_PHOTO_BYTES = 512 * 1024;

/** An uploaded image as a data URL, split into its media type and base64 contents. */
const DATA_URL = /^data:(image\/(?:png|jpeg|gif|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

/** What a photo shows about itself in JSON (never its contents, which are served separately). */
export interface PhotoSnapshot {
  ownerId: string;
  mimeType: string;
  sizeBytes: number;
}

/** A photo's stored state: its owner, media type, and contents as base64. */
export type PhotoRecord = EntityRecord & {
  ownerId: string;
  mimeType: string;
  base64: string;
};

/**
 * An uploaded picture (a recipe photo or a profile picture), kept apart from the recipe or user that
 * shows it. Those records hold only the short `/api/photos/<id>` path, so listing recipes or
 * looking up users never loads image data, and browsers fetch and cache each image once.
 *
 * A photo never changes: replacing a picture stores a new photo and deletes the old one.
 */
export class Photo extends OwnedEntity<PhotoSnapshot> {
  private constructor(
    ownerId: string,
    public readonly mimeType: string,
    private readonly base64: string,
  ) {
    super(requireText(ownerId, 'Photo owner'));
    if (this.sizeBytes > MAX_PHOTO_BYTES) {
      throw new DomainValidationError(
        `Photos must be at most ${Math.round(MAX_PHOTO_BYTES / 1024)} KB.`,
      );
    }
  }

  /** True if `value` is an uploaded image (a data URL) rather than a web address or stored path. */
  public static isUpload(value: string | null | undefined): value is string {
    return typeof value === 'string' && value.trim().startsWith('data:');
  }

  /**
   * Creates a photo from an uploaded image.
   *
   * @throws DomainValidationError if it is not a PNG, JPEG, GIF, or WebP data URL, or is too large.
   */
  public static fromDataUrl(ownerId: string, dataUrl: string): Photo {
    const match = DATA_URL.exec(dataUrl.trim());
    if (!match) {
      throw new DomainValidationError('Photos must be PNG, JPEG, GIF, or WebP images.');
    }
    return new Photo(ownerId, match[1], match[2]);
  }

  /** Size of the image itself (not its base64 text), in bytes. */
  public get sizeBytes(): number {
    const padding = this.base64.endsWith('==') ? 2 : this.base64.endsWith('=') ? 1 : 0;
    return (this.base64.length * 3) / 4 - padding;
  }

  /** The image's bytes, to send as the response body. */
  public toBuffer(): Buffer {
    return Buffer.from(this.base64, 'base64');
  }

  /** Rebuilds a stored photo with its id and timestamps. */
  public static fromRecord(record: PhotoRecord): Photo {
    return Photo.fromDataUrl(
      record.ownerId,
      `data:${record.mimeType};base64,${record.base64}`,
    ).restoreIdentity(record);
  }

  /** The photo's complete state as plain data (see `BaseEntity.toRecord`). */
  public toRecord(): PhotoRecord {
    return {
      ...this.identityRecord(),
      ownerId: this.ownerId,
      mimeType: this.mimeType,
      base64: this.base64,
    };
  }

  protected snapshot(): PhotoSnapshot {
    return { ownerId: this.ownerId, mimeType: this.mimeType, sizeBytes: this.sizeBytes };
  }
}
