"use client";
import { useState } from "react";
import { GlassButton } from "./ui/Glass";
import type { SavedScenarioDTO } from "@/lib/types";

export function Sharing({ scenario }: { scenario: SavedScenarioDTO }) {
  const [link, setLink] = useState(scenario.shareId);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function change(shared: boolean) {
    if (
      shared &&
      !confirm(
        "Anyone with this link can view the workload and its costs until you revoke access. Continue?",
      )
    )
      return;
    setBusy(true);
    try {
      const res = await fetch("/api/scenarios/" + scenario.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shared }),
      });
      if (!res.ok) throw Error();
      const { scenario: row } = await res.json();
      setLink(row.shareId);
      setMessage(shared ? "Read-only link ready." : "Link revoked.");
    } catch {
      setMessage("Unable to change sharing. Retry after signing in.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex items-center flex-wrap gap-2 text-xs">
      {link && (
        <GlassButton
          size="sm"
          onClick={async () => {
            const url = location.origin + "/scenario/" + link;
            try {
              await navigator.clipboard.writeText(url);
              setMessage("Copied!");
            } catch {
              prompt("Copy read-only link", url);
            }
          }}
        >
          Copy link
        </GlassButton>
      )}
      <GlassButton disabled={busy} size="sm" onClick={() => change(!link)}>
        {link ? "Revoke link" : "Share"}
      </GlassButton>
      <span role="status">{message}</span>
    </div>
  );
}
