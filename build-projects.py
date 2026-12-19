"""Builds the four project pages (inside-out.html, steam-redrawn.html, clipo.html,
ritual-boxed.html) from the bodies in projects/*.html. Adds width/height to every
<img> so the layout doesn't jump while images load.  Run:  python build-projects.py"""
import os, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
THEME = {'inside-out': 't-kraft', 'steam-redrawn': 't-placard', 'clipo': 't-blueprint', 'ritual-boxed': 't-marigold'}
NEXT = {'inside-out': 'steam-redrawn', 'steam-redrawn': 'clipo', 'clipo': 'ritual-boxed', 'ritual-boxed': 'inside-out'}
PAGES = [
    ('inside-out', 'Inside Out — Agaro Signify teardown'),
    ('steam-redrawn', 'Steam, Redrawn — handheld garment steamer'),
    ('clipo', 'CLIPO — nail cutter ergonomics study'),
    ('ritual-boxed', 'Ritual, Boxed — Ganesh Chaturthi pooja kit'),
]

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Kashika Iyengar</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Space+Grotesk:wght@300..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="shared.css">
<link rel="stylesheet" href="case.css">
<link rel="stylesheet" href="ajrakh.css">
</head>
<body id="top" class="ak-case {theme}">
<canvas class="ak-screen" id="akScreen" aria-hidden="true"></canvas>
<div class="ak-prog" aria-hidden="true"><i id="akProg"></i></div>
<nav class="nav" aria-label="Main">
  <a class="brand" href="index.html">Kashika Iyengar<span>Industrial designer, Mumbai</span></a>
  <ul>
    <li><a href="index.html#matrix">Work</a></li>
    <li><a href="index.html#about">About</a></li>
    <li><a href="index.html#contact">Contact</a></li>
  </ul>
  <span class="ak-navstar" id="akNavStar" aria-hidden="true"></span>
</nav>
<main>
"""

FOOT = r"""</main>
<div class="ak-band" aria-hidden="true"></div>
<footer class="meta"><span>© 2026 Kashika Iyengar · Mumbai</span><span class="ak-end"><svg class="lotus" viewBox="0 0 48 40" aria-hidden="true"><path pathLength="1" d="M24 36C19 28 19 16 24 4c5 12 5 24 0 32Z"/><path pathLength="1" d="M23 36C15 32 11 22 12 12c7 5 11 14 11 24Z"/><path pathLength="1" d="M25 36c8-4 12-14 11-24-7 5-11 14-11 24Z"/><path pathLength="1" d="M22 36C12 36 5 30 3 22c8 0 15 6 19 14Z"/><path pathLength="1" d="M26 36c10 0 17-6 19-14-8 0-15 6-19 14Z"/><path pathLength="1" d="M8 37.5h32"/></svg></span><a class="tlink" href="#top">Back to top</a></footer>
<div class="progress" aria-hidden="true"></div>
<script>
/* Motion on project pages. Everything is skipped when the reader asks for reduced motion. */
{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = fn => new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(e.target); obs.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  let obs;
  /* split headings into words so they can rise one after another */
  const words = el => { el.innerHTML = el.innerHTML.split(/(<br>|\s+)/).map((w, i) => /^(<br>|\s+)$/.test(w) || !w ? w : `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(''); };
  if (!still && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    const h1 = document.querySelector('.open h1'); if (h1) words(h1);
    document.querySelectorAll('.breath p, .ch-head h2').forEach(words);
    obs = io(el => el.classList.add('in'));
    document.querySelectorAll('.row figure, .next figure').forEach(el => { el.classList.add('rvi'); obs.observe(el); });
    document.querySelectorAll('.row > :not(figure), .stats > div, .breath p, .ch-head, .ch').forEach(el => { el.classList.add('rv'); obs.observe(el); });
    /* key numbers count up from zero, keeping their units */
    document.querySelectorAll('.stats b').forEach(b => {
      const m = b.textContent.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/s); if (!m) return;
      const [, pre, num, post] = m, to = parseFloat(num.replace(/,/g, '')), dec = (num.split('.')[1] || '').length, comma = num.includes(',');
      const fmt = v => pre + (comma ? v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec)) + post;
      b.textContent = fmt(0);
      const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now();
        const step = t => { const k = Math.min(1, (t - t0) / 1200); b.textContent = fmt(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step); }, { threshold: .6 });
      o.observe(b);
    });
    /* opener image drifts slower than the page; reading progress along the top */
    const lead = document.querySelector('.open .fig img'), bar = document.querySelector('.progress');
    let ticking = false;
    const onScroll = () => { ticking = false;
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--p', h > 0 ? (y / h).toFixed(4) : 0);
      if (lead && y < innerHeight * 1.5) lead.style.transform = `translateY(${(y * .12).toFixed(1)}px) scale(1.04)`;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }
}
</script>
<script src="vendor/gsap.min.js"></script>
<script src="vendor/ScrollTrigger.min.js"></script>
<script src="ajrakh.js"></script>
</body>
</html>
"""

def dims(m):
    tag = m.group(0)
    if ' width=' in tag:
        return tag
    src = re.search(r'src="([^"]+)"', tag).group(1)
    w, h = Image.open(os.path.join(HERE, src)).size
    lazy = '' if 'fetchpriority' in tag else ' loading="lazy" decoding="async"'
    return tag[:-1] + f' width="{w}" height="{h}"{lazy}>'

for slug, title in PAGES:
    body = open(os.path.join(HERE, 'projects', slug + '.html'), encoding='utf-8').read()
    body = re.sub(r'<img [^>]+>', dims, body)
    body = body.replace('<section class="wrap grid next">', f'<section class="wrap grid next {THEME[NEXT[slug]]}">')
    open(os.path.join(HERE, slug + '.html'), 'w', encoding='utf-8').write(HEAD.format(title=title, theme=THEME[slug]) + body + FOOT)
    print('wrote', slug + '.html')
