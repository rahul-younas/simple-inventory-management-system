import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { authConfig } from './auth.config';
import connectDB from './lib/mongodb';
import User from './models/User';

/**
 * NextAuth.js Configuration (Node.js Runtime)
 * This file merges the edge-compatible config with Node.js specific logic
 * (Database connection, bcrypt password hashing)
 */

export const { handlers, signIn, signOut, auth } = NextAuth({
    ...authConfig,
    providers: [
        Credentials({
            // Credentials provider for email/password login
            name: 'Credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
            },

            /**
             * Authorize function - validates user credentials
             */
            async authorize(credentials) {
                try {
                    // Connect to database
                    await connectDB();

                    // Find user by email and include password field
                    const user = await User.findOne({
                        email: credentials.email
                    }).select('+password');

                    // Check if user exists
                    if (!user) {
                        return null;
                    }

                    // Check if account is active
                    if (!user.isActive) {
                        throw new Error('Account has been deactivated');
                    }

                    // Verify password
                    const isPasswordValid = await bcrypt.compare(
                        credentials.password,
                        user.password
                    );

                    if (!isPasswordValid) {
                        return null;
                    }

                    // Return user object (password excluded)
                    return {
                        id: user._id.toString(),
                        name: user.name,
                        email: user.email,
                        role: user.role,
                    };
                } catch (error) {
                    console.error('Authorization error:', error);
                    return null;
                }
            },
        }),
    ],

    // Session strategy
    session: {
        strategy: 'jwt', // Use JWT for sessions
    },

    // Secret for JWT encryption
    secret: process.env.NEXTAUTH_SECRET,
});
