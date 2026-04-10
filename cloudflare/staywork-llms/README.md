# StayWork CDMX llms Worker

This Worker serves the `stayworkcdmx.com/llms.txt` markdown discovery file outside the Lodgify app.

## Files

- `src/content.js`: markdown payload for `llms.txt`
- `src/index.js`: Worker entrypoint
- `wrangler.toml`: Worker config

## Deploy

From this directory (Wrangler vive aquí, no en la raíz del sitio Next):

```bash
cd cloudflare/staywork-llms
npm install
npx wrangler deploy
```

Then bind the route for:

```text
stayworkcdmx.com/llms.txt
```

You can either:

- add `routes` to `wrangler.toml`, or
- attach the route in the Cloudflare dashboard after deploy
