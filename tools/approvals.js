// Approval texts: one message per performer with everything their page will say. node tools/approvals.js <repo> <out dir>
global.window = {}; require(require("path").resolve(process.argv[2] || ".") + "/data.js");
const fs = require("fs"), out = process.argv[3] || ".";
window.UNMUTE.artists.filter(a => a.story).forEach(a => {
  const s = a.story, first = a.name.split(' ')[0], L = [];
  const add = (h, t) => { if (t) L.push('*' + h + '*\n' + t + '\n'); };
  L.push(`Hi! Here is how ${first}'s page on the unMute website will read. Please check every line, and tell us anything to change, add or remove. Nothing goes live until you say it's fine. Your full performance story (the practice, the night, your family's words and your thank-yous) comes separately, in the unMute Live newsletter, and you'll see that before it goes out too.\n`);
  add('Name and label', a.name + ', ' + a.line);
  add('Song at unMute Mumbai', (a.songs || []).join(', '));
  if (a.teacher) add('Teacher', 'Learns with ' + a.teacher + '.');
  add('About', a.bio);
  add('Quote', '"' + a.quote + '"');
  add('At a glance', s.facts.map(f => f[0] + ': ' + f[1]).join('\n'));
  if (s.credits) { const c = s.credits; add('Song credits', [['From', c.from], ['Music', c.music], ['Lyrics', c.lyrics], ['Words and music', c.writers], ['Original voice', c.voice]].filter(r => r[1]).map(r => r[0] + ': ' + r[1]).join('\n') + '\nArrangement: Artium, for unMute'); }
  add('Why this song', s.meaning);
  if (s.album) add('Photos you sent, with their captions', s.album.map((n, i) => (i + 1) + '. ' + n).join('\n'));
  add('The night (a one-line teaser for your newsletter story)', s.hook);
  add('How it began', s.origin); add('The first song', s.first); add('The turning point', s.turning); add('Training', s.training);
  if (s.milestones) add('Along the way', s.milestones.map(m => '- ' + m).join('\n'));
  if (s.signature) add('Favourite to sing', s.signature.song + ': ' + s.signature.why);
  if (s.also) add('Also loves singing', s.also.join(', '));
  if (s.listens) add('On repeat', s.listens.join(', '));
  add('Off stage', s.offstage);
  add('On teaching', s.teaching); add('What my learners taught me', s.learnt);
  if (s.advice) add('Advice for anyone about to go on stage', '"' + s.advice + '"');
  fs.writeFileSync(out + '/' + a.slug + '.txt', L.join('\n'));
});
