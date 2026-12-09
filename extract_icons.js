// Pulls the geometry of the Lucide icons we use out of lucide-react (ISC licence) into icons_all.json.
const fs = require('fs'), path = require('path');
const SRC = '/home/user/customer-frontend/node_modules/lucide-react/dist/esm/icons';
const NAMES = `house search shopping-cart shopping-bag user map-pin store truck package clock star heart bell phone message-circle camera image plus minus x check
chevron-down chevron-right chevron-left chevron-up arrow-right arrow-left sliders-horizontal calendar wallet banknote receipt settings log-out circle-question-mark leaf sprout
flower-2 tree-deciduous sun moon droplets shovel bike navigation users circle-alert info circle-check triangle-alert chart-column list funnel rotate-ccw pencil trash
eye share-2 badge-check map locate-fixed bell-ring wifi-off credit-card tag percent headset shield-check loader-circle menu ellipsis`.split(/\s+/);
const out = {};
for (const n of NAMES) {
  const t = fs.readFileSync(path.join(SRC, n + '.mjs'), 'utf8');
  const m = t.match(/const __iconData = (\{[\s\S]*?\n\});/);
  if (!m) { console.log('FAIL', n, JSON.stringify(t.slice(250, 600))); process.exit(1); }
  const d = eval('(' + m[1] + ')');
  out[n] = d.node.map(([tag, a]) => { const o = { ...a }; delete o.key; return [tag, o]; });
}
fs.writeFileSync('icons_all.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'icons');
