/**
 * NextAuth.js Configuration (Edge Compatible)
 * This file contains configuration that can run in the Edge runtime (Middleware)
 * It separates the config from the Node.js specific logic (Database, bcrypt)
 */
export const authConfig = {
    pages: {
        signIn: '/login', // Custom login page
    },
    callbacks: {
        /**
         * Authorized callback is used by Middleware to protect routes
         */
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isOnDashboard = nextUrl.pathname.startsWith('/dashboard');
            const isAuthPage = nextUrl.pathname === '/login' || nextUrl.pathname === '/register';

            if (isOnDashboard) {
                if (isLoggedIn) return true;
                return false; // Redirect unauthenticated users to login page
            } else if (isLoggedIn && isAuthPage) {
                return Response.redirect(new URL('/dashboard', nextUrl));
            }
            return true;
        },

        /**
         * JWT Callback - Add custom fields to JWT token
         */
        async jwt({ token, user }) {
            // Add user role to token on sign in
            if (user) {
                token.role = user.role;
                token.id = user.id;
            }
            return token;
        },

        /**
         * Session Callback - Add custom fields to session
         */
        async session({ session, token }) {
            // Add user role and id to session
            if (token) {
                session.user.role = token.role;
                session.user.id = token.id;
            }
            return session;
        },
    },
    providers: [], // Providers are configured in auth.js to avoid Edge runtime issues
};
