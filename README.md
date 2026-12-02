# Aftab Darvishi Website

The public site and Payload admin run in the same Next.js app on Cloudflare Workers. D1 stores content and R2 stores media. Local development uses separate data.

## Local development

1. Use the Node.js version in `.node-version` and run `pnpm install`.
2. Copy `.env.example` to `.env` and set a locally generated `PAYLOAD_SECRET`.
3. Run `pnpm dev`, then open the [site](http://localhost:3000) or the [admin panel](http://localhost:3000/admin).

## Project structure

- `src/app/(frontend)` contains the public routes.
- `src/styles` contains the Tailwind theme, typography utilities, and locally hosted fonts.
- `src/components` contains shared frontend components.
- `src/app/(payload)` contains the Payload admin and API routes. Define content models in `src/collections` and register them in `src/payload.config.ts`.

## Deployment

Workers Builds deploys from `main` with `pnpm run deploy`. The command runs the D1 migrations before deploying the Worker. For CMS schema changes, generate and commit a migration with `pnpm payload migrate:create`.

The Worker secret `PAYLOAD_SECRET` is set in Cloudflare. The D1 and R2 bindings are defined in `wrangler.jsonc`.
