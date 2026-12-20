"use client";

import { useSearchParams } from "next/navigation";
import Vulnerabilities from "./workspace";

export default function VulnerabilityQueryView() {
  const query = useSearchParams();
  const severity = query.get("severity") ?? undefined;
  const state = query.get("state") ?? undefined;
  const view = query.get("view") ?? undefined;
  const type = query.get("type") ?? undefined;
  const ticket = query.get("ticket") ?? undefined;

  return (
    <Vulnerabilities
      key={JSON.stringify([severity, ticket, state, view, type])}
      initialSeverity={severity}
      initialState={state}
      initialTicket={ticket}
      initialView={view}
      initialType={type}
    />
  );
}
