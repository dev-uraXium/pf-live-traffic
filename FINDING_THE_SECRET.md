# Finding the gateway secret yourself

This repository does not include the decryption secret. It is a short random
string that the Project Flight website ships to every visitor inside its own
JavaScript — the browser needs it to decrypt the traffic feed, so anyone who
opens the site receives it. This guide shows two ways to get the copy that the
site sends you, without touching anything else.

Set it when you have it:

```bash
export PF_GATEWAY_SECRET='<the string>'      # macOS/Linux
set PF_GATEWAY_SECRET=<the string>           # Windows cmd
$env:PF_GATEWAY_SECRET='<the string>'        # PowerShell
```

---

## Option A: paste this prompt into any AI

Give your AI assistant (Claude, ChatGPT, Copilot, a local agent with a shell —
anything that can run a browser or read files) the text below, verbatim:

```text
I want you to find a decryption secret that a website ships to its own visitors,
from the site's public JavaScript, and verify it. The site is
https://canary.project-flight.com (a flight tracker). Work like this:

1. Open https://canary.project-flight.com in a normal browser (or fetch the HTML)
   and collect every script under /_next/static/chunks/ that the page loads,
   including dynamically imported chunks. Save each one to a local folder.
   Respect the site's rules; only read what the site itself sends to visitors.

2. The site has a live traffic feature. Somewhere in those bundles there is a
   module that connects to wss://api.project-flight.com/v4/traffic/gateway and
   decrypts binary WebSocket frames with AES-256-GCM. Near that code there is a
   hardcoded secret string used to derive the AES key, roughly like this:
     key = SHA-256(SECRET)[0..32]
     next key after each message = SHA-256(hex(previous key))[0..32]
   The secret is a short random-looking string of letters and digits (about 30
   characters, mixed case). Search the bundles for:
   - the gateway URL above, then read the surrounding module;
   - occurrences of "SHA-256", "sha256", "digest(", "AES-GCM", "subtle";
   - string literals of ~20-40 chars that look random (letters+digits, no spaces,
     not a hash of a common word, not a known library name).

3. Print every candidate you find with the file, the byte offset and ~200
   characters of context around it, so the code that uses it is visible.

4. Verify the right one without any network access: take this captured
   first-traffic-frame sample (base64), treat it as
   trackerdata.EncryptedMessage { field 1: data }, where data is
   IV(12 bytes) || ciphertext+tag. The key chain starts at
   k0 = SHA-256(secret)[0..32] and each subsequent message uses
   k(n+1) = SHA-256(hex(k(n)))[0..32]; the sample may sit anywhere in that
   chain, so walk it: derive k0 from each candidate secret, try to decrypt with
   AES-256-GCM, and on authentication failure re-derive the next key from the
   hex of the current one and retry, up to ~50 steps. The correct secret
   decrypts the frame cleanly within the chain, and the plaintext is a protobuf
   message containing plane fields (strings that look like callsigns, doubles
   for position):
   ClMRtM7XAG3C+fp3Wc/I1KnHOKLHUk+SF8hA+qs3JmkJCB/ZEG116xJSR1YwWVb+uulStOcu7qO690V8cNWduhCR6xxtksT5DsJHXamlTMcSFsXwrQ==
   If none of the candidates decrypt it, widen the search (other modules,
   different literal lengths) and try again.

5. When one candidate decrypts the sample, print only:
     - the secret string,
     - the file and offset you found it at,
   and nothing else. Do not print any cookies, tokens, session data or account
   information you may have encountered on the way.

This is data the site already sent to my browser; I am reading my own copy of it
to interoperate with the feed I can already see.
```

Then set `PF_GATEWAY_SECRET` to the string and run `npm start`.

---

## Option B: by hand, in 5 minutes

1. Open https://canary.project-flight.com in Chrome or Firefox, press F12.
2. In the **Network** tab, filter by `JS`, reload, and let the page finish
   loading (open the traffic/map page so all chunks load).
3. Right-click any of the `…chunks/….js` entries → *Save as*, or use
   `npm run dump-chunks` (in this repo) to save every chunk automatically.
4. In Chrome: open **DevTools → Search all files** (Ctrl+Shift+F) — or use the
   bundled scanner: `node tools/find-secret.cjs <chunks-folder>`.
5. Search for `v4/traffic/gateway`. The chunk containing it also contains the
   decryption helper. Read ~50 lines around it: you will see a `SHA-256` of a
   fixed string literal feeding a `subtle.importKey`/AES-GCM call.
6. Copy that string literal (letters and digits, roughly 30 chars).
7. Sanity-check it: `node tools/verify-frame.cjs <secret>` decrypts a captured
   sample frame and prints what it finds. If it prints plane data, you have it.

---

## Why the secret is not in the repo

It is a credential-like constant chosen by the site operator. Shipping it in a
public repository would be publishing someone else's key. Every visitor's
browser already downloads it, so finding it as above is reading what you were
already given — but redistributing it is a different thing, and this project
leaves that step to you.
