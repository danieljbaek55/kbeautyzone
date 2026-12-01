/**
 * Instagram posts are rendered as plain blockquotes (a link that works without JS).
 * Instagram's script turns them into video previews; it is added once, only when
 * the posts come near the screen, so it never slows the first paint.
 */
const IG_SCRIPT = 'https://www.instagram.com/embed.js';
type IgWindow = Window & { instgrm?: { Embeds: { process(): void } } };

export function initSocialEmbeds(
  root: Document | ParentNode = document,
  IO: typeof IntersectionObserver | null = globalThis.IntersectionObserver ?? null,
): void {
  const posts = Array.from(root.querySelectorAll<HTMLElement>('blockquote.instagram-media'));
  if (!posts.length) return;
  const doc = (root as Node).ownerDocument ?? (root as Document);

  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    const w = doc.defaultView as IgWindow | null;
    if (w?.instgrm) return w.instgrm.Embeds.process();
    if (doc.querySelector(`script[src="${IG_SCRIPT}"]`)) return;
    const s = doc.createElement('script');
    s.src = IG_SCRIPT;
    s.async = true;
    doc.head.appendChild(s);
  };

  if (!IO) return load();
  const io = new IO((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      load();
    }
  }, { rootMargin: '600px 0px' });
  for (const p of posts) io.observe(p);
}
