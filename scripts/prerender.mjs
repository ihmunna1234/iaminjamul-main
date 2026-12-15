import { readFileSync, writeFileSync } from 'node:fs';
const home = readFileSync('dist/index.html', 'utf8');
const swap = (html, {title, desc, url, body}) => html
  .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
  .replace(/(<meta name="description" content=")[^"]*(")/, `$1${desc}$2`)
  .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
  .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
  .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
  .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${desc}$2`)
  .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${title}$2`)
  .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${desc}$2`)
  .replace(/<div id="root">[\s\S]*?<\/div>\s*<script type="module"/, `<div id="root">${body}</div>\n    <script type="module"`);
writeFileSync('dist/blogs.html', swap(home, {
  title: 'Blog | Injamul Hoque — SEO, Marketing & Technology Articles',
  desc: 'Articles by Injamul Hoque about SEO, digital marketing, education, and technology — practical insights, guides, and stories from real project work.',
  url: 'https://www.iaminjamul.com/blogs',
  body: '<main><h1>All Articles</h1><p>Insights, guides, and stories about digital marketing, education, and technology by Injamul Hoque.</p></main>',
}));
writeFileSync('dist/404.html', swap(home, {
  title: 'Page Not Found | Injamul Hoque',
  desc: 'The page you requested could not be found on iaminjamul.com. Return to the homepage or read the latest articles on the blog.',
  url: 'https://www.iaminjamul.com/404',
  body: '<main><h1>Page Not Found</h1><p>The page you requested does not exist.</p><p><a href="/">Go to homepage</a></p></main>',
}));

writeFileSync('dist/seo-services-saudi-arabia.html', swap(home, {
  title: 'SEO Services Saudi Arabia | Injamul Hoque',
  desc: 'SEO services in Saudi Arabia by Injamul Hoque: technical SEO, local SEO, AI SEO and AEO to grow Google visibility and enquiries.',
  url: 'https://www.iaminjamul.com/seo-services-saudi-arabia',
  body: '<main><h1>SEO Services Saudi Arabia</h1><p>I help businesses in Saudi Arabia get found on Google and in AI answers with technical SEO, local SEO, keyword-led content, and AI SEO/AEO.</p><h2>Technical SEO</h2><p>Speed, indexing, canonicals, and structured data.</p><h2>Local SEO Saudi Arabia</h2><p>Google Business Profile and local keywords.</p><h2>AI SEO / AEO</h2><p>Answer-first content, schema, and llms.txt.</p></main>',
}));
writeFileSync('dist/web-development-saudi-arabia.html', swap(home, {
  title: 'Web Development Saudi Arabia | Injamul Hoque',
  desc: 'Web development in Saudi Arabia by Injamul Hoque: fast React and WordPress websites for businesses, built SEO-ready for enquiries and sales.',
  url: 'https://www.iaminjamul.com/web-development-saudi-arabia',
  body: '<main><h1>Web Development Saudi Arabia</h1><p>I am a web developer in Saudi Arabia building fast, responsive React and WordPress websites, SEO-ready from day one.</p><h2>React Websites</h2><p>Modern React and TypeScript websites and web apps.</p><h2>WordPress Development</h2><p>Easy-to-update WordPress sites with SEO structure and speed.</p></main>',
}));
console.log('prerendered blogs.html + 404.html + service pages');
