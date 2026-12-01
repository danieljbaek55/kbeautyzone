import { beforeEach, describe, expect, it } from 'vitest';
import { initSocialEmbeds } from '../../src/scripts/social-embed';

const card = (id: string, url: string) => `
  <article class="social-card" data-social="instagram" data-url="${url}" id="${id}">
    <a class="open" href="${url}">Watch on Instagram</a>
    <button type="button" data-play>Play here</button>
  </article>`;

beforeEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = card('a', 'https://www.instagram.com/reel/DS7cE_tAUm8/') + card('b', 'https://www.instagram.com/reel/DSpaeqRjsTC/');
});

describe('social embeds load only when asked', () => {
  it('loads nothing from Instagram up front', () => {
    initSocialEmbeds(document);
    expect(document.querySelector('script[src*="instagram.com"]')).toBeNull();
    expect(document.querySelector('blockquote.instagram-media')).toBeNull();
  });
  it('Play swaps the card for the Instagram post and loads the script once', () => {
    initSocialEmbeds(document);
    (document.querySelector('#a [data-play]') as HTMLButtonElement).click();
    const q = document.querySelector('#a blockquote.instagram-media')!;
    expect(q.getAttribute('data-instgrm-permalink')).toBe('https://www.instagram.com/reel/DS7cE_tAUm8/');
    (document.querySelector('#b [data-play]') as HTMLButtonElement).click();
    expect(document.querySelectorAll('script[src="https://www.instagram.com/embed.js"]').length).toBe(1);
  });
});
