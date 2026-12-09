"use client";

import Link from "next/link";
import { useActionState } from "react";

import { createProjectAction, updateProjectAction } from "@/app/actions/projects";
import type { Project } from "@/lib/db/schema";
import { PROJECT_DECLARATION } from "@/lib/guidelines";
import { CATEGORIES } from "@/lib/site";
import type { FormState } from "@/lib/validation";

import { FieldError, FormMessage, Select, SubmitButton, TextArea, TextField } from "./Fields";

const initial: FormState = {};

export function ProjectForm({ project }: { project?: Project }) {
  const [state, action] = useActionState(project ? updateProjectAction : createProjectAction, initial);
  const d = project;
  const checked = state.values?.declaration;
  const declaration = PROJECT_DECLARATION[0];
  return (
    <form action={action} className="grid gap-6" noValidate>
      {d && <input type="hidden" name="projectId" value={d.id} />}
      <FormMessage state={state} />

      <TextField
        name="url"
        label="Lenke til siden din"
        required
        type="url"
        state={state}
        defaultValue={d?.url}
        placeholder="https://"
        hint="Vi lager et lite glimt av siden som vises i oversikten."
      />
      <TextField name="title" label="Navn på ideen" required state={state} defaultValue={d?.title} maxLength={90} />
      <TextField
        name="tagline"
        label="Én setning om ideen"
        required
        state={state}
        defaultValue={d?.tagline}
        maxLength={160}
        hint="Dette er det folk ser i oversikten. Gjør dem nysgjerrige."
      />
      <TextArea
        name="description"
        label="Fortell mer"
        required
        rows={6}
        maxLength={6000}
        state={state}
        defaultValue={d?.description}
        hint="Hva er ideen, hvem er den for, og hva trenger du? Leter du etter partnere, testere eller investorer, skriv det."
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Select name="category" label="Kategori" required state={state} defaultValue={d?.category} options={CATEGORIES.map((c) => ({ value: c.slug, label: c.label }))} />
        <TextField name="tags" label="Stikkord (valgfritt)" state={state} defaultValue={d?.tags.join(", ")} hint="Kommaseparert, maks 8." />
      </div>
      <TextField name="repoUrl" label="Lenke til kode (valgfritt)" type="url" state={state} defaultValue={d?.repoUrl ?? ""} placeholder="https://github.com/…" />

      <div className="border-t border-white/10 pt-6">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-paper/75">
          <input
            type="checkbox"
            name="declaration"
            value={declaration.key}
            defaultChecked={Array.isArray(checked) && checked.includes(declaration.key)}
            required
            className="mt-1 h-4 w-4 shrink-0 accent-[#5EF0C8]"
          />
          <span>
            {declaration.text}{" "}
            <Link href="/retningslinjer" target="_blank" className="text-aurora underline">
              Retningslinjer
            </Link>
          </span>
        </label>
        <FieldError state={state} name="declaration" />
      </div>

      <div>
        <SubmitButton pendingText="Deler …">{d ? "Lagre endringer" : "Del siden"}</SubmitButton>
      </div>
    </form>
  );
}
