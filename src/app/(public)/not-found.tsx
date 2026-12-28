import { NotFoundContent } from "@/components/layout/not-found-content";

/** 404 page for public routes (rendered inside the public navbar/footer). */
export default function PublicNotFound() {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        className="bg-grid mask-fade-bottom absolute inset-0 -z-10 opacity-60"
        aria-hidden="true"
      />
      <div
        className="absolute top-0 left-1/2 -z-10 size-[24rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
        aria-hidden="true"
      />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 sm:px-6 lg:py-28">
        <NotFoundContent />
      </div>
    </section>
  );
}
