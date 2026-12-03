import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const SITE = (process.env.SITE_URL || 'https://djshaggymusic.com').replace(/\/+$/, '');
const envFile = fs.existsSync('.env.production') ? '.env.production' : (fs.existsSync('.env') ? '.env' : null);
const fileEnv = envFile ? Object.fromEntries(fs.readFileSync(envFile, 'utf8').split(/\r?\n/)
  .map((line) => line.trim()).filter((line) => line && !line.startsWith('#') && line.includes('='))
  .map((line) => { const i = line.indexOf('='); return [line.slice(0, i), line.slice(i + 1).trim().replace(/^['"]|['"]$/g, '')]; })) : {};
const env = { ...fileEnv, ...process.env };
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const clean = (s, n = 300) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const isoDate = (v) => v && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString().slice(0, 10) : null;
const baseRoutes = [
  ['/', 'DJ SHAGGY | Premium DJ Playlists & Remix Packs', 'Discover premium Bollywood, Punjabi, EDM and club-ready DJ playlists and remix packs by DJ SHAGGY.'],
  ['/catalogue', 'DJ Playlist Catalogue | DJ SHAGGY', 'Explore DJ SHAGGY playlist packs across Bollywood, Punjabi, EDM, Hip-Hop, Retro and House.'],
  ['/best-sellers', 'Best-Selling DJ Playlists | DJ SHAGGY', 'Explore popular DJ playlists and remix packs selected by DJ SHAGGY customers.'],
  ['/genres', 'DJ Music Genres | Bollywood, Punjabi, EDM | DJ SHAGGY', 'Browse DJ playlists by music genre, including Bollywood, Punjabi, EDM, Hip-Hop, Retro and House.'],
  ['/collections', 'DJ Playlist Collections | DJ SHAGGY', 'Explore curated DJ playlist collections for weddings, clubs, festivals and special events.'],
  ['/bundles', 'DJ Playlist Bundles | DJ SHAGGY', 'Get curated DJ playlist bundles and music packs for your sets.'],
  ['/about', 'About DJ SHAGGY | DJ Playlists & Remix Packs', 'Learn about DJ SHAGGY and the music behind the playlist and remix collections.'],
  ['/faq', 'Frequently Asked Questions | DJ SHAGGY', 'Find answers about DJ SHAGGY playlists, payments, delivery, downloads and licensing.'],
  ['/contact', 'Contact DJ SHAGGY', 'Contact DJ SHAGGY for playlist support, orders and business enquiries.'],
  ['/blog', 'DJ SHAGGY Blog | DJ Music, Mixing & Updates', 'Read DJ music articles, mixing tips, release notes and updates from DJ SHAGGY.'],
  ['/admin/login', 'Admin Login | DJ SHAGGY', 'DJ SHAGGY administration sign in.', true],
  ['/cart', 'Your Cart | DJ SHAGGY', 'Your DJ SHAGGY shopping cart.', true],
  ['/checkout', 'Checkout | DJ SHAGGY', 'Complete your DJ SHAGGY order.', true],
  ['/account', 'Account | DJ SHAGGY', 'Manage your DJ SHAGGY account.', true],
  ['/track', 'Track Order | DJ SHAGGY', 'Check your DJ SHAGGY order status.', true],
  ['/legal/privacy', 'Privacy Policy | DJ SHAGGY', 'Read the DJ SHAGGY website privacy policy.'],
  ['/legal/terms', 'Terms & Conditions | DJ SHAGGY', 'Read the terms and conditions for using DJ SHAGGY.'],
  ['/legal/refunds', 'Refund Policy | DJ SHAGGY', 'Review the refund policy for DJ SHAGGY purchases.'],
  ['/legal/licensing', 'Music Licensing | DJ SHAGGY', 'Review licensing information for DJ SHAGGY music products.'],
  ['/legal/copyright', 'Copyright Policy | DJ SHAGGY', 'Review copyright and intellectual property information for DJ SHAGGY.'],
];
const baseHtmlPath = path.join(DIST, 'index.html');
if (!fs.existsSync(baseHtmlPath)) throw new Error('dist/index.html missing; run Vite build first.');
const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');
const urls = new Map();
const generated = { products: 0, posts: 0, genres: 0, collections: 0 };
const jsonLd = (value) => `<script type="application/ld+json">${JSON.stringify(value).replace(/</g, '\\u003c')}</script>`;
const orgSchema = {
  '@context': 'https://schema.org', '@type': 'Organization', name: 'DJ SHAGGY',
  url: `${SITE}/`, logo: `${SITE}/logo.png`,
  description: 'DJ SHAGGY music and DJ playlist marketplace.'
};
const websiteSchema = {
  '@context': 'https://schema.org', '@type': 'WebSite', name: 'DJ SHAGGY',
  url: `${SITE}/`, inLanguage: 'en-IN'
};

function writeRoute(route, meta) {
  const dir = route === '/' ? DIST : path.join(DIST, route.replace(/^\/|\/$/g, ''));
  fs.mkdirSync(dir, { recursive: true });
  const canonical = `${SITE}${route}`;
  const title = clean(meta.title, 200);
  const description = clean(meta.description, 300);
  const image = meta.image?.startsWith('http') ? meta.image : `${SITE}${meta.image?.startsWith('/') ? meta.image : '/logo.png'}`;
  const set = (html, pattern, tag) => pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n</head>`);
  let html = baseHtml;
  const tags = [
    [/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`],
    [/<meta name="description"[^>]*>/i, `<meta name="description" content="${esc(description)}" />`],
    [/<meta name="robots"[^>]*>/i, `<meta name="robots" content="${meta.noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}" />`],
    [/<link rel="canonical"[^>]*>/i, `<link rel="canonical" href="${esc(canonical)}" />`],
    [/<meta property="og:title"[^>]*>/i, `<meta property="og:title" content="${esc(title)}" />`],
    [/<meta property="og:description"[^>]*>/i, `<meta property="og:description" content="${esc(description)}" />`],
    [/<meta property="og:url"[^>]*>/i, `<meta property="og:url" content="${esc(canonical)}" />`],
    [/<meta property="og:type"[^>]*>/i, `<meta property="og:type" content="${meta.type || 'website'}" />`],
    [/<meta property="og:image"[^>]*>/i, `<meta property="og:image" content="${esc(image)}" />`],
    [/<meta name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${esc(title)}" />`],
    [/<meta name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${esc(description)}" />`],
    [/<meta name="twitter:image"[^>]*>/i, `<meta name="twitter:image" content="${esc(image)}" />`],
  ];
  for (const [pattern, tag] of tags) html = set(html, pattern, tag);
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
  const schemas = [orgSchema, websiteSchema];
  if (meta.schema) schemas.push(meta.schema);
  const breadcrumbItems = route === '/' ? [] : [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: clean(meta.h1 || title, 100), item: canonical }
  ];
  if (breadcrumbItems.length) schemas.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: breadcrumbItems });
  const bodyFallback = `<main id="seo-fallback" class="seo-fallback"><h1>${esc(meta.h1 || title)}</h1><p>${esc(description)}</p>${meta.bodyHtml || ''}<p><a href="${esc(meta.cta || '/catalogue')}">Explore DJ SHAGGY playlists</a></p></main>`;
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyFallback}</div>`);
  html = html.replace('</head>', `${schemas.map(jsonLd).join('\n')}\n</head>`);
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  if (!meta.noindex) urls.set(canonical, isoDate(meta.lastmod));
}

for (const [route, title, description, noindex] of baseRoutes) writeRoute(route, { title, description, noindex });
const apiBase = (env.VITE_API_BASE || `${env.VITE_SUPABASE_URL || ''}/functions/v1`).replace(/\/$/, '');
const anon = env.VITE_SUPABASE_ANON_KEY || '';
async function api(endpoint) {
  if (!apiBase || !anon) return null;
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(`${apiBase}/${endpoint}`, {
        headers: { apikey: anon, Authorization: `Bearer ${anon}` }, signal: AbortSignal.timeout(20000)
      });
      if (!response.ok) throw new Error(`${endpoint} returned HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 1500));
    }
  }
  throw new Error(`${endpoint}: ${lastError?.cause?.code || lastError?.message || lastError}`);
}
async function paged(endpoint) {
  const rows = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const page = await api(`${endpoint}${endpoint.includes('?') ? '&' : '?'}limit=${pageSize}&offset=${offset}`);
    if (!Array.isArray(page)) throw new Error(`${endpoint} did not return a list`);
    rows.push(...page);
    if (page.length < pageSize) break;
    if (rows.length > 100000) throw new Error(`${endpoint} exceeded the 100,000-row sitemap safety limit`);
  }
  return rows;
}

if (!apiBase || !anon) {
  const message = 'SEO dynamic route generation skipped: set VITE_API_BASE, VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the build environment.';
  if (env.REQUIRE_SEO_DATA === 'true') throw new Error(message);
  console.warn(message);
} else {
  try {
    const [products, posts, genres, collections, faqs] = await Promise.all([
      paged('products'), paged('posts'), paged('genres'), paged('collections'), api('faqs')
    ]);
    if (Array.isArray(faqs) && faqs.length) {
      const faqRows = faqs.filter((f) => f?.question && f?.answer);
      if (faqRows.length) {
        const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage',
          mainEntity: faqRows.map((f) => ({ '@type': 'Question', name: clean(f.question, 250),
            acceptedAnswer: { '@type': 'Answer', text: clean(f.answer, 1500) } })) };
        writeRoute('/faq', { title: 'Frequently Asked Questions | DJ SHAGGY',
          description: 'Answers about DJ SHAGGY playlists, payments, delivery, downloads and licensing.',
          schema: faqSchema, h1: 'Frequently Asked Questions',
          bodyHtml: `<section>${faqRows.map((f) => `<article><h2>${esc(clean(f.question, 250))}</h2><p>${esc(clean(f.answer, 1500))}</p></article>`).join('')}</section>` });
      }
    }
    for (const p of products) {
      if (!p?.slug || p.status === 'draft' || p.is_available === false) continue;
      const route = `/playlist/${encodeURIComponent(p.slug)}`;
      const title = clean(p.seo_title || `${p.name} DJ Playlist | DJ SHAGGY`, 200);
      const description = clean(p.seo_desc || p.description || `Explore ${p.name}, a DJ playlist by DJ SHAGGY.`, 300);
      const price = Number(p.price);
      const schema = {
        '@context': 'https://schema.org', '@type': 'Product', name: p.name, description,
        image: p.artwork_url ? [p.artwork_url] : [`${SITE}/logo.png`],
        sku: String(p.id), brand: { '@type': 'Brand', name: 'DJ SHAGGY' },
        offers: Number.isFinite(price) && price >= 0 ? {
          '@type': 'Offer', url: `${SITE}${route}`, priceCurrency: 'INR',
          price: price.toFixed(2), availability: 'https://schema.org/InStock'
        } : undefined
      };
      const productBody = `<p>${Number.isFinite(Number(p.track_count)) ? `${esc(p.track_count)} tracks` : ''}${Number.isFinite(price) ? ` · ₹${esc(price.toFixed(2))}` : ''}</p>`;
      writeRoute(route, { title, description, image: p.artwork_url, type: 'product', schema, h1: p.name, bodyHtml: productBody, lastmod: p.updated_at || p.created_at });
      generated.products++;
    }
    for (const post of posts) {
      if (!post?.slug) continue;
      const route = `/blog/${encodeURIComponent(post.slug)}`;
      const title = clean(post.seo_title || `${post.title} | DJ SHAGGY`, 200);
      const description = clean(post.seo_desc || post.excerpt || post.title, 300);
      const schema = {
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title,
        description, image: post.image_url || `${SITE}/logo.png`,
        datePublished: post.created_at, dateModified: post.updated_at || post.created_at,
        author: { '@type': 'Organization', name: post.author || 'DJ SHAGGY' },
        mainEntityOfPage: `${SITE}${route}`, publisher: orgSchema
      };
      writeRoute(route, { title, description, image: post.image_url, type: 'article', schema, h1: post.title,
        bodyHtml: `<p>${esc(clean(post.excerpt || '', 500))}</p>`, lastmod: post.updated_at || post.created_at });
      generated.posts++;
    }
    for (const [kind, rows] of [['genres', genres], ['collections', collections]]) {
      for (const row of rows) {
        if (!row?.slug || row.published === false) continue;
        const route = `/${kind}/${encodeURIComponent(row.slug)}`;
        const label = kind === 'genres' ? 'DJ Playlists' : 'Collection';
        writeRoute(route, {
          title: `${clean(row.name, 120)} ${label} | DJ SHAGGY`,
          description: clean(row.description || `Explore ${row.name} ${kind === 'genres' ? 'DJ playlists' : 'DJ playlist collection'} by DJ SHAGGY.`),
          image: row.image_url, h1: row.name, lastmod: row.updated_at || row.created_at
        });
        generated[kind]++;
      }
    }
  } catch (error) {
    if (env.REQUIRE_SEO_DATA === 'true') throw error;
    console.warn(`Dynamic SEO generation failed; static routes only: ${error.message}`);
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls.entries()].map(([loc, date]) => `  <url><loc>${esc(loc)}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), xml);
console.log(`SEO output: ${urls.size} sitemap URLs; ${JSON.stringify(generated)} dynamic routes generated.`);
