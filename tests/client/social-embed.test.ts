import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initSocialEmbeds } from '../../src/scripts/social-embed';

const post = (url: string) => `<blockquote class="instagram-media" data-instgrm-permalink="${url}" data-instgrm-version="14"><a href="${url}">Watch on Instagram</a></blockquote>`;
const IG = 'script[src="https://www.instagram.com/embed.js"]';

/** Stand-in for IntersectionObserver that we trigger by hand. */
function fakeObserver() {
  const cbs: ((e: { isIntersecting: boolean }[]) => void)[] = [];
  const IO = vi.fn(function (this: unknown, cb: (e: { isIntersecting: boolean }[]) => void) {
    cbs.push(cb);
    return { observe: vi.fn(), disconnect: vi.fn() };
  });
  return { IO: IO as unknown as typeof IntersectionObserver, near: () => cbs.forEach((cb) => cb([{ isIntersecting: true }])) };
}

beforeEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = `<section class="social">${post('https://www.instagram.com/reel/DS7cE_tAUm8/')}${post('https://www.instagram.com/reel/DSpaeqRjsTC/')}</section>`;
  delete (window as { instgrm?: unknown }).instgrm;
});

describe('Instagram previews load when the section comes near', () => {
  it('loads nothing from Instagram before the section is near the screen', () => {
    const { IO } = fakeObserver();
    initSocialEmbeds(document, IO);
    expect(document.querySelector(IG)).toBeNull();
  });
  it('adds Instagram\'s script once when the section comes near', () => {
    const { IO, near } = fakeObserver();
    initSocialEmbeds(document, IO);
    near();
    near();
    expect(document.querySelectorAll(IG).length).toBe(1);
  });
  it('re-processes the posts if Instagram\'s script is already on the page', () => {
    const process = vi.fn();
    (window as { instgrm?: unknown }).instgrm = { Embeds: { process } };
    const { IO, near } = fakeObserver();
    initSocialEmbeds(document, IO);
    near();
    expect(process).toHaveBeenCalledTimes(1);
    expect(document.querySelector(IG)).toBeNull();
  });
  it('without IntersectionObserver, loads right away', () => {
    initSocialEmbeds(document, null);
    expect(document.querySelectorAll(IG).length).toBe(1);
  });
  it('does nothing when there are no posts', () => {
    document.body.innerHTML = '';
    initSocialEmbeds(document, null);
    expect(document.querySelector(IG)).toBeNull();
  });
});
