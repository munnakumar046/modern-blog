import { NotFoundContent } from "@/components/layout/not-found-content";

/** Root-level 404 page for routes outside the public layout (e.g. /admin/*). */
export default function RootNotFound() {
  return (
    <main className="flex min-h-svh flex-1 flex-col items-center justify-center bg-background px-4 py-16">
      <NotFoundContent />
    </main>
  );
}
