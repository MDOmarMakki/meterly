# Optional Cloudflare sync worker

Free encrypted sync for the Meterly dashboard. No hosted sync endpoint is provided by default. Deploy this worker in your own separate Cloudflare account when you want sync. No custom domain is needed. Cloudflare gives every account a free workers.dev subdomain.

The browser encrypts your data with AES-GCM before sending it. This worker stores ciphertext only in D1. It never receives your passphrase, prompts or code.

## Deploy steps

1. Use your own separate free Cloudflare account.
2. Install Wrangler and sign in.

```bash
npm install -g wrangler
wrangler login
```

3. Create the D1 database.

```bash
wrangler d1 create meterly-sync
```

4. Copy the example config and paste your database id.

```bash
cp wrangler.toml.example wrangler.toml
```

5. Create the table.

```bash
wrangler d1 execute meterly-sync --remote --file schema.sql
```

6. Deploy.

```bash
wrangler deploy
```

7. Copy the workers.dev URL from the deploy output. Paste it into the dashboard Sync page, choose a long passphrase, then press Push encrypted data. On another device, enter the same URL and passphrase, then press Pull.

## Endpoints

- `GET /health` returns a small status JSON.
- `PUT /sync/:id` stores one encrypted blob. The id must be a 64 character hex hash made by the client. The worker hashes it again before storage.
- `GET /sync/:id` returns the encrypted blob for that id.

## Guardrails

- Maximum request size is 512 KB.
- Only encrypted v1 payloads with salt, iv and data are accepted.
- A simple write interval guard returns 429 for very fast repeat pushes to the same id.
- CORS is open so the static dashboard can call the worker from any origin. Safety comes from client side encryption and the secret passphrase, not from hiding the endpoint.
- If you lose the passphrase, synced data cannot be recovered. Keep a JSON export as backup.

## Free tier note

This is designed for personal and small team use on the Cloudflare free tier, with a Worker plus D1. Check current Cloudflare limits before offering hosted sync to many public users. Self-hosting keeps each user data in their own separate Cloudflare account, which is the default and recommended setup.

Created by [MD Omar Makki](https://mdomarmakki.com). Maintained by [Tech Makki](https://techmakki.com).
