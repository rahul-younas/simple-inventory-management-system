import { handlers } from '../../../../auth';

/**
 * NextAuth.js API Route Handler
 * Handles all authentication requests (sign in, sign out, session, etc.)
 * This is required for NextAuth.js to work
 */

export const { GET, POST } = handlers;
