// Generates data/dialogic.graph.json from the text sources in data/src/.
// Usage: node data/src/generate.mjs [--root <dir>]   (dir holds src/; output lands in dir/dialogic.graph.json)
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, pathsFor, loadSources, buildGraph, graphText, knowledgeText, KNOWLEDGE_WARN_BYTES } from './lib.mjs';

const { root } = parseArgs(process.argv.slice(2));
const P = pathsFor(root);
const src = loadSources(P);
if (src.errs.length) {
  console.error(`generate: ${src.errs.length} source error(s):`);
  for (const m of src.errs) console.error('  - ' + m);
  process.exit(1);
}
const g = buildGraph(src);
fs.writeFileSync(P.graph, graphText(g));

// One combined file for the claude.ai project's knowledge: threads and nodes as they are, edges with the
// verify notes shortened (see knowledgeText in lib.mjs). It has to stay ONE file the chat side can read whole.
fs.mkdirSync(path.dirname(P.knowledge), { recursive: true });
const kText = knowledgeText(P, g.meta.updated);
fs.writeFileSync(P.knowledge, kText);
const kBytes = Buffer.byteLength(kText);
if (kBytes > KNOWLEDGE_WARN_BYTES) console.log(`WARNING: knowledge/dialogic-map.txt is ${kBytes} bytes, past ${KNOWLEDGE_WARN_BYTES} (300 KB): tell the owner before the chat project stops reading it whole`);
console.log('nodes', g.nodes.length, 'edges', g.edges.length, 'log', g.log.length, 'conversations', g.meta.conversations.length);
