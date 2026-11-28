import LibraryClient from "@/components/LibraryClient";
import { getLibrary } from "@/lib/store";
import { isAdminRequest } from "@/lib/auth";

// Always read the latest saved library.
export const dynamic = "force-dynamic";

export default async function Home() {
  const [library, isAdmin] = await Promise.all([getLibrary(), isAdminRequest()]);
  return (
    <LibraryClient
      initialBooks={library.books}
      initialUpcoming={library.upcoming}
      initialIsAdmin={isAdmin}
    />
  );
}
