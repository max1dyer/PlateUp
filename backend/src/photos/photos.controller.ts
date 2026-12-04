import { Controller, Get, Header, Param, StreamableFile } from '@nestjs/common';
import { PhotosService } from './photos.service';

/**
 * Serves stored pictures. Browsers load them with plain `<img>` requests (no user header), so a
 * photo is reachable by anyone who has its random id, the same as a shared image link.
 */
@Controller('photos')
export class PhotosController {
  constructor(private readonly photosService: PhotosService) {}

  /**
   * `GET /photos/:photoId`: the image itself. A photo never changes (a new picture gets a new id),
   * so browsers may cache it for a year and never ask for it again.
   */
  @Get(':photoId')
  @Header('Cache-Control', 'private, max-age=31536000, immutable')
  @Header('X-Content-Type-Options', 'nosniff')
  public async findOne(@Param('photoId') photoId: string): Promise<StreamableFile> {
    const photo = await this.photosService.findOne(photoId);
    return new StreamableFile(photo.toBuffer(), { type: photo.mimeType });
  }
}
