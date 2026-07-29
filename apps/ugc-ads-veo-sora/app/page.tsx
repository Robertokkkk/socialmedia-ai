"use client";

import { useState } from "react";
import { CLIENTS } from "@/lib/clients";
import { ClientSwitcher } from "@/components/ClientSwitcher";
import { GenerateForm } from "@/components/GenerateForm";
import { VideosPanel } from "@/components/VideosPanel";
import { logout } from "./actions";

export default function Home() {
  const [clientId, setClientId] = useState(CLIENTS[0].id);
  const [refreshKey, setRefreshKey] = useState(0);
  const client = CLIENTS.find((c) => c.id === clientId) ?? CLIENTS[0];

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="flex items-center justify-between border-b border-border bg-surface px-6 py-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            Novapul
          </p>
          <p className="font-display text-lg font-semibold text-ink">UGC Studio</p>
        </div>
        <div className="flex items-center gap-4">
          <ClientSwitcher clients={CLIENTS} value={clientId} onChange={setClientId} />
          <form action={logout}>
            <button
              type="submit"
              className="text-xs font-medium text-ink-muted hover:text-ink"
            >
              Log out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-8 p-6 lg:grid-cols-[380px_1fr]">
        <GenerateForm
          clientId={clientId}
          onGenerated={() => setRefreshKey((k) => k + 1)}
        />
        <VideosPanel
          key={clientId}
          clientId={clientId}
          clientName={client.name}
          refreshKey={refreshKey}
        />
      </main>
    </div>
  );
}
