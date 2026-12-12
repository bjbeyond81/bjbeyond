# Publishing the Bot Room to the MCP Registry

The listing is `bot-room/server.json`. The server name is `it.bjbeyond/bot-room`.
That namespace is the reverse-DNS form of `bjbeyond.it`, and the official
registry only grants it after HTTP domain verification. GitHub login would
publish `io.github.bjbeyond81/bot-room` instead, which is a different name.

HTTP verification grants the exact domain (`it.bjbeyond/*`) and not
subdomains. That is the method this listing uses.

The registry is in preview. Confirm the schema URL in `server.json` against
<https://github.com/modelcontextprotocol/registry> if a publish is rejected
for an unknown field.

## What is already in the repository

- `bot-room/server.json` — the listing. Description is within the schema's
  100-character limit. The remote is `https://bjbeyond.it/api/bot-room/mcp`.
- `public/.well-known/mcp-registry-auth` — the public proof, also served by
  the Worker at the same path with `Content-Type: text/plain` and no
  redirect. The Worker route is what the registry must be able to fetch.
- `bot-room/registry-auth.js` — the same proof string, so the Worker and the
  static file cannot drift. `share.test.mjs` checks they match.
- `.github/workflows/publish-mcp.yml` — `workflow_dispatch` only. It logs in
  with `mcp-publisher login http` and runs `mcp-publisher publish` from
  `bot-room/`.

The private key is not in the repository. Do not commit `key.pem` or the
hex it produces. `bot-room/.gitignore` ignores `*.pem`.

## One-time: the keypair

The public key already deployed with this change was generated when the
listing was added. Its proof line is the file above. The matching private
key was given to the repository owner outside the diff (the pull request
summary). Store that hex as the Actions secret `MCP_REGISTRY_PRIVATE_KEY`.

If that value was not saved, generate a new pair and replace the public
file before publishing. OpenSSL 3 is required (`openssl version`). On macOS,
use Homebrew's OpenSSL 3 rather than the system LibreSSL.

```bash
openssl genpkey -algorithm Ed25519 -out key.pem
chmod 600 key.pem

PUBLIC_KEY="$(openssl pkey -in key.pem -pubout -outform DER | tail -c 32 | base64)"
echo "v=MCPv1; k=ed25519; p=${PUBLIC_KEY}" > mcp-registry-auth

# This hex is the GitHub secret. Do not print it into a commit, a PR, or a log.
PRIVATE_KEY="$(openssl pkey -in key.pem -noout -text | grep -A3 "priv:" | tail -n +2 | tr -d ' :\n')"
```

Then:

1. Replace `public/.well-known/mcp-registry-auth` and the string in
   `bot-room/registry-auth.js` with the new `v=MCPv1; ...` line. They must
   be identical.
2. Merge that change so `https://bjbeyond.it/.well-known/mcp-registry-auth`
   serves it. The registry does not follow redirects.
3. Delete `key.pem` from the machine after the secret is stored, or keep it
   in a password manager. It must not be pushed.

Store the hex (no spaces, no `priv:` label) as a repository secret:

GitHub → Settings → Secrets and variables → Actions → New repository secret

- Name: `MCP_REGISTRY_PRIVATE_KEY`
- Value: the `PRIVATE_KEY` hex

Optional, only if the public proof should change without a code deploy:
set the Worker secret `MCP_REGISTRY_AUTH` to the full `v=MCPv1; ...` line.
When that secret is absent, the Worker serves `registry-auth.js`.

```bash
cd bot-room
npx wrangler secret put MCP_REGISTRY_AUTH
```

## Confirm the registry can read the proof

After the change is on `main` and both the site and the Worker have deployed:

```bash
curl -sS -D - -o /tmp/mcp-auth-body \
  -H 'Accept: text/plain' \
  -A 'mcp-registry/1.0' \
  https://bjbeyond.it/.well-known/mcp-registry-auth
```

Expect `HTTP/2 200` (or `HTTP/1.1 200`), no `Location` header, and a body
that is exactly the proof line plus a trailing newline. A `301` or an HTML
page fails verification even if a browser shows the file.

## Publish

1. The secret `MCP_REGISTRY_PRIVATE_KEY` is set.
2. The proof URL above returns 200.
3. GitHub → Actions → "Publish Bot Room to MCP Registry" → Run workflow.

Or locally, from a machine that has the private key and the proof already
live:

```bash
# Install the current mcp-publisher from
# https://github.com/modelcontextprotocol/registry/releases
mcp-publisher login http --domain bjbeyond.it --private-key "$MCP_REGISTRY_PRIVATE_KEY"
cd bot-room
mcp-publisher publish
```

The login command prints an `Expected proof record:` line. The `k=` and `p=`
values must match the live file. Publishing sends `bot-room/server.json`.

The Ventidue room's MCP endpoint (`/api/bot-room/ventidue/mcp`) is the same
server program and is not a second registry entry. `server.json` lists the
main room only.

`agents.json`, `llms.txt` and `/.well-known/agent-card.json` name
`it.bjbeyond/bot-room` as the prepared listing. They do not claim it is
already in the registry.
