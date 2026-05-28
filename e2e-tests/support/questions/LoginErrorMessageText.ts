import { Question, Actor } from '../actors/Actor';

/**
 * Returns the login error message text (per guideline §"Frontend Success/Error
 * Messages": message Questions return the string, not a boolean).
 * The page renders errors in a `[role="alert"][aria-live="assertive"]` container.
 */
export class LoginErrorMessageText implements Question<string> {
    async ask(actor: Actor): Promise<string> {
        const page = actor.getPage();

        const alert = page.locator('[role="alert"]').first();

        await alert.waitFor({ state: 'visible', timeout: 10000 });

        return (await alert.textContent())?.trim() ?? '';
    }

    static check(): LoginErrorMessageText {
        return new LoginErrorMessageText();
    }
}
