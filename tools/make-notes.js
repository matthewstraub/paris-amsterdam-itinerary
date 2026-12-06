// Writes notes-to-add.md: every place by day, with what its card says now and a line for our note.
//   node tools/make-notes.js
// notes-to-add.md must stay in .gitignore: it's a working file, never part of the site.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
global.window = {};
require(path.join(root, 'js', 'data.js'));
const T = window.TRIP;

const out = [
  '# Notes to add',
  '',
  'Every place on the site, by day, with what its card says now. Write anything you remember after',
  '"Your note:" (what you thought, what to order, what to skip, a practical tip). Rough notes are fine:',
  'Claude tidies them to match the site and shows you the final wording before anything goes live.',
  'Leave a place blank to skip it. When you\'re done, paste this file (or just the parts you filled in)',
  'into the chat. You can also just type notes in the chat instead.',
];
let count = 0;
T.days.forEach(d => {
  out.push('', `## Day ${d.n} · ${d.where}: ${d.title}`);
  d.items.filter(it => it.id).forEach(it => {
    count++;
    const kind = it.nights ? `where we stayed, ${it.nights} night${it.nights === 1 ? '' : 's'}`
      : (it.label || T.categories[it.cat].label).toLowerCase();
    out.push('', `**${it.name}** (${kind}${it.alt ? ', ' + it.alt.toLowerCase() : ''})`);
    out.push(`- Now: ${it.note || '(no note yet)'}`);
    if (it.tip) out.push(`- Tip: ${it.tip}`);
    out.push('- Your note:');
  });
  out.push('', '*Anything missing from this day (a meal, a stop, how we got around)?*');
});
out.push('', '## Anything else', '',
  'Places to add or leave out, tips for "Good to know", or anything that caught us out on the trip:', '');
fs.writeFileSync(path.join(root, 'notes-to-add.md'), out.join('\n') + '\n');
console.log(`Wrote notes-to-add.md: ${count} places over ${T.days.length} days.`);
