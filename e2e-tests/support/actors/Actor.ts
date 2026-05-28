import { Page } from '@playwright/test';

/**
 * A Task performs UI actions (click, fill, navigate). Returns void whenever possible.
 */
export interface Task<T = void> {
    perform(actor: Actor): Promise<T>;
}

/**
 * A Question returns information (boolean, string, number) used with expect().
 */
export interface Question<T> {
    ask(actor: Actor): Promise<T>;
}

/**
 * Shared Actor for the whole suite. Specs must NOT modify this class.
 * The Actor performs Tasks and asks Questions; it never contains UI logic itself.
 */
export class Actor {
    private constructor(
        public readonly name: string,
        private readonly page: Page,
    ) {}

    static named(name: string, page: Page): Actor {
        return new Actor(name, page);
    }

    async perform<T>(task: Task<T>): Promise<T> {
        return task.perform(this);
    }

    async ask<T>(question: Question<T>): Promise<T> {
        return question.ask(this);
    }

    getPage(): Page {
        return this.page;
    }
}
