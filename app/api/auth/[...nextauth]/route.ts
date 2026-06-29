import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { pool } from "@/lib/db"
import bcrypt from "bcryptjs"

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials: any) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const [rows]: any = await pool.query(
          "SELECT * FROM users WHERE email = ?",
          [credentials.email]
        )

        if (rows.length === 0) {
          console.log("User not found")
          return null
        }

        const user = rows[0]

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password_hash
        )

        if (!isValid) {
          return null
        }

        return {
  id: user.id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  is_admin: !!user.is_admin,
}
      },
    }),
  ],

  session: {
    strategy: "jwt" as const,
  },

  callbacks: {
    async jwt({ token, user }: any) {
  if (user) {
    token.id = user.id
    token.role = user.role
    token.is_admin = user.is_admin
  }
  return token
},
    async session({ session, token }: any) {
  if (session.user) {
    (session.user as any).id = token.id
    ;(session.user as any).role = token.role
    ;(session.user as any).is_admin = token.is_admin
  }
  return session
},
  },

  secret: process.env.NEXTAUTH_SECRET,
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }