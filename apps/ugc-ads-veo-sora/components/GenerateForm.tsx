"use client";

import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";

const inputClass =
  "rounded-sm border border-border bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:border-accent";
const labelClass =
  "font-display text-xs font-medium uppercase tracking-wide text-ink-muted";

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

export function GenerateForm({
  clientId,
  onGenerated,
}: {
  clientId: string;
  onGenerated: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    formData.set("clientId", clientId);

    try {
      const res = await fetch("/api/generate", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Try again.");
        return;
      }
      formRef.current?.reset();
      setPhotoPreview(null);
      onGenerated();
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex h-fit flex-col gap-5 rounded-sm border border-border bg-surface p-6"
    >
      <h2 className="font-display text-xs font-semibold uppercase tracking-widest text-ink-muted">
        New video
      </h2>

      <Field id="productName" label="Product name">
        <input
          id="productName"
          name="productName"
          required
          className={inputClass}
          placeholder="e.g. Glow Serum"
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="photo" className={labelClass}>
          Product photo
        </label>
        <input
          id="photo"
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp"
          required
          onChange={handlePhotoChange}
          className="text-sm text-ink-muted file:mr-3 file:rounded-sm file:border file:border-border file:bg-canvas file:px-2 file:py-1 file:text-xs file:font-medium file:text-ink"
        />
        {photoPreview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoPreview}
            alt="Product photo preview"
            className="mt-1 h-24 w-24 rounded-sm border border-border object-cover"
          />
        )}
      </div>

      <Field id="avatarDescription" label="Avatar description">
        <textarea
          id="avatarDescription"
          name="avatarDescription"
          required
          rows={2}
          className={inputClass}
          placeholder="Who's holding the product? e.g. Woman, late 20s, casual streetwear"
        />
      </Field>

      <Field id="productFeatures" label="Product features">
        <textarea
          id="productFeatures"
          name="productFeatures"
          required
          rows={2}
          className={inputClass}
          placeholder="Key selling points to call out"
        />
      </Field>

      <Field id="videoSetting" label="Video setting">
        <textarea
          id="videoSetting"
          name="videoSetting"
          required
          rows={2}
          className={inputClass}
          placeholder="e.g. Bright kitchen, morning light"
        />
      </Field>

      {error && (
        <p role="alert" className="text-sm text-status-failed">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-sm bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {submitting ? "Starting…" : "Generate video"}
      </button>
    </form>
  );
}
