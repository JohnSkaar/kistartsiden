"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

import type { FormState } from "@/lib/validation";

type Base = { name: string; label: string; hint?: ReactNode; state?: FormState; required?: boolean };

function val(state: FormState | undefined, name: string, fallback?: string) {
  const v = state?.values?.[name];
  return typeof v === "string" ? v : fallback;
}

export function FieldError({ state, name }: { state?: FormState; name: string }) {
  const msg = state?.errors?.[name];
  return msg ? (
    <p id={`${name}-feil`} className="field-error" role="alert">
      {msg}
    </p>
  ) : null;
}

export function TextField({
  name,
  label,
  hint,
  state,
  required,
  type = "text",
  defaultValue,
  autoComplete,
  placeholder,
  maxLength,
}: Base & { type?: string; defaultValue?: string; autoComplete?: string; placeholder?: string; maxLength?: number }) {
  const err = state?.errors?.[name];
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
        {required && <span className="text-amber"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        className="input"
        required={required}
        defaultValue={type === "password" ? undefined : val(state, name, defaultValue)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={err ? true : undefined}
        aria-describedby={err ? `${name}-feil` : hint ? `${name}-hint` : undefined}
      />
      {hint && (
        <p id={`${name}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      <FieldError state={state} name={name} />
    </div>
  );
}

export function TextArea({
  name,
  label,
  hint,
  state,
  required,
  defaultValue,
  rows = 6,
  maxLength,
}: Base & { defaultValue?: string; rows?: number; maxLength?: number }) {
  const err = state?.errors?.[name];
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
        {required && <span className="text-amber"> *</span>}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        className="input resize-y"
        required={required}
        maxLength={maxLength}
        defaultValue={val(state, name, defaultValue)}
        aria-invalid={err ? true : undefined}
        aria-describedby={err ? `${name}-feil` : hint ? `${name}-hint` : undefined}
        data-lenis-prevent
      />
      {hint && (
        <p id={`${name}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      <FieldError state={state} name={name} />
    </div>
  );
}

export function Select({
  name,
  label,
  hint,
  state,
  required,
  options,
  defaultValue,
}: Base & { options: readonly { value: string; label: string }[]; defaultValue?: string }) {
  const err = state?.errors?.[name];
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
        {required && <span className="text-amber"> *</span>}
      </label>
      <select
        id={name}
        name={name}
        className="input appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1l5 5 5-5' fill='none' stroke='%239aa8b8' stroke-width='1.5'/></svg>\")",
        }}
        required={required}
        defaultValue={val(state, name, defaultValue) ?? ""}
        aria-invalid={err ? true : undefined}
      >
        <option value="" disabled>
          Velg …
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <p className="field-hint">{hint}</p>}
      <FieldError state={state} name={name} />
    </div>
  );
}

export function RadioGroup({
  name,
  label,
  hint,
  state,
  options,
  defaultValue,
}: Base & { options: readonly { value: string; label: string }[]; defaultValue?: string }) {
  const current = val(state, name, defaultValue);
  return (
    <fieldset>
      <legend className="field-label">
        {label} <span className="text-amber">*</span>
      </legend>
      {hint && <p className="field-hint -mt-1 mb-3">{hint}</p>}
      <div className="grid gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-ink/40 p-3 text-sm text-paper/85 transition-colors has-[:checked]:border-aurora/60 has-[:checked]:bg-aurora/5"
          >
            <input type="radio" name={name} value={o.value} defaultChecked={current === o.value} required className="mt-0.5 accent-[#5EF0C8]" />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      <FieldError state={state} name={name} />
    </fieldset>
  );
}

export function Declarations({
  name,
  legend,
  items,
  state,
  intro,
}: {
  name: string;
  legend: string;
  items: { key: string; title: string; text: string }[];
  state?: FormState;
  intro?: ReactNode;
}) {
  const checked = state?.values?.[name];
  const set = new Set(Array.isArray(checked) ? checked : []);
  return (
    <fieldset className="rounded-2xl border border-amber/25 bg-amber/[0.03] p-5 sm:p-6">
      <legend className="px-2 font-mono text-xs uppercase tracking-[0.16em] text-amber">{legend}</legend>
      {intro && <div className="mb-4 text-sm text-paper/75">{intro}</div>}
      <div className="grid gap-3">
        {items.map((item) => (
          <label key={item.key} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-paper/85">
            <input type="checkbox" name={name} value={item.key} defaultChecked={set.has(item.key)} required className="mt-1 h-4 w-4 shrink-0 accent-[#5EF0C8]" />
            <span>
              <strong className="font-semibold text-paper">{item.title}.</strong> {item.text}
            </span>
          </label>
        ))}
      </div>
      <FieldError state={state} name={name} />
    </fieldset>
  );
}

export function SubmitButton({ children, pendingText = "Sender …", className = "btn-primary" }: { children: ReactNode; pendingText?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ state }: { state?: FormState }) {
  if (!state?.message) return null;
  return (
    <div
      role={state.ok ? "status" : "alert"}
      className={`rounded-xl border p-4 text-sm ${state.ok ? "border-aurora/40 bg-aurora/10 text-aurora" : "border-danger/40 bg-danger/10 text-danger"}`}
    >
      {state.message}
    </div>
  );
}

/** Usynlig felt som bare roboter fyller ut. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Nettsted
        <input type="text" name="nettsted" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
