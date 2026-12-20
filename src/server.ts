import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import type { MessState } from "./lib/mess-store";
import type { HostelComplaint } from "./lib/complaint-store";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;
let backendState: MessState | null = null;
let backendComplaints: HostelComplaint[] = [];

const STAFF_KEYS = new Set(["demo", "psgitech"]);

function isStaffRequest(request: Request) {
  const key = request.headers.get("x-staff-key")?.trim().toLowerCase() ?? "";
  return STAFF_KEYS.has(key);
}

async function handleMessStateApi(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/mess-state") return null;

  if (request.method === "GET") {
    return Response.json({ state: backendState });
  }

  if (request.method === "PUT") {
    try {
      const payload = (await request.json()) as { state?: MessState };
      if (!payload.state?.meals?.lunch || typeof payload.state.queueSize !== "number") {
        return Response.json({ error: "Invalid mess state" }, { status: 400 });
      }
      backendState = payload.state;
      return Response.json({ ok: true, updatedAt: backendState.updatedAt });
    } catch {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }
  }

  return new Response(null, {
    status: 405,
    headers: { Allow: "GET, PUT" },
  });
}

async function handleComplaintApi(request: Request): Promise<Response | null> {
  const url = new URL(request.url);

  if (url.pathname === "/api/complaints") {
    if (request.method === "GET") {
      if (!isStaffRequest(request)) {
        return Response.json({ error: "Staff authorization required." }, { status: 403 });
      }
      return Response.json({ complaints: backendComplaints });
    }

    if (request.method === "POST") {
      try {
        const payload = (await request.json()) as { complaint?: HostelComplaint };
        const complaint = payload.complaint;
        if (
          !complaint?.id ||
          !complaint.block?.trim() ||
          !complaint.floor?.trim() ||
          !complaint.location?.trim() ||
          !complaint.category?.trim() ||
          complaint.description?.trim().length < 10
        ) {
          return Response.json(
            { error: "Please complete all required complaint fields." },
            { status: 400 },
          );
        }
        if (complaint.description.length > 2000) {
          return Response.json(
            { error: "Description must be 2000 characters or fewer." },
            { status: 400 },
          );
        }
        const normalized: HostelComplaint = {
          ...complaint,
          id: complaint.id.toUpperCase(),
          block: complaint.block.trim(),
          floor: complaint.floor.trim(),
          location: complaint.location.trim(),
          category: complaint.category.trim(),
          description: complaint.description.trim(),
          status: "pending",
          createdAt: Number.isFinite(complaint.createdAt) ? complaint.createdAt : Date.now(),
        };
        const existing = backendComplaints.find((item) => item.id === normalized.id);
        if (!existing) backendComplaints = [normalized, ...backendComplaints];
        return Response.json(
          { complaint: existing ?? normalized },
          { status: existing ? 200 : 201 },
        );
      } catch {
        return Response.json({ error: "Invalid complaint data." }, { status: 400 });
      }
    }

    return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
  }

  const match = url.pathname.match(/^\/api\/complaints\/([^/]+)$/);
  if (!match) return null;
  const id = decodeURIComponent(match[1]).toUpperCase();

  if (request.method === "GET") {
    const complaint = backendComplaints.find((item) => item.id === id);
    if (!complaint) return Response.json({ error: "Complaint not found." }, { status: 404 });
    return Response.json({ complaint });
  }

  if (request.method === "PATCH") {
    if (!isStaffRequest(request)) {
      return Response.json({ error: "Staff authorization required." }, { status: 403 });
    }
    try {
      const update = (await request.json()) as Partial<HostelComplaint>;
      if (!["pending", "in_progress", "resolved"].includes(update.status ?? "")) {
        return Response.json({ error: "Invalid complaint status." }, { status: 400 });
      }
      const index = backendComplaints.findIndex((item) => item.id === id);
      if (index < 0) return Response.json({ error: "Complaint not found." }, { status: 404 });

      const current = backendComplaints[index];
      const resolved = update.status === "resolved";
      const updated: HostelComplaint = {
        ...current,
        status: update.status,
        resolutionDescription: update.resolutionDescription?.trim() || undefined,
        completionPhoto: update.completionPhoto || undefined,
        resolvedAt: resolved ? Date.now() : undefined,
      };
      backendComplaints = backendComplaints.map((item, itemIndex) =>
        itemIndex === index ? updated : item,
      );
      return Response.json({ complaint: updated });
    } catch {
      return Response.json({ error: "Invalid update data." }, { status: 400 });
    }
  }

  return new Response(null, { status: 405, headers: { Allow: "GET, PATCH" } });
}

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const apiResponse = await handleMessStateApi(request);
      if (apiResponse) return apiResponse;
      const complaintResponse = await handleComplaintApi(request);
      if (complaintResponse) return complaintResponse;
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
