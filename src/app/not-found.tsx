import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <p className="eyebrow mb-4">404</p>
      <h1 className="display text-[clamp(3rem,8vw,7rem)] text-paper">
        Her er det <em className="text-amber">mørkt.</em>
      </h1>
      <p className="mt-6 max-w-lg text-paper/70">Siden finnes ikke, eller prosjektet er ikke publisert.</p>
      <Link href="/" className="btn-primary mt-8">Til forsiden</Link>
    </div>
  );
}
