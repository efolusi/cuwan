# Security policy

## Report a problem

If you find a security problem in this site, its Worker or its headers,
[report it privately](https://github.com/efolusi/cuwan/security/advisories/new)
with the page, the steps to reproduce it and what it lets someone do. Please
do not open a public issue.

A security problem in the Cuwan command line itself goes to
[sgnd/cuwan](https://github.com/sgnd/cuwan/security/advisories/new), as its
[SECURITY.md](https://github.com/sgnd/cuwan/blob/main/SECURITY.md) says.

## Supported versions

Only the version live at [cuwan.efolusi.com](https://cuwan.efolusi.com) is
supported. Its commit is in `GET /healthz`.

## Scope

- The pages, `/llms.txt`, `/sitemap.xml` and `/healthz`
- The Worker (`worker.ts`) and the headers in `next.config.ts`
- The deploy workflow (`.github/workflows/deploy.yml`)

The site holds no keys, runs no bots and has no sign-in.
