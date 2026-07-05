import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";

export type PilotTable = "feedback" | "usage_events";

const headers: Record<PilotTable, string[]> = {
  feedback: ["timestamp", "draft_id", "session_id", "rating", "accuracy", "ease_of_use", "comments"],
  usage_events: ["timestamp", "event", "session_id", "draft_id", "case_type"],
};

function csvCell(value: unknown): string {
  const stringValue = String(value ?? "").replace(/\r?\n/g, " ");
  return `"${stringValue.replace(/"/g, '""')}"`;
}

async function saveToSupabase(table: PilotTable, row: Record<string, unknown>): Promise<boolean> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return false;
  const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
  if (!response.ok) throw new Error(`Pilot database rejected ${table} row (${response.status}).`);
  return true;
}

export async function savePilotRow(table: PilotTable, row: Record<string, unknown>): Promise<void> {
  if (await saveToSupabase(table, row)) return;
  const directory = path.join(process.cwd(), ".data");
  const file = path.join(directory, `${table}.csv`);
  await mkdir(directory, { recursive: true });
  let needsHeader = false;
  try { await readFile(file); } catch { needsHeader = true; }
  const columns = headers[table];
  const content = `${needsHeader ? `${columns.join(",")}\n` : ""}${columns.map((column) => csvCell(row[column])).join(",")}\n`;
  await appendFile(file, content, "utf8");
}

export async function exportPilotCsv(table: PilotTable): Promise<string> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${table}?select=*&order=timestamp.desc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Could not export pilot data.");
    const rows = await response.json() as Record<string, unknown>[];
    const columns = headers[table];
    return `${columns.join(",")}\n${rows.map((row) => columns.map((column) => csvCell(row[column])).join(",")).join("\n")}`;
  }
  try {
    return await readFile(path.join(process.cwd(), ".data", `${table}.csv`), "utf8");
  } catch {
    return `${headers[table].join(",")}\n`;
  }
}
