/**
 * Social posts render as lightweight cards. Instagram's player (and its tracking)
 * loads only after someone presses Play, and its script is added once.
 */
const IG_SCRIPT = 'https://www.instagram.com/embed.js';

export function initSocialEmbeds(root: Document | ParentNode = document): void {
  const doc = (root as Node).ownerDocument ?? (root as Document);
  for (const btn of Array.from(root.querySelectorAll<HTMLButtonElement>('.social-card [data-play]'))) {
    btn.addEventListener('click', () => {
      const card = btn.closest<HTMLElement>('.social-card')!;
      const url = card.dataset.url!;
      const q = doc.createElement('blockquote');
      q.className = 'instagram-media';
      q.setAttribute('data-instgrm-permalink', url);
      q.setAttribute('data-instgrm-version', '14');
      const a = doc.createElement('a');
      a.href = url;
      a.textContent = 'View this post on Instagram';
      q.appendChild(a);
      card.replaceChildren(q);
      card.classList.add('playing');
      const w = doc.defaultView as (Window & { instgrm?: { Embeds: { process(): void } } }) | null;
      if (w?.instgrm) w.instgrm.Embeds.process();
      else if (!doc.querySelector(`script[src="${IG_SCRIPT}"]`)) {
        const s = doc.createElement('script');
        s.src = IG_SCRIPT;
        s.async = true;
        doc.head.appendChild(s);
      }
    });
  }
}
