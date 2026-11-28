import { isAdminRequest } from "@/lib/auth";
import { getLibrary, saveLibrary, resetLibrary } from "@/lib/store";
import { cleanLibrary } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(await getLibrary());
  } catch (err) {
    console.error("GET /api/library failed:", err);
    return Response.json({ error: "Could not load the library." }, { status: 500 });
  }
}

// Replace the whole library (admin only).
export async function PUT(request) {
  if (!(await isAdminRequest())) {
    return Response.json({ error: "Admin login required." }, { status: 401 });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const library = cleanLibrary(body);
  if (!library) {
    return Response.json({ error: "Invalid library data." }, { status: 400 });
  }
  try {
    await saveLibrary(library);
    return Response.json(library);
  } catch (err) {
    console.error("PUT /api/library failed:", err);
    return Response.json({ error: err.message || "Could not save." }, { status: 500 });
  }
}

// Restore the defaults from data/*.js (admin only).
export async function DELETE() {
  if (!(await isAdminRequest())) {
    return Response.json({ error: "Admin login required." }, { status: 401 });
  }
  try {
    return Response.json(await resetLibrary());
  } catch (err) {
    console.error("DELETE /api/library failed:", err);
    return Response.json({ error: err.message || "Could not reset." }, { status: 500 });
  }
}
