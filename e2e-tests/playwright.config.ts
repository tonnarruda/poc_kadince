import { defineConfig, devices } from '@playwright/test';

// Load `.env` (gitignored) into process.env if present. Uses Node's native
// loader (Node 20.12+/22) so no extra dependency is needed.
try {
    process.loadEnvFile('.env');
} catch {
    // No .env file — fine; env vars may come from the shell/CI instead.
}

/**
 * Playwright config — conventions per guideline §10/§12.
 * baseURL lets specs navigate with relative paths (NavigateToPage.to('/login')).
 */
export default defineConfig({
    testDir: './tests',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    reporter: process.env.CI ? [['github'], ['html']] : 'html',

    use: {
        baseURL: process.env.E2E_BASE_URL ?? 'https://qat.kadince.dev',
        screenshot: 'only-on-failure',
        trace: 'on-first-retry',
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        // Firefox / WebKit are optional (guideline §1) — uncomment to enable:
        // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
        // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    ],
});
