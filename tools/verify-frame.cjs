#!/usr/bin/env node
// Try a candidate gateway secret against a captured encrypted frame, offline.
// The key chain is k0 = SHA-256(secret)[0..32], k(n+1) = SHA-256(hex(k(n)))[0..32];
// a captured frame can sit anywhere in the chain, so we walk up to STEPS keys.
//
//   node tools/verify-frame.cjs <candidate-secret> [frame.base64]
//
// Without a frame argument the built-in sample is used. Prints the first decoded
// protobuf field walk on success. Nothing here talks to the network.

'use strict';
const crypto = require('crypto');

const SAMPLE = 'ClMRtM7XAG3C+fp3Wc/I1KnHOKLHUk+SF8hA+qs3JmkJCB/ZEG116xJSR1YwWVb+uulStOcu7qO690V8cNWduhCR6xxtksT5DsJHXamlTMcSFsXwrQ==';
const STEPS = 50;

const secret = process.argv[2];
const frameB64 = process.argv[3] || SAMPLE;
if (!secret) {
    console.error('usage: node tools/verify-frame.cjs <candidate-secret> [frame.base64]');
    process.exit(1);
}

// trackerdata.EncryptedMessage { field 1 (bytes): data }
function unwrapEnvelope(buf) {
    let pos = 0;
    const tag = buf[pos++];               // field 1, wire type 2 -> 0x0a
    if (tag !== 0x0a) throw new Error(`not an EncryptedMessage (tag 0x${tag.toString(16)})`);
    let len = 0, shift = 0, b;
    do { b = buf[pos++]; len |= (b & 0x7f) << shift; shift += 7; } while (b & 0x80);
    return buf.subarray(pos, pos + len);
}

// Minimal protobuf walk of the decrypted ServerMessage: field number, wire type, sizes.
function walk(buf, depth = 0) {
    const out = [];
    let pos = 0;
    const pad = '  '.repeat(depth);
    while (pos < buf.length) {
        let tag = 0, shift = 0, b;
        do { b = buf[pos++]; tag |= (b & 0x7f) << shift; shift += 7; } while (b & 0x80 && pos < buf.length);
        const field = tag >>> 3, wire = tag & 7;
        if (field === 0) throw new Error('bad field');
        if (wire === 0) { let v = 0n, s = 0n; do { b = buf[pos++]; v |= BigInt(b & 0x7f) << s; s += 7n; } while (b & 0x80); out.push(`${pad}F${field} varint ${v}`); }
        else if (wire === 1) { out.push(`${pad}F${field} fixed64 ${buf.subarray(pos, pos + 8).toString('hex')}`); pos += 8; }
        else if (wire === 2) {
            let len = 0; shift = 0;
            do { b = buf[pos++]; len |= (b & 0x7f) << shift; shift += 7; } while (b & 0x80);
            const inner = buf.subarray(pos, pos + len); pos += len;
            let nested = null;
            if (depth < 3 && len > 1) { try { nested = walk(inner, depth + 1); } catch { /* not a message */ } }
            const ascii = Buffer.from(inner).toString('utf8').replace(/[^\x20-\x7e]/g, '.');
            out.push(`${pad}F${field} bytes[${len}] "${ascii.slice(0, 60)}"${nested ? '\n' + nested.join('\n') : ''}`);
        }
        else if (wire === 5) { out.push(`${pad}F${field} fixed32 ${buf.subarray(pos, pos + 4).toString('hex')}`); pos += 4; }
        else throw new Error(`wire type ${wire} unsupported`);
    }
    return out;
}

(async () => {
    const data = unwrapEnvelope(Buffer.from(frameB64, 'base64'));
    const iv = data.subarray(0, 12);
    const rest = data.subarray(12); // ciphertext + 16-byte GCM tag
    const ciphertext = rest.subarray(0, rest.length - 16);
    const tag = rest.subarray(rest.length - 16);
    let key = crypto.createHash('sha256').update(secret, 'utf8').digest().subarray(0, 32);
    for (let step = 0; step < STEPS; step++) {
        try {
            const d = crypto.createDecipheriv('aes-256-gcm', key, iv);
            d.setAuthTag(tag);
            const plain = Buffer.concat([d.update(ciphertext), d.final()]);
            console.log(`decrypted at chain step ${step} (key ${key.toString('hex')})\n`);
            for (const line of walk(plain)) console.log(line);
            return;
        } catch { /* wrong chain step or wrong secret */ }
        key = crypto.createHash('sha256').update(key.toString('hex'), 'utf8').digest().subarray(0, 32);
    }
    console.error('no chain step decrypted the frame: wrong secret (or a different frame format)');
    process.exit(2);
})();
