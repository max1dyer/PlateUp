import { MAX_IMAGE_BYTES, dataUrlBytes, readImageFile } from './image-file';

describe('readImageFile', () => {
  it('refuses formats the backend does not accept', async () => {
    const file = new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' });

    await expect(readImageFile(file)).rejects.toThrow('Choose a PNG, JPEG, GIF, or WebP image.');
  });

  it('refuses pictures over the device limit before reading them', async () => {
    const file = new File(['x'], 'huge.jpg', { type: 'image/jpeg' });
    Object.defineProperty(file, 'size', { value: MAX_IMAGE_BYTES + 1 });

    await expect(readImageFile(file)).rejects.toThrow('smaller than 20 MB');
  });
});

describe('dataUrlBytes', () => {
  it('measures the image a data URL holds, not its base64 text', () => {
    expect(dataUrlBytes('data:image/png;base64,AAAA')).toBe(3);
    expect(dataUrlBytes('data:image/png;base64,AAA=')).toBe(2);
    expect(dataUrlBytes('data:image/png;base64,AA==')).toBe(1);
  });
});
