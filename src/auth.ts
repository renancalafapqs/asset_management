import NextAuth from "next-auth";

import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/prisma/db";

import type { NextAuthConfig } from "next-auth";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import { createId } from "@paralleldrive/cuid2";

const config = {
  adapter: PrismaAdapter(prisma),
  providers: [
    MicrosoftEntraID({
      allowDangerousEmailAccountLinking: true,
      clientId: process.env.AUTH_MS_ENTRA_ID,
      clientSecret: process.env.AUTH_MS_ENTRA_SECRET,
      tenantId: process.env.AUTH_MS_ENTRA_TENANT_ID,
    }),
  ],
  session: {
    generateSessionToken() {
      return createId();
    },
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      return true;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? '';
      return session;
    },
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(config);
