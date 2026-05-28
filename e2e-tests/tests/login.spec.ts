import { test, expect } from '@playwright/test';

import {
    Actor,
    NavigateToPage,
    Login,
    IsLoggedIn,
    LoginErrorMessageText,
} from '../support';

import { users, invalidUser } from '../fixtures/users.data';

test.describe('Feature Login', () => {
    let actor: Actor;

    test.beforeEach(async ({ page }) => {
        actor = Actor.named('User', page);

        await actor.perform(NavigateToPage.to('/login'));
    });

    test('should display an error message when logging in with incorrect credentials', async () => {
        await actor.perform(
            Login.withCredentials(invalidUser.email, invalidUser.password),
        );

        expect(await actor.ask(LoginErrorMessageText.check())).toBe(
            'Oops! Invalid email or password.',
        );
    });

    test('should authenticate a user with valid credentials and no 2FA', async () => {
        const user = users.hostAdmin;

        test.skip(
            !user.email || !user.password,
            'Set E2E_HOST_ADMIN_EMAIL and E2E_HOST_ADMIN_PASSWORD to run the happy path.',
        );

        await actor.perform(
            Login.withCredentials(user.email, user.password),
        );

        expect(await actor.ask(IsLoggedIn.check())).toBe(true);
    });
});
