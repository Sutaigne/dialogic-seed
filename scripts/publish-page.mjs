#!/usr/bin/env node
// Wraps dist/dialogic-map.html as a complete HTML document: dist/publish/index.html.
// (Not under out/: scripts/export.mjs empties that folder each time it runs.)
//
// build.mjs writes a page without <!doctype>, <html> or <body>. A session's `Artifact` tool adds that shell
// itself when it publishes. The `claude-artifacts` publish tools store the file exactly as given, so a session
// that has only those publishes this wrapped copy instead. The shell below is the one the Artifact tool adds,
// so the page renders the same whichever tool published it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'dist', 'dialogic-map.html');
if (!fs.existsSync(src)) { console.error('[publish-page] dist/dialogic-map.html is missing: run node build.mjs first (it needs a map with at least one merged conversation)'); process.exit(1); }
const page = fs.readFileSync(src, 'utf8');
if (/^\s*<!doctype/i.test(page)) { console.error('[publish-page] dist/dialogic-map.html is already a complete document; publish it as it is'); process.exit(1); }

const HEAD = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover">'
  + '<style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
  + 'html{scroll-padding-top:env(safe-area-inset-top,0px)}'
  + 'body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}'
  + 'img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>';

const dest = path.join(root, 'dist', 'publish', 'index.html');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, HEAD + '\n' + page + '\n</body></html>');
console.log(`[publish-page] wrote ${path.relative(root, dest)} - ${(fs.statSync(dest).size / 1024).toFixed(0)} KB`);
