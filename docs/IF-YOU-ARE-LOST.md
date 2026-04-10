# If you are lost (Git + Cloudflare + this repo)

## 1. Git: “main has no upstream” / push fails

This repo uses **GitLab**: `https://gitlab.com/test-monica-dev/rincones.git`

You may have two branches: **`master`** and **`main`**. Both should point at the same code for deploys.

**First time pushing `main`:**

```bash
git checkout main
git pull origin main   # if the branch exists remotely
git merge master       # optional: catch up with master
git push -u origin main
```

After `-u`, plain **`git push`** works on `main`.

**Routine work on `master` (what many people use):**

```bash
git checkout master
git add -A && git commit -m "your message"
git push origin master
```

Then sync Cloudflare’s branch (often **`main`**):

```bash
git checkout main && git merge master && git push origin main && git checkout master
```

## 2. Cloudflare Pages: “could not read Username for gitlab.com”

That is **not** fixed in code. Cloudflare must clone your repo with its **GitLab integration**.

1. Cloudflare Dashboard → **Workers & Pages** → your project → **Settings**.
2. Disconnect Git and **connect again** to GitLab; authorize access to **`test-monica-dev/rincones`**.
3. Confirm **Production branch** is the one you push to (`main` or `master`).

## 3. Build must succeed locally / on Pages

- **Build command:** `npm run build`
- **Output directory:** `out`
- **Env (Production + Preview):** `WORDPRESS_API_URL`, and ideally `SITE_URL`

Details: [CLOUDFLARE_PAGES.md](./CLOUDFLARE_PAGES.md)

## 4. One-line “make main match master and deploy”

```bash
git checkout master && git pull && git checkout main && git merge master && git push -u origin main
```

(Cloudflare deploys after the push if the project is linked to `main`.)
