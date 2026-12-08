"use client";

import Link from "next/link";
import { useActionState } from "react";

import { createProjectAction, updateProjectAction } from "@/app/actions/projects";
import type { Project } from "@/lib/db/schema";
import { DECLARATION_VERSION, PROJECT_DECLARATION } from "@/lib/guidelines";
import { CATEGORIES, LICENSES, PERSONAL_DATA_OPTIONS, RISK_AREAS } from "@/lib/site";
import type { FormState } from "@/lib/validation";

import { Declarations, FormMessage, RadioGroup, Select, SubmitButton, TextArea, TextField } from "./Fields";

const initial: FormState = {};

export function ProjectForm({ project }: { project?: Project }) {
  const [state, action] = useActionState(project ? updateProjectAction : createProjectAction, initial);
  const d = project;
  return (
    <form action={action} className="grid gap-10" noValidate>
      {d && <input type="hidden" name="projectId" value={d.id} />}
      <FormMessage state={state} />

      <section className="grid gap-5">
        <h2 className="display text-3xl text-paper">Om prosjektet</h2>
        <TextField name="title" label="Tittel" required state={state} defaultValue={d?.title} maxLength={90} />
        <TextField name="tagline" label="Kort beskrivelse" required state={state} defaultValue={d?.tagline} maxLength={160} hint="Én setning, maks 160 tegn. Vises på kortet i katalogen." />
        <TextArea
          name="description"
          label="Beskrivelse"
          required
          rows={8}
          maxLength={6000}
          state={state}
          defaultValue={d?.description}
          hint="Hva gjør prosjektet, hvem er det for, og hvordan brukes KI? Ikke ta med personopplysninger om andre."
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="url" label="Lenke til prosjektet" required type="url" state={state} defaultValue={d?.url} placeholder="https://" hint="Siden blir kontrollert automatisk og overvåket etter publisering." />
          <TextField name="repoUrl" label="Lenke til kode (valgfritt)" type="url" state={state} defaultValue={d?.repoUrl ?? ""} placeholder="https://github.com/…" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Select name="category" label="Kategori" required state={state} defaultValue={d?.category} options={CATEGORIES.map((c) => ({ value: c.slug, label: c.label }))} />
          <TextField name="tags" label="Stikkord (valgfritt)" state={state} defaultValue={d?.tags.join(", ")} hint="Kommaseparert, maks 8." />
        </div>
      </section>

      <section className="grid gap-5">
        <h2 className="display text-3xl text-paper">KI, data og rettigheter</h2>
        <TextField name="aiTools" label="KI-modeller og tjenester" required state={state} defaultValue={d?.aiTools} placeholder="F.eks. Claude, Whisper, egen modell trent på …" hint="Åpenhet om KI-bruk er et krav (KI-forordningen art. 50)." />
        <TextArea name="dataSources" label="Datakilder (valgfritt)" rows={3} maxLength={600} state={state} defaultValue={d?.dataSources ?? ""} hint="Hvilke data er brukt til trening, testing eller innhold, og med hvilken lisens?" />
        <Select name="license" label="Lisens for prosjektet" required state={state} defaultValue={d?.license} options={LICENSES.map((l) => ({ value: l, label: l }))} />
        <RadioGroup name="personalData" label="Behandler prosjektet personopplysninger?" state={state} options={PERSONAL_DATA_OPTIONS} defaultValue={d?.personalData} />
        <RadioGroup
          name="riskArea"
          label="Berører prosjektet et høyrisikoområde?"
          hint="Høyrisikoprosjekter er velkomne som demo eller forskning, men vurderes alltid manuelt."
          state={state}
          options={RISK_AREAS}
          defaultValue={d?.riskArea}
        />
      </section>

      <Declarations
        name="declaration"
        legend={`Etisk og rettslig erklæring · ${DECLARATION_VERSION}`}
        items={PROJECT_DECLARATION}
        state={state}
        intro={
          <>
            Erklæringen lagres med tidspunkt og versjon{d ? " og avgis på nytt ved hver endring" : ""}. Se{" "}
            <Link href="/retningslinjer" target="_blank" className="text-aurora underline">
              retningslinjene
            </Link>{" "}
            for forklaring av hvert punkt.
          </>
        }
      />

      <div className="flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-lg text-sm text-mist">
          Etter innsending kontrolleres teksten og den lenkede siden automatisk. Ved mistanke om brudd venter publiseringen på
          manuell vurdering. Du får beskjed i begge tilfeller.
        </p>
        <SubmitButton pendingText="Sender inn …">{d ? "Lagre og kontroller på nytt" : "Send inn til kontroll"}</SubmitButton>
      </div>
    </form>
  );
}
