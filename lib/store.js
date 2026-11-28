import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { defaultBooks } from "@/data/defaultBooks";
import { upcomingBooks } from "@/data/upcomingBooks";

/*
 * Shared library storage.
 *
 * - Production (Vercel): Upstash Redis over its REST API. Set either
 *   KV_REST_API_URL + KV_REST_API_TOKEN (Vercel marketplace names) or
 *   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN.
 * - Local development without Redis: a JSON file at data/library.json.
 *
 * If nothing has been saved yet, the defaults from data/*.js are served.
 */

const REDIS_KEY = "my_reading_list:library";
const LOCAL_FILE = path.join(process.cwd(), "data", "library.json");

function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

async function redisCommand(command) {
  const { url, token } = redisConfig();
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis request failed with status ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(`Redis error: ${data.error}`);
  return data.result;
}

function defaults() {
  return { books: defaultBooks, upcoming: upcomingBooks };
}

export function storageMode() {
  if (redisConfig()) return "redis";
  return process.env.VERCEL ? "none" : "file";
}

export async function getLibrary() {
  const mode = storageMode();
  let raw = null;
  if (mode === "redis") {
    raw = await redisCommand(["GET", REDIS_KEY]);
  } else if (mode === "file") {
    try {
      raw = await fs.readFile(LOCAL_FILE, "utf8");
    } catch (err) {
      if (err.code !== "ENOENT") throw err;
    }
  }
  if (!raw) return defaults();
  const parsed = JSON.parse(raw);
  return {
    books: Array.isArray(parsed.books) ? parsed.books : defaultBooks,
    upcoming: Array.isArray(parsed.upcoming) ? parsed.upcoming : upcomingBooks,
  };
}

export async function saveLibrary(library) {
  const mode = storageMode();
  const json = JSON.stringify(library);
  if (mode === "redis") {
    await redisCommand(["SET", REDIS_KEY, json]);
  } else if (mode === "file") {
    await fs.writeFile(LOCAL_FILE, JSON.stringify(library, null, 2), "utf8");
  } else {
    throw new Error(
      "No storage configured. Connect an Upstash Redis database to this Vercel project so edits can be saved."
    );
  }
}

export async function resetLibrary() {
  const lib = defaults();
  await saveLibrary(lib);
  return lib;
}
