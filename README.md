# MAFAC – Bar Cutting Tool

[![CI](https://github.com/AntonioLoLa/ProgramaCortes/actions/workflows/ci.yml/badge.svg)](https://github.com/AntonioLoLa/ProgramaCortes/actions/workflows/ci.yml)
[![Next.js 15](https://img.shields.io/badge/next.js-15-black.svg)](package.json)
[![TypeScript](https://img.shields.io/badge/typescript-5-3178c6.svg)](tsconfig.json)
[![Deployed on Vercel](https://img.shields.io/badge/deployed-vercel-black.svg)](https://mafac-programa-cortes.vercel.app)

**A small web app that works out how many stock bars a job needs from a list of cuts, and
warns about the cuts that are likely to go wrong.** Built for MAFAC, my father's company, where
it is used every day.

![Logging in, entering two cut lengths with their quantities, and getting the number of bars plus a tight-offcut warning](docs/img/demo.gif)

## Why it exists

Material comes in bars of a fixed length. Before cutting, someone has to work out how many bars
a job needs. Doing it by hand is slow and leads to mistakes, which means wasted material. This
app does that sum: you enter each length and how many pieces you need, and it answers with the
number of bars. It is behind a login because it is an internal tool. The interface is in
Spanish because that is the language of the people who use it.

## Features

- Enter any number of different cut lengths, each with its quantity.
- Calculates the number of bars needed for the whole job.
- Warns about risky plans:
  - an offcut of **10 or less** is left over, which saw tolerances can eat up;
  - the cuts add up to an **exact multiple** of the bar length, so there is no margin for the
    material lost in each cut.
- Keyboard flow: `Enter` jumps to the next field and calculates from the last one.
- Validation of empty or non-positive values, a reset button, and a layout that also works on
  a phone.
- Login protected, with the session kept in a secure cookie.

![Result screen: two cut lengths, the warning about small offcuts and the number of bars](docs/img/result.png)

## How it works

### The calculation

This is a version of the classic **cutting stock / bin packing problem**. The app uses
**First-Fit Decreasing**, a simple heuristic that gives very good results in practice:

1. Sort all the requested pieces from longest to shortest.
2. For each piece, cut it from the **first** bar that still has enough length left.
3. If no open bar has room, start a new bar.

Placing the long pieces first leaves the short ones to fill the gaps. First-Fit Decreasing is
not guaranteed to find the absolute minimum number of bars, but it gets close, and it runs
instantly for any real job. The bar length is a single constant (`BAR_LENGTH`) in
[`src/app/cutting/page.tsx`](src/app/cutting/page.tsx).

### Authentication

| Piece | How |
|---|---|
| Credentials | One user, read from environment variables. The password is stored as a SHA-256 hash, never in plain text. |
| Login | `POST /api/login` checks the credentials and signs a JWT (HS256, `jose`) that expires after 1 day. |
| Session | The JWT is set as an `httpOnly`, `secure`, `sameSite=lax` cookie, so page JavaScript cannot read it. |
| Protection | A Next.js middleware verifies the token on `/cutting/*` and redirects to `/login` if it is missing or invalid. |
| Logout | `POST /api/logout` expires the cookie. |

The app fails at startup if any secret is missing, so it can never run with default
credentials.

## Running it locally

Requires Node 20 or newer and Yarn 1.

```bash
yarn install
cp .env.example .env.local   # then fill in the three values
yarn dev                     # http://localhost:3000
```

To generate the password hash:

```bash
node -e "console.log(require('crypto').createHash('sha256').update('your-password').digest('hex'))"
```

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Key used to sign session tokens |
| `AUTH_USERNAME` | The user allowed to log in |
| `AUTH_PASSWORD_HASH` | SHA-256 hex digest of that user's password |

## Testing

```bash
yarn test
```

Component tests with **Jest** and **React Testing Library** drive the cutting page the way a user
would:

- the form renders, and the right number of input blocks appears;
- empty inputs show validation errors;
- both warnings trigger: a small offcut, and cuts that fill the bars exactly;
- large quantities are handled;
- the form clears correctly.

CI runs lint, the tests and a production build on every push and pull request. Vercel deploys
`main` and creates a preview deployment for every pull request.

## Project layout

```
src/
├── app/
│   ├── page.tsx            # landing: sends logged-in users straight to the tool
│   ├── login/page.tsx      # login form
│   ├── cutting/page.tsx    # the tool: inputs, First-Fit Decreasing, warnings
│   ├── cutting/page.test.tsx
│   └── api/login|logout/   # session endpoints
├── components/LogoutButton.tsx
├── lib/auth.ts             # env credentials, JWT sign/verify
└── middleware.ts           # protects /cutting
```

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · jose (JWT) · Jest ·
React Testing Library · Vercel · GitHub Actions

## Rights

Built for MAFAC. The code is public to show my work, but it is **not licensed for reuse**. The
MAFAC name and logo belong to MAFAC.
