import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  credentialsMatch,
  createSessionToken,
  isAdminRequest,
  sessionCookieOptions,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

// Is the current browser logged in as admin?
export async function GET() {
  return Response.json({ isAdmin: await isAdminRequest() });
}

// Log in.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!credentialsMatch(username, password)) {
    // Small delay to slow down password guessing.
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: "Incorrect username or password." }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, createSessionToken(), sessionCookieOptions);
  return Response.json({ isAdmin: true });
}

// Log out.
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  return Response.json({ isAdmin: false });
}
