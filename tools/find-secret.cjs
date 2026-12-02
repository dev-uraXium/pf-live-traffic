#!/usr/bin/env node
// Scan saved JS bundles for candidate gateway secrets: short random-looking string
// literals near AES-GCM / SHA-256 / the gateway URL. Prints candidates with context.
//
//   node tools/find-secret.cjs <chunks-folder> [more-folders...]
//
// Only reads local files. Nothing here talks to the network.

'use strict';
const fs = require('fs');
const path = require('path');

const folders = process.argv.slice(2);
if (!folders.length) {
    console.error('usage: node tools/find-secret.cjs <chunks-folder> [more-folders...]');
    process.exit(1);
}

// ~20-45 chars, letters and digits only, must contain both cases or a digit,
// and not look like a hash of a word we would recognise.
const LITERAL = /['"]([A-Za-z0-9]{20,45})['"]/g;
const NEAR = /sha-?256|digest\(|subtle|importKey|AES-GCM|decrypt\(|gateway|SECRET|secret/i;
const WINDOW = 600; // chars of context to inspect around each literal

function* files(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) yield* files(p);
        else if (e.name.endsWith('.js')) yield p;
    }
}

const seen = new Set();
let found = 0;
for (const folder of folders) {
    for (const file of files(folder)) {
        const text = fs.readFileSync(file, 'utf8');
        for (const m of text.matchAll(LITERAL)) {
            const lit = m[1];
            if (seen.has(lit)) continue;
            seen.add(lit);
            // skip obvious non-secrets
            if (/^[0-9]+$/.test(lit)) continue;
            if (/^[a-f0-9]{32,}$/i.test(lit) && !/[g-z]/i.test(lit.replace(/[a-f]/gi, ''))) continue; // pure hex hash-like
            const start = Math.max(0, m.index - WINDOW);
            const context = text.slice(start, m.index + lit.length + WINDOW);
            if (!NEAR.test(context)) continue;
            found++;
            console.log(`--- candidate: ${lit}`);
            console.log(`    ${file} @ ${m.index}`);
            const i = context.indexOf(lit);
            console.log(context.slice(Math.max(0, i - 160), i + lit.length + 160).replace(/\s+/g, ' '));
            console.log();
        }
    }
}
console.log(`${found} candidate(s). Verify each with: node tools/verify-frame.cjs <candidate>`);
