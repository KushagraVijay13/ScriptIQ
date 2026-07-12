import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing email or password");
        }

        const users = await query<any[]>(
          "SELECT * FROM User WHERE email = ?",
          [credentials.email]
        );
        const user = users && users.length > 0 ? users[0] : null;

        if (!user || !user.password) {
          throw new Error("No user found with this email");
        }

        const isValid = await bcrypt.compare(credentials.password, user.password);

        if (!isValid) {
          throw new Error("Incorrect password");
        }

        if (user.status === 'DISABLED') {
          throw new Error("Your account has been disabled. Please contact support.");
        }

        // Update last login
        await query("UPDATE User SET lastLogin = NOW() WHERE id = ?", [user.id]);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          sessionVersion: user.sessionVersion || 0,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.sessionVersion = (user as any).sessionVersion || 0;
      } else if (token?.id) {
        // Query the database to check if disabled or session version changed
        try {
          const dbUsers = await query<any[]>(
            "SELECT status, sessionVersion FROM User WHERE id = ?",
            [token.id]
          );
          if (dbUsers && dbUsers.length > 0) {
            const dbUser = dbUsers[0];
            if (dbUser.status === 'DISABLED') {
              token.disabled = true;
            }
            if (dbUser.sessionVersion !== token.sessionVersion) {
              token.forceLogout = true;
            }
          } else {
            // User deleted from DB
            token.forceLogout = true;
          }
        } catch (e) {
          // If DB query fails, continue with cached token
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token && (token.disabled || token.forceLogout)) {
        return {
          ...session,
          user: undefined,
          expires: new Date(0).toISOString(),
        } as any;
      }
      if (token) {
        if (session.user) {
          (session.user as any).id = token.id;
          (session.user as any).role = token.role;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-only",
};
