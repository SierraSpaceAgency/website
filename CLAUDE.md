@AGENTS.md

# Sierra Space Agency site

A one-page marketing site. Next.js App Router, TypeScript, plain CSS, npm.

- `content/site.ts` holds all copy, the team list and the client list. Change content there, not in components.
- `components/` has one `.tsx` and one global `.css` file per page section: Hero, People, Work, Launch.
- `app/layout.tsx` sets fonts and metadata. `app/page.tsx` stacks the sections.
- Images live in `public/people`, `public/clients` and `public/scene`.
- Check work with `npm run lint` and `npm run build`, then look at it in the browser at desktop and phone widths.
- Vercel deploys every push. `main` is production.
