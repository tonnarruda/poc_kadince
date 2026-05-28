import { Question, Actor } from '../actors/Actor';

/**
 * True once the actor is authenticated. The app has no `data-testid="user-menu"`,
 * so we use the most reliable signal available: a navigation away from /login.
 */
export class IsLoggedIn implements Question<boolean> {
    async ask(actor: Actor): Promise<boolean> {
        const page = actor.getPage();

        try {
            await page.waitForURL((url) => !url.pathname.includes('/login'), {
                timeout: 15000,
            });
            return true;
        } catch {
            return false;
        }
    }

    static check(): IsLoggedIn {
        return new IsLoggedIn();
    }
}
