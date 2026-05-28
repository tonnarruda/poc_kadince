export interface TestUser {
    /** Optional; the guideline's example object omits it, so it stays optional here. */
    id?: string;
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

export const invalidUser = {
    email: 'invalid-user@example.com',
    password: 'definitely-wrong-password',
} as const;
