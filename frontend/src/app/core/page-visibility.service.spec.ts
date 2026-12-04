import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PageVisibilityService } from './page-visibility.service';

describe('PageVisibilityService', () => {
  let state: DocumentVisibilityState;
  let service: PageVisibilityService;
  let document: Document;

  beforeEach(() => {
    service = TestBed.inject(PageVisibilityService);
    document = TestBed.inject(DOCUMENT);
    state = 'visible';
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => state);
  });

  afterEach(() => vi.restoreAllMocks());

  it('reports whether the tab is in front', () => {
    expect(service.isVisible()).toBe(true);
    state = 'hidden';
    expect(service.isVisible()).toBe(false);
  });

  it('emits when the tab comes back into view, not when it is hidden', () => {
    const shown = vi.fn();
    const subscription = service.becameVisible$.subscribe(shown);

    state = 'hidden';
    document.dispatchEvent(new Event('visibilitychange'));
    expect(shown).not.toHaveBeenCalled();

    state = 'visible';
    document.dispatchEvent(new Event('visibilitychange'));
    expect(shown).toHaveBeenCalledTimes(1);
    subscription.unsubscribe();
  });
});
