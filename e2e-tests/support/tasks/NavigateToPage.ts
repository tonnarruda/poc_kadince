import { Task, Actor } from '../actors/Actor';

/**
 * Navigates the actor to a path relative to the configured `baseURL`.
 * Example: NavigateToPage.to('/login')
 */
export class NavigateToPage implements Task {
    private constructor(private readonly path: string) {}

    async perform(actor: Actor): Promise<void> {
        await actor.getPage().goto(this.path, { waitUntil: 'domcontentloaded' });
    }

    static to(path: string): NavigateToPage {
        return new NavigateToPage(path);
    }
}
