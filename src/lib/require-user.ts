import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isTeamMember } from "@/lib/team-users";

/** Call before loading any data. Checks the session and the current team list. */
export async function requireUser() {
  const email = (await auth())?.user?.email;
  if (!email || !isTeamMember(email)) redirect("/login");
  return email;
}
