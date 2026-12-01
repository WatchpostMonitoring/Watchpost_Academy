import { readFileSync } from "node:fs";
import { sign } from "./grade.mjs";

const ANSWERS = JSON.parse(readFileSync(new URL("./answers.json", import.meta.url), "utf8"));
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  const secret = process.env.CERT_SECRET;
  if (!secret) return json({ error: "The site is not set up yet." }, 500);
  const u = new URL(req.url);
  const number = (u.searchParams.get("number") || "").trim().toUpperCase();
  const name = (u.searchParams.get("name") || "").trim();
  const m = number.match(/^WPA-([A-Z]{2})-(\d{6})-([0-9A-F]{4})-([0-9A-F]{8})$/);
  if (!m || !name) return json({ valid: false });
  const entry = Object.entries(ANSWERS).find(([, c]) => c.code === m[1]);
  if (!entry) return json({ valid: false });
  const [id, course] = entry;
  const date = `20${m[2].slice(0, 2)}-${m[2].slice(2, 4)}-${m[2].slice(4, 6)}`;
  const ok = sign(secret, name, id, date, m[3]) === m[4];
  return json(ok ? { valid: true, name, course: course.title, date } : { valid: false });
};
export const config = { path: "/api/verify" };
