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
console.log('prerendered blogs.html + 404.html');
