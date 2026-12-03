# Sierra Space Agency

The site at [sierraspaceagency.com](https://sierraspaceagency.com). Built with Next.js and hosted on Vercel.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Edits show up as you save.

## Change it

| To change | Edit |
|---|---|
| Words, people, clients, contact email | `content/site.ts` |
| A section's layout or style | `components/` (one `.tsx` and one `.css` per section) |
| Page title, link preview, fonts | `app/layout.tsx` |
| Images | `public/people`, `public/clients`, `public/scene` |

## Deploy it

Vercel builds every push.

- Push a branch and Vercel gives it a preview link.
- Merge to `main` and the live site updates.

There is nothing to run by hand and no DNS or HTTPS step.
