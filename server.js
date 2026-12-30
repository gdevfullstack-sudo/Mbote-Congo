const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

const PUBLIC_FILES = new Set([
  'index.html',
  'sites.html',
  'site.html',
  'infos-pratiques.html',
  'a-propos.html',
  '404.html',
  'styles.css',
  'logo.svg',
]);

app.disable('x-powered-by');

app.use('/assets', express.static(path.join(ROOT, 'assets'), { dotfiles: 'ignore' }));
app.use('/data', express.static(path.join(ROOT, 'data'), { dotfiles: 'ignore' }));
app.use('/js', express.static(path.join(ROOT, 'js'), { dotfiles: 'ignore' }));
app.use('/congo-stay', express.static(path.join(ROOT, 'congo-stay'), { dotfiles: 'ignore', index: 'index.html' }));
app.use('/congo-trip', express.static(path.join(ROOT, 'congo-trip'), { dotfiles: 'ignore', index: 'index.html' }));

app.get('/', (req, res) => {
  res.sendFile(path.join(ROOT, 'index.html'));
});

app.get('/:file', (req, res, next) => {
  const file = req.params.file;
  if (PUBLIC_FILES.has(file)) {
    return res.sendFile(path.join(ROOT, file));
  }
  return next();
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(ROOT, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Mboté Congo, Congo Stay & CongoTrip server running on http://${HOST}:${PORT}`);
});
