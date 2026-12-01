import { createHmac, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";

const ANSWERS = JSON.parse(readFileSync(new URL("./answers.json", import.meta.url), "utf8"));
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export function sign(secret, name, course, date, rand) {
  return createHmac("sha256", secret).update([name.trim().toLowerCase(), course, date, rand].join("|")).digest("hex").slice(0, 8).toUpperCase();
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const secret = process.env.CERT_SECRET;
  if (!secret) return json({ error: "The site is not set up yet (CERT_SECRET is missing)." }, 500);
  let body;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const course = ANSWERS[body.course];
  const name = String(body.name || "").trim().slice(0, 80);
  if (!course) return json({ error: "Unknown course" }, 400);
  if (!name) return json({ error: "Please enter your name" }, 400);
  const given = Array.isArray(body.answers) ? body.answers : [];
  let right = 0;
  const wrong = [];
  course.answers.forEach((a, i) => { if (given[i] === a) right += 1; else wrong.push(i); });
  const total = course.answers.length;
  const pct = Math.round((right / total) * 100);
  const passed = pct >= course.pass_pct;
  if (!passed) return json({ passed: false, score: pct, right, total, pass_pct: course.pass_pct, wrong });
  const d = new Date();
  const date = d.toISOString().slice(0, 10);
  const rand = randomBytes(2).toString("hex").toUpperCase();
  const number = `WPA-${course.code}-${date.replace(/-/g, "").slice(2)}-${rand}-${sign(secret, name, body.course, date, rand)}`;
  return json({ passed: true, score: pct, right, total, pass_pct: course.pass_pct, certificate: { number, name, course: course.title, company: String(body.company || "").slice(0, 80), date } });
};
export const config = { path: "/api/grade" };
