/* tools/build-data.js — régénère data/modules.js (fallback file://) depuis data/modules.json.
   Usage : node tools/build-data.js */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const json = fs.readFileSync(path.join(root, 'data', 'modules.json'), 'utf8');
const out = '/* Fichier généré depuis data/modules.json — ne pas éditer à la main (tools/build-data.js) */\nwindow.MODULE_DATA = ' + json.trim() + ';\n';
fs.writeFileSync(path.join(root, 'data', 'modules.js'), out);
console.log('data/modules.js régénéré.');
