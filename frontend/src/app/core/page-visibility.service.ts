import { DOCUMENT, Inject, Injectable } from '@angular/core';
import { Observable, filter, fromEvent } from 'rxjs';

/**
 * Whether the browser tab is in front. Lets periodic work (such as polling a shared grocery list)
 * stop while nobody is looking at the page, so a forgotten background tab makes no requests.
 */
@Injectable({ providedIn: 'root' })
export class PageVisibilityService {
  /** Emits each time the tab comes back into view. */
  public readonly becameVisible$: Observable<Event>;

  constructor(@Inject(DOCUMENT) private readonly document: Document) {
    this.becameVisible$ = fromEvent(this.document, 'visibilitychange').pipe(
      filter(() => this.isVisible()),
    );
  }

  /** True unless the tab is hidden (in the background, minimized, or the screen is locked). */
  public isVisible(): boolean {
    return this.document.visibilityState !== 'hidden';
  }
}
