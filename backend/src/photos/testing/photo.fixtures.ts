/** A 1×1 PNG as an uploaded data URL, for tests that send or store a picture. */
export const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

/** An uploaded data URL whose image is `bytes` long (its contents are not a real picture). */
export function dataUrlOfSize(bytes: number): string {
  return `data:image/jpeg;base64,${Buffer.alloc(bytes).toString('base64')}`;
}
