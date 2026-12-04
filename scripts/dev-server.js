const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const port = Number(process.env.PORT) || 8080;

/** 301 redirects for local dev (mirrors .htaccess) */
function redirectFor(urlPath) {
  const path = urlPath.split('?')[0].replace(/\/$/, '') || '/';
  const key = path.toLowerCase();
  const map = {
    '/stoki.html': '/produkti.html',
    '/stoki': '/produkti.html',
    '/cvetq.html': '/cvetya.html',
    '/pametnicikatalog.html': '/pametnici-katalog.html',
    '/aboutus.html': '/za-nas.html',
    '/contact.html': '/kontakti.html',
    '/services.html': '/uslugi.html',
    '/bezplatengrob.html': '/bezplaten-grob.html',
    '/hladilentransport.html': '/hladilen-transport.html',
    '/kremaciq.html': '/krematsiya.html',
    '/kremaciqcena.html': '/krematsiya.html',
    '/pogrebeniecena.html': '/pogrebenie.html',
    '/smartvbolnica.html': '/smrten-sluchay.html',
    '/smartvdomashniuslovia.html': '/smrten-sluchay.html',
    '/smartvhospisilidom.html': '/smrten-sluchay.html',
  };
  return map[key] || map[path];
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.download': 'application/javascript',
};

http
  .createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split('?')[0]);
    const redirectTarget = redirectFor(urlPath);
    if (redirectTarget) {
      res.writeHead(301, { Location: redirectTarget });
      res.end();
      return;
    }
    if (urlPath === '/') urlPath = '/index.html';
    const rel = urlPath.replace(/^\//, '').replace(/\.\./g, '');
    const file = path.join(root, rel);

    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(file).toLowerCase();
      res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
      res.end(data);
    });
  })
  .listen(port, () => {
    console.log(`Valdon dev server: http://localhost:${port}/`);
  });
