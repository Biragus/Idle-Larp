// Packs the web export into one self-contained HTML page: dist/idle-larp.html
import fs from 'node:fs';
import path from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const js = fs.readdirSync(`${dist}_expo/static/js/web`).filter((f) => f.endsWith('.js'));
if (js.length !== 1) throw new Error(`expected one bundle, found ${js.length}`);
let code = fs.readFileSync(`${dist}_expo/static/js/web/${js[0]}`, 'utf8');
let n = 0;
code = code.replace(/"(\/assets\/[^"]+\.(png|ttf|wav))"/g, (_, file, ext) => {
  n++;
  return JSON.stringify(`data:${{ png: 'image/png', ttf: 'font/ttf', wav: 'audio/wav' }[ext]};base64,${fs.readFileSync(path.join(dist, decodeURI(file))).toString('base64')}`);
});
if (!n) throw new Error('no assets were inlined');
code = code.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync(`${dist}idle-larp.html`, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Idle Larp</title>
<meta name="claude:search" content="Idle Larp is a pixel art idle clicker game. Tap to earn fake money, buy hustles like dropshipping and YouTube automation, raise your Larp Power and move from grandma's basement to a private island. Similar to Cookie Clicker or AdVenture Capitalist.">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>html,body,#root{height:100%;margin:0;background:#17121f}body{overflow:hidden;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}#root{display:flex}</style>
</head><body><div id="root"></div><script>${code}</script></body></html>`);
console.log(`dist/idle-larp.html, ${n} assets inlined`);
