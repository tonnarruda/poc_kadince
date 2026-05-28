# Kadince E2E — Login POC

Proof-of-concept end-to-end test for `https://qat.kadince.dev/login`, built with
**Playwright + TypeScript** using the **Screenplay pattern** (Actor / Task / Question),
following [`../guideline.md`](../guideline.md).

## Quick start

```bash
cd e2e-tests
npm install
npx playwright install chromium

npm test            # run all tests (headless)
npm run test:headed # watch it in a real browser
npm run report      # open the HTML report
```

## What is covered

| Test | Needs credentials? | Status |
|---|---|---|
| `should display an error message when logging in with incorrect credentials` | No | ✅ Runs & passes |
| `should authenticate a user with valid credentials and no 2FA` | Yes | ⏭️ Self-skips until env vars are set |

### Running the happy path

```bash
cp .env.example .env   # then fill in the values
E2E_HOST_ADMIN_EMAIL='you@kadince.dev' \
E2E_HOST_ADMIN_PASSWORD='••••••••' \
npm test
```

The happy-path test calls `test.skip(...)` when the env vars are empty, so the
suite stays green without credentials.

## Layout

```
e2e-tests/
├── tests/login.spec.ts              # the spec (no UI logic here)
├── support/
│   ├── index.ts                     # barrel — specs import only from here
│   ├── actors/Actor.ts              # shared Actor (do not modify)
│   ├── tasks/NavigateToPage.ts      # UI action: navigate
│   ├── tasks/Login.ts      # UI action: fill + submit login
│   ├── questions/IsLoggedIn.ts      # boolean Question
│   └── questions/LoginErrorMessageText.ts  # message Question (returns string)
├── fixtures/users.data.ts           # test data (no real secrets)
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## ⚠️ Deviation from the guideline: selectors

The guideline mandates `data-testid` on every interactive element. **The live
`qat.kadince.dev` login page exposes none.** To stay honest, this POC uses the
most stable, **non-textual** selectors actually present on the page (never text
or CSS-class selectors, per guideline §5/§15):

| Element | Selector used | Ideal `data-testid` (guideline) |
|---|---|---|
| Email input | `#email` | `user-login` |
| Password input | `#password` | `password-login` |
| Submit button | `button[type="submit"]` | `submit-login` |
| Error message | `[role="alert"]` | `login-error` |

**Recommended follow-up:** ask the frontend team to add the `data-testid`s above.
Once present, only the selector strings in `Login` / the Questions need
to change — the Screenplay structure stays identical.

## Notes & next steps

- **Login success signal:** with no `data-testid="user-menu"`, `IsLoggedIn`
  treats a navigation away from `/login` as success. Tighten this once a stable
  post-login element exists.
- **Storage state / auth setup** (guideline §11): not wired in — these tests
  *exercise* login, so they must start unauthenticated. For other authenticated
  features, add `tests/auth.setup.ts` + `storageState.json` later.
- **2FA:** out of scope for this POC (the fixture user is `has2FA: false`).
```
