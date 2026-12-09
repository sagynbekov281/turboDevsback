// Writes the defaults above into the frontend as JSON so the site looks complete WITHOUT a backend (design mode).
// Run: npm run export-defaults
const fs = require('fs'), path = require('path');
const { SETTINGS, ITEMS, KINDS, PREVIEW_ITEMS } = require('../src/seed/defaults');
const out = { settings: SETTINGS };
KINDS.forEach(k => out[k] = []);
[...ITEMS.filter(i => i.published), ...PREVIEW_ITEMS].forEach((i, n) => out[i.kind].push({ id: i.kind + n, ...i.data }));
const file = path.join(__dirname, '../../turbo-devs-frontend/src/data/defaults.json');
fs.writeFileSync(file, JSON.stringify(out, null, 2));
console.log('written', file);
