import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { checkLogin, isTeamMember } from "@/lib/team-users";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true, // needed by `npm start` outside Vercel
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize({ email, password }) {
        const member = await checkLogin(email, password);
        return member ? { id: member, email: member } : null;
      },
    }),
  ],
  callbacks: {
    // Runs whenever a session is read. Returning null ends the session, so a
    // person removed from TEAM_USERS can't keep using an old cookie.
    jwt: ({ token }) => (isTeamMember(token.email) ? token : null),
  },
});
