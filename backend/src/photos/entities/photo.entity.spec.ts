import { storeAndRestore } from '../../common/testing/store-and-restore';
import { DomainValidationError } from '../../common/errors/domain-validation.error';
import { dataUrlOfSize, TINY_PNG_DATA_URL } from '../testing/photo.fixtures';
import { MAX_PHOTO_BYTES, Photo } from './photo.entity';

describe('Photo', () => {
  it('splits an uploaded data URL into its type and bytes', () => {
    const photo = Photo.fromDataUrl('alice', TINY_PNG_DATA_URL);

    expect(photo.mimeType).toBe('image/png');
    expect(photo.isOwnedBy('alice')).toBe(true);
    expect(photo.toBuffer().subarray(1, 4).toString()).toBe('PNG');
    expect(photo.sizeBytes).toBe(photo.toBuffer().length);
  });

  it('accepts a photo of exactly the maximum size and rejects a larger one', () => {
    expect(Photo.fromDataUrl('alice', dataUrlOfSize(MAX_PHOTO_BYTES)).sizeBytes).toBe(
      MAX_PHOTO_BYTES,
    );
    expect(() => Photo.fromDataUrl('alice', dataUrlOfSize(MAX_PHOTO_BYTES + 1))).toThrow(
      DomainValidationError,
    );
  });

  it('rejects anything that is not an uploaded image', () => {
    expect(() => Photo.fromDataUrl('alice', 'https://example.com/a.png')).toThrow(
      DomainValidationError,
    );
    expect(() => Photo.fromDataUrl('alice', 'data:image/svg+xml;base64,PHN2Zz4=')).toThrow(
      DomainValidationError,
    );
    expect(() => Photo.fromDataUrl('', TINY_PNG_DATA_URL)).toThrow(DomainValidationError);
  });

  it('tells uploads apart from web addresses and stored paths', () => {
    expect(Photo.isUpload(TINY_PNG_DATA_URL)).toBe(true);
    expect(Photo.isUpload('https://example.com/a.png')).toBe(false);
    expect(Photo.isUpload('/api/photos/abc')).toBe(false);
    expect(Photo.isUpload(null)).toBe(false);
    expect(Photo.isUpload(undefined)).toBe(false);
  });

  it('leaves its contents out of JSON', () => {
    const json = Photo.fromDataUrl('alice', TINY_PNG_DATA_URL).toJSON();

    expect(json).toMatchObject({ ownerId: 'alice', mimeType: 'image/png' });
    expect(JSON.stringify(json)).not.toContain('iVBOR');
  });

  it('is restored with the same id, owner, and bytes', () => {
    const photo = Photo.fromDataUrl('alice', TINY_PNG_DATA_URL);

    const restored = storeAndRestore(photo, (record) => Photo.fromRecord(record));

    expect(restored.id).toBe(photo.id);
    expect(restored.isOwnedBy('alice')).toBe(true);
    expect(restored.toBuffer().equals(photo.toBuffer())).toBe(true);
  });
});
