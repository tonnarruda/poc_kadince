import { Task, Actor } from '../actors/Actor';

/**
 * Logs in via the email/password form at /login.
 *
 * NOTE ON SELECTORS:
 * The guideline mandates `data-testid` for every interaction, but the live
 * qat.kadince.dev login page exposes NONE. We therefore fall back to the most
 * stable, non-textual selectors available (`#email`, `#password`,
 * `button[type="submit"]`) — never text or CSS-class selectors, per guideline §5/§15.
 * When the app adds `data-testid` (e.g. `user-login`, `password-login`,
 * `submit-login`), swap the selectors below; nothing else needs to change.
 */
export class Login implements Task {
    private constructor(
        private readonly email: string,
        private readonly password: string,
    ) {}

    async perform(actor: Actor): Promise<void> {
        const page = actor.getPage();

        await page.waitForSelector('#email', { timeout: 30000 });

        await page.fill('#email', this.email);
        await page.fill('#password', this.password);

        await page.click('button[type="submit"]');
    }

    static withCredentials(email: string, password: string): Login {
        return new Login(email, password);
    }
}
