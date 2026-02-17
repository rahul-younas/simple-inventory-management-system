'use client';

import { SessionProvider } from 'next-auth/react';

/**
 * AuthContext Provider
 * Wraps the application with NextAuth SessionProvider
 */
export default function AuthContext({ children }) {
    return <SessionProvider>{children}</SessionProvider>;
}
