import Link from "next/link";

import type { Project } from "@/lib/db/schema";
import { categoryLabel } from "@/lib/site";

import { ProjectCover } from "./ProjectCover";

type CardProject = Pick<Project, "slug" | "title" | "tagline" | "category" | "aiTools">;

export function ProjectCard({ project }: { project: CardProject }) {
  return (
    <Link
      href={`/prosjekter/${project.slug}`}
      className="group card block overflow-hidden transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-aurora/40"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <ProjectCover seed={project.slug} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-paper/80 backdrop-blur">
          {categoryLabel(project.category)}
        </span>
      </div>
      <div className="p-5">
        <h3 className="display text-2xl text-paper transition-colors group-hover:text-aurora">{project.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-paper/70">{project.tagline}</p>
        <p className="mt-4 truncate font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mist">KI: {project.aiTools}</p>
      </div>
    </Link>
  );
}
