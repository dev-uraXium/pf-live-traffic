import protobuf from 'protobufjs';
import { createHash, webcrypto } from 'node:crypto';
import { MESSAGE_FIELDS, SchemaField } from './gatewaySchema.js';

// Reverse-engineered from the canary.project-flight.com gateway client bundle.
//
// Wire format:
//   WS binary frame = trackerdata.EncryptedMessage { field 1: data }
//   data            = 12-byte AES-GCM IV + ciphertext (128-bit tag)
//   plaintext       = trackerdata.ServerMessage (protobuf)
//
// Keys: initial = SHA-256(SECRET)[0..32], rotated after every successfully
// decrypted message with SHA-256(hex(key))[0..32]. The very first client
// The very first client
// message (client_hello) is sent unencrypted; all server frames are encrypted.
//
// The secret is NOT included in this repository. It is a short random string that
// lives in the site's own JS bundle. See FINDING_THE_SECRET.md for how to find
// yours, then set it before starting:
//   set PF_GATEWAY_SECRET=<the string>        (Windows cmd)
//   $env:PF_GATEWAY_SECRET='<the string>'     (PowerShell)
//   export PF_GATEWAY_SECRET='<the string>'   (macOS/Linux)
const KEY_SECRET = process.env.PF_GATEWAY_SECRET ?? '';

/** True when PF_GATEWAY_SECRET looks present, so the server can fail fast with a hint. */
export function secretConfigured(): boolean {
    return KEY_SECRET.length >= 16;
}

const SCALAR_READERS: Record<number, (r: protobuf.Reader) => unknown> = {
    1: (r) => r.double(),
    2: (r) => r.float(),
    3: (r) => r.int64().toString(),
    4: (r) => r.uint64().toString(),
    5: (r) => r.int32(),
    6: (r) => r.fixed64().toString(),
    7: (r) => r.fixed32(),
    8: (r) => r.bool(),
    9: (r) => r.string(),
    12: (r) => Buffer.from(r.bytes()).toString('base64'),
    13: (r) => r.uint32(),
    15: (r) => r.sfixed32(),
    16: (r) => r.sfixed64().toString(),
    17: (r) => r.sint32(),
    18: (r) => r.sint64().toString(),
};

// Field names match the wire schema (snake_case), which is what
// decodeMessage() emits and what SSE consumers receive.
export interface Plane {
    server_id: string;
    callsign: string;
    roblox_username: string;
    x: number;
    y: number;
    heading: number;
    altitude: number;
    speed: number;
    model: string;
    livery: string;
    on_ground: boolean;
}

export interface ServerMessage {
    requestId?: string;
    success?: boolean;
    errorMessage?: string;
    timestamp?: unknown;
    planes?: { planes?: Plane[] };
    [key: string]: unknown;
}

function sha256(buf: Buffer): Buffer {
    return createHash('sha256').update(buf).digest();
}

function initialKey(): Buffer {
    return sha256(Buffer.from(KEY_SECRET, 'utf8')).subarray(0, 32);
}

function rotateKey(key: Buffer): Buffer {
    return sha256(Buffer.from(key.toString('hex'))).subarray(0, 32);
}

async function aesGcmDecrypt(key: Buffer, data: Uint8Array): Promise<Buffer> {
    const iv = new Uint8Array(data.subarray(0, 12));
    const ciphertext = new Uint8Array(data.subarray(12));
    const cryptoKey = await webcrypto.subtle.importKey('raw', new Uint8Array(key), { name: 'AES-GCM' }, false, ['decrypt']);
    const plain = await webcrypto.subtle.decrypt({ name: 'AES-GCM', iv, tagLength: 128 }, cryptoKey, ciphertext);
    return Buffer.from(plain);
}

function readVarint(buf: Uint8Array, off: number): { value: bigint; next: number } {
    let value = 0n;
    let shift = 0n;
    let i = off;
    while (true) {
        const b = buf[i++];
        value |= BigInt(b & 0x7f) << shift;
        if (!(b & 0x80)) break;
        shift += 7n;
    }
    return { value, next: i };
}

// EncryptedMessage { field 1: bytes data }
function unwrapEnvelope(frame: Buffer): Buffer {
    const { value: tag, next: off1 } = readVarint(frame, 0);
    if (Number(tag & 7n) !== 2 || Number(tag >> 3n) !== 1) {
        throw new Error(`unexpected envelope tag ${tag}`);
    }
    const { value: len, next: off2 } = readVarint(frame, off1);
    const end = off2 + Number(len);
    if (end > frame.length) throw new Error('envelope length exceeds frame');
    return frame.subarray(off2, end);
}

function decodeMessage(typeName: string, buf: Uint8Array, depth = 0): Record<string, unknown> {
    const fields = MESSAGE_FIELDS[typeName];
    if (!fields || depth > 32) return { _undecoded: typeName, _base64: Buffer.from(buf).toString('base64') };

    const reader = protobuf.Reader.create(buf);
    const out: Record<string, unknown> = {};

    while (reader.pos < reader.len) {
        const { value: tag, next: tagEnd } = readVarint(buf, reader.pos);
        reader.pos = tagEnd;
        const fieldNo = Number(tag >> 3n);
        const wireType = Number(tag & 7n);
        const def: SchemaField | undefined = fields.find((f) => f.no === fieldNo);
        if (!def) {
            reader.skipType(wireType);
            continue;
        }

        let value: unknown;
        if (def.kind === 'scalar') {
            const read = SCALAR_READERS[def.T ?? 0];
            value = read ? read(reader) : reader.skipType(wireType);
        } else if (def.kind === 'enum') {
            value = reader.uint32();
        } else if (def.kind === 'message' && wireType === 2) {
            const len = reader.uint32();
            const end = reader.pos + len;
            const sub = buf.subarray(reader.pos, end);
            reader.pos = end;
            value = decodeMessage(def.message!, sub, depth + 1);
        } else {
            value = reader.skipType(wireType);
        }

        if (def.repeat === 1 || def.repeat === 2) {
            if (!Array.isArray(out[def.name])) out[def.name] = [];
            (out[def.name] as unknown[]).push(value);
        } else {
            out[def.name] = value;
        }
    }
    return out;
}

export class GatewayDecoder {
    private rxKey: Buffer = initialKey();

    reset(): void {
        this.rxKey = initialKey();
    }

    async push(frame: Buffer): Promise<ServerMessage | null> {
        const data = unwrapEnvelope(frame);

        let plain: Buffer | null = null;
        let key = this.rxKey;
        // Resync: if a frame was missed, walk the rotation chain a few steps.
        for (let attempt = 0; attempt < 8; attempt++) {
            try {
                plain = await aesGcmDecrypt(key, data);
                break;
            } catch {
                key = rotateKey(key);
            }
        }
        if (!plain) {
            return null;
        }

        this.rxKey = rotateKey(key);
        return decodeMessage('trackerdata.ServerMessage', plain) as ServerMessage;
    }

    extractPlanes(msg: ServerMessage | null): Plane[] {
        return (msg?.planes?.planes ?? []) as Plane[];
    }
}
