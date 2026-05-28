# Implementation Specification — E2E Tests (`e2e-tests/`)

> **Purpose**: normative document that defines **how** to implement end-to-end tests inside the `e2e-tests/` directory. Every E2E specification artifact (`.specify/` or tech spec in `docs/`) must reference this document instead of redefining standards.

> **Who should use this**: anyone creating or reviewing E2E tests. Scenario specs in `.specify/` (e.g. `login/spec.md`) describe **what** to test; this document describes **how** to structure, name, and implement tests.

---

# 1. Stack

- **Runner**: Playwright Test (`@playwright/test`)
- **Language**: TypeScript
- **Architectural pattern**: **Screenplay Pattern** (`Actor` + `Task` + `Question`)
- **Browsers**: Chromium (required), Firefox and WebKit (optional via projects)

---

# 2. Screenplay Pattern

The actor (`Actor`) **performs** Tasks and **asks** Questions. Tasks execute actions; Questions return information/assertions. UI logic must never be placed directly inside the spec — always encapsulate it in a Task or Question.

## 2.1 Actor

The `Actor` class is shared across the entire suite and must not be modified by specs.

```typescript
// e2e-tests/support/actors/Actor.ts
export class Actor {
    constructor(public readonly name: string, private readonly page: Page) {}

    static named(name: string, page: Page): Actor;

    async perform<T>(task: Task<T>): Promise<T>;

    async ask<T>(question: Question<T>): Promise<T>;

    getPage(): Page;
}

export interface Task<T = void> {
    perform(actor: Actor): Promise<T>;
}

export interface Question<T> {
    ask(actor: Actor): Promise<T>;
}
```

---

## 2.2 Task

Tasks **perform UI actions** (clicking, filling forms, navigation). Whenever possible, they should return `void`.

### Rules

- One class per intent
- Class name in **PascalCase verb+noun**
- Static fluent factory methods:
  - `withCredentials`
  - `withEmail`
  - `to`
  - `now`
  - `of`
- Instance method must always be `perform(actor)`
- Every relevant interaction must use `data-testid`

### Template

```typescript
import { Task, Actor } from '../actors/Actor';

export class Login implements Task {
    constructor(
        private readonly email: string,
        private readonly password: string,
    ) {}

    async perform(actor: Actor): Promise<void> {
        const page = actor.getPage();

        await page.waitForSelector(
            '[data-testid="user-login"]',
            { timeout: 30000 }
        );

        await page.fill(
            '[data-testid="user-login"]',
            this.email
        );

        await page.fill(
            '[data-testid="password-login"]',
            this.password
        );

        await page.click(
            '[data-testid="submit-login"]'
        );
    }

    static withCredentials(
        email: string,
        password: string,
    ): Login {
        return new Login(email, password);
    }
}
```

---

## 2.3 Question

Questions return information (`boolean`, `string`, `number`) and are used with `expect()`.

### Rules

- Name in PascalCase
- Instance method must always be `ask(actor)`
- `expect()` belongs in the spec
- Questions only return values

---

## Specific Rule — Frontend Success/Error Messages

Questions validating UI messages must return the **message text** (`string`) instead of a visibility boolean.

### ✅ Correct

```typescript
expect(
    await actor.ask(
        CardMachineErrorMessageText.check()
    )
).toBe(
    'A device with this serial number already exists'
);
```

### ❌ Incorrect

```typescript
expect(
    await actor.ask(
        ErrorMessageVisible.withText('A device already exists')
    )
).toBe(true);
```

### Naming Convention

```text
<Context><Success|Error>MessageText
```

Examples:

- `CardMachineErrorMessageText`
- `CardMachineSuccessMessageText`
- `LoginErrorMessageText`

---

## Boolean Question Template

```typescript
import { Question, Actor } from '../actors/Actor';

export class IsLoggedIn implements Question<boolean> {
    async ask(actor: Actor): Promise<boolean> {
        const page = actor.getPage();

        return await page
            .locator('[data-testid="user-menu"]')
            .isVisible();
    }

    static check(): IsLoggedIn {
        return new IsLoggedIn();
    }
}
```

---

## Message Question Template

```typescript
import { Question, Actor } from '../actors/Actor';

export class CardMachineErrorMessageText
    implements Question<string>
{
    async ask(actor: Actor): Promise<string> {
        const page = actor.getPage();

        const panel = page.locator(
            '[data-testid="card-machine-error"]'
        );

        await panel.waitFor({
            state: 'visible',
            timeout: 10000,
        });

        return (
            (await panel.textContent())?.trim()
            ?? ''
        );
    }

    static check(): CardMachineErrorMessageText {
        return new CardMachineErrorMessageText();
    }
}
```

---

# 3. Folder Structure

```text
e2e-tests/
├── README.md
├── .specify/
│   ├── README.md
│   └── <feature>/
│       ├── spec.md
│       ├── plan.md
│       └── task.md
├── docs/
│   └── playwright-guidelines.md
├── tests/
│   ├── auth.setup.ts
│   └── <feature>.spec.ts
├── support/
│   ├── index.ts
│   ├── actors/Actor.ts
│   ├── tasks/<Feature>Task.ts
│   ├── questions/<Feature>Question.ts
│   ├── helpers/<feature>.helper.ts
│   └── utils/<feature>.ts
├── fixtures/<feature>.data.ts
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

---

# 4. Difference Between Task, Helper, and Util

| Category | Folder | Usage |
|---|---|---|
| Task | `support/tasks/` | UI actions |
| Question | `support/questions/` | Retrieve information |
| Helper | `support/helpers/` | Reusable Playwright/API logic |
| Util | `support/utils/` | Pure utility functions |
| Fixture | `fixtures/` | Static test data |

---

# 5. Selectors

### ✅ Correct

```typescript
await page.click('[data-testid="submit-login"]');
```

### ❌ Incorrect

```typescript
await page.click('button:has-text("Login")');
await page.click('.login-form .btn-primary');
```

---

## `data-testid` Convention

- kebab-case
- Pattern:
  - `<verb-or-type>-<context>`

Examples:

- `submit-login`
- `user-login`
- `password-login`
- `forgot-password`
- `google-login`

---

# 6. Fixtures

```typescript
export interface TestUser {
  id: string;
  email: string;
  password: string;
  profile: 'host-admin' | 'tenant-user';
  has2FA: boolean;
  twoFactorMethod?: 'sms' | 'email';
}

export const users = {
  hostAdmin: {
    email: process.env.E2E_HOST_ADMIN_EMAIL ?? '',
    password: process.env.E2E_HOST_ADMIN_PASSWORD ?? '',
    profile: 'host-admin',
    has2FA: false,
  },
} as const satisfies Record<string, TestUser>;
```

---

# 7. Spec Structure

```typescript
import { test, expect } from '@playwright/test';

import {
    Actor,
    NavigateToPage,
    Login,
    IsLoggedIn,
    LoginErrorMessageText,
} from '../support';

import { users } from '../fixtures/users.data';

test.describe('Feature Login', () => {
    let actor: Actor;

    test.beforeEach(async ({ page }) => {
        actor = Actor.named('User', page);

        await actor.perform(
            NavigateToPage.to('/login')
        );
    });

    test(
        'should authenticate a user with valid credentials and no 2FA',
        async () => {
            const user = users.tenantUserNo2FA;

            await actor.perform(
                Login.withCredentials(
                    user.email,
                    user.password,
                )
            );

            expect(
                await actor.ask(IsLoggedIn.check())
            ).toBe(true);
        }
    );
});
```

---

# 8. Spec Rules

- Import only from `../support`
- Never call `page.click()` directly in specs
- Never use `expect(page.locator(...))`
- Use `beforeEach` for Actor setup
- Use Tasks and Questions for all interactions/assertions

---

# 9. Naming Conventions

## Describe

```typescript
Feature <Name>
```

Examples:

- `Feature Login`
- `Feature Payments`

---

## Test

```typescript
should <behavior> <when/with/on> <context>
```

Examples:

- `should authenticate a user with valid credentials and no 2FA`
- `should display an error message when logging in with an incorrect password`

---

# 10. Playwright Config

## Conventions

```typescript
retries: process.env.CI ? 2 : 0
screenshot: 'only-on-failure'
trace: 'on-first-retry'
```

---

# 11. Storage State

Authenticated specs must use:

```typescript
use: {
    storageState: 'storageState.json'
}
```

---

# 12. Observability

- Traces enabled on retry
- Screenshot only on failure
- HTML report
- GitHub reporter in CI

---

# 13. Commit Convention

Examples:

```text
test: add E2E spec for password recovery via email
```

---

# 14. E2E Feature Checklist

- [ ] All interactive elements have `data-testid`
- [ ] Tasks created
- [ ] Questions created
- [ ] Fixtures created
- [ ] Spec created
- [ ] Naming conventions followed
- [ ] No direct Playwright UI interaction in specs
- [ ] Environment variables documented

---

# 15. What NOT To Do

- ❌ Do not use Page Object Model
- ❌ Do not use translated text selectors
- ❌ Do not use arbitrary sleeps
- ❌ Do not commit credentials
- ❌ Do not place UI logic in specs
- ❌ Do not modify `Actor.ts`