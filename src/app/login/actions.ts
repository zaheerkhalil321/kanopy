"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

/** `email` refills the field, because React clears the form after each submit. */
export type LoginState = { error: string; email: string } | null;

export async function login(_previous: LoginState, form: FormData): Promise<LoginState> {
  const next = form.get("next");
  const email = form.get("email");
  try {
    await signIn("credentials", {
      email,
      password: form.get("password"),
      // Paths only. Auth.js also refuses to redirect to another site.
      redirectTo: typeof next === "string" && next.startsWith("/") ? next : "/",
    });
  } catch (error) {
    // A successful sign-in throws a redirect, which must pass through.
    if (!(error instanceof AuthError)) throw error;
    if (error.type !== "CredentialsSignin") console.error(error);
    return {
      error: "Invalid email or password",
      email: typeof email === "string" ? email : "",
    };
  }
  return null;
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}
