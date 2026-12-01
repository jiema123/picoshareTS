import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import worker, { type Env } from "../src/index";

const SCHEMA_SQL = fs.readFileSync(path.resolve(__dirname, "../schema.sql"), "utf8");
const HUNDRED_MIB = 100 * 1024 * 1024;
const EXPECTED_CHUNK_SIZE_BYTES = 8 * 1024 * 1024;

interface MockR2ObjectRecord {
  key: string;
  size: number;
  bytes?: Uint8Array;
  httpEtag: string;
}

function createMultipartTestEnv(options?: {
  completeReturnsNoSize?: boolean;
  overrideCompletedSize?: number | null;
}) {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(SCHEMA_SQL);

  const kv = new Map<string, string>();
  const r2Objects = new Map<string, MockR2ObjectRecord>();
  const activeMultipart = new Map<
    string,
    { key: string; parts: Map<number, { size: number; etag: string; bytes?: Uint8Array }> }
  >();

  const getCalls: string[] = [];
  const headCalls: string[] = [];
  const abortCalls: string[] = [];
  const deleteCalls: string[] = [];
  let completeReturnsNoSize = options?.completeReturnsNoSize ?? false;
  let overrideCompletedSize = options?.overrideCompletedSize ?? null;
  let nextUploadSeq = 1;

  const plain = (row: unknown) => (row == null ? null : Object.assign({}, row));
  const db = {
    prepare(sql: string) {
      const makeStmt = (args: unknown[]) => ({
        _sql: sql,
        async first() {
          const stmt = sqlite.prepare(sql);
          const row = stmt.get(...(args as never[]));
          return row === undefined ? null : plain(row);
        },
        async all() {
          const stmt = sqlite.prepare(sql);
          const results = stmt.all(...(args as never[])).map(plain);
          return { results, success: true, meta: { changes: 0, last_row_id: 0 } };
        },
        async run() {
          const stmt = sqlite.prepare(sql);
          const info = stmt.run(...(args as never[]));
          return {
            results: [],
            success: true,
            meta: {
              changes: Number(info.changes || 0),
              last_row_id: Number(info.lastInsertRowid || 0),
            },
          };
        },
      });
      return { bind: (...args: unknown[]) => makeStmt(args), ...makeStmt([]) };
    },
    async exec(sql: string) {
      sqlite.exec(sql);
      return { count: 1, duration: 0 };
    },
    async batch(
      stmts: Array<{ _sql: string; all: () => Promise<unknown>; run: () => Promise<unknown> }>,
    ) {
      const out = [];
      for (const st of stmts) {
        if (/^\s*(SELECT|PRAGMA)/i.test(st._sql)) out.push(await st.all());
        else out.push(await st.run());
      }
      return out;
    },
  };

  function makeMultipartHandle(key: string, uploadId: string) {
    return {
      key,
      uploadId,
      async uploadPart(partNumber: number, value: ArrayBuffer | Uint8Array) {
        const session = activeMultipart.get(uploadId);
        if (!session) throw new Error(`Multipart upload not found: ${uploadId}`);
        const u8 = value instanceof Uint8Array ? value : new Uint8Array(value);
        const etag = `etag-${uploadId}-${partNumber}`;
        session.parts.set(partNumber, { size: u8.byteLength, etag });
        return { partNumber, etag };
      },
      async complete(parts: Array<{ partNumber: number; etag: string }>) {
        const session = activeMultipart.get(uploadId);
        if (!session) throw new Error(`Multipart upload not found: ${uploadId}`);
        let totalSize = 0;
        for (const part of parts) {
          const stored = session.parts.get(part.partNumber);
          if (!stored || stored.etag !== part.etag) {
            throw new Error(`Invalid part ${part.partNumber}`);
          }
          totalSize += stored.size;
        }
        const finalSize = overrideCompletedSize ?? totalSize;
        const httpEtag = `"r2-mp-${uploadId}"`;
        r2Objects.set(key, {
          key,
          size: finalSize,
          bytes: new Uint8Array(0),
          httpEtag,
        });
        activeMultipart.delete(uploadId);
        if (completeReturnsNoSize) return undefined;
        return {
          key,
          size: finalSize,
          etag: `r2-mp-${uploadId}`,
          httpEtag,
        };
      },
      async abort() {
        abortCalls.push(uploadId);
        activeMultipart.delete(uploadId);
      },
    };
  }

  const env = {
    ASSETS: { async fetch() { return new Response("Not Found", { status: 404 }); } },
    DB: db,
    BUCKET: {
      async createMultipartUpload(key: string) {
        const uploadId = `mp-${nextUploadSeq++}`;
        activeMultipart.set(uploadId, { key, parts: new Map() });
        return makeMultipartHandle(key, uploadId);
      },
      resumeMultipartUpload(key: string, uploadId: string) {
        return makeMultipartHandle(key, uploadId);
      },
      async head(key: string) {
        headCalls.push(key);
        const obj = r2Objects.get(key);
        if (!obj) return null;
        return {
          key: obj.key,
          size: obj.size,
          etag: obj.httpEtag.replaceAll('"', ""),
          httpEtag: obj.httpEtag,
        };
      },
      async get(key: string) {
        getCalls.push(key);
        const obj = r2Objects.get(key);
        if (!obj) return null;
        return {
          key: obj.key,
          size: obj.size,
          etag: obj.httpEtag.replaceAll('"', ""),
          httpEtag: obj.httpEtag,
          body: new ReadableStream<Uint8Array>({
            start(controller) {
              controller.enqueue(obj.bytes ?? new Uint8Array(0));
              controller.close();
            },
          }),
          writeHttpMetadata() {},
        };
      },
      async put(key: string, value: ArrayBuffer | Uint8Array) {
        const u8 = value instanceof Uint8Array ? value : new Uint8Array(value);
        r2Objects.set(key, {
          key,
          size: u8.byteLength,
          bytes: u8,
          httpEtag: `"r2-put-${key}"`,
        });
      },
      async delete(key: string) {
        deleteCalls.push(key);
        r2Objects.delete(key);
      },
    },
    CLIPBOARD: {
      async get(key: string, type?: string) {
        const value = kv.get(key);
        if (value == null) return null;
        return type === "json" ? JSON.parse(value) : value;
      },
      async put(key: string, value: string) {
        kv.set(key, value);
      },
      async delete(key: string) {
        kv.delete(key);
      },
      async list({ prefix = "" }: { prefix?: string } = {}) {
        return {
          keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })),
        };
      },
    },
    PS_SHARED_SECRET: "shared-secret-for-tests-1234567890",
    ENABLE_SAAS: "true",
    BETTER_AUTH_SECRET: "1234567890123456789012345678901234567890",
    BETTER_AUTH_URL: "https://pico.justnow.uk",
    SAAS_SUPERADMIN_EMAILS: "admin@example.com",
  } as unknown as Env;

  return {
    env,
    sqlite,
    r2Objects,
    getCalls,
    headCalls,
    abortCalls,
    deleteCalls,
    resetCallTracking() {
      getCalls.length = 0;
      headCalls.length = 0;
      abortCalls.length = 0;
      deleteCalls.length = 0;
    },
    setCompleteReturnsNoSize(value: boolean) {
      completeReturnsNoSize = value;
    },
    setOverrideCompletedSize(value: number | null) {
      overrideCompletedSize = value;
    },
  };
}

async function signUpAndGrantPro(
  env: Env,
  sqlite: DatabaseSync,
  email: string,
): Promise<{ cookie: string; userId: string }> {
  const res = await worker.fetch(
    new Request("https://pico.justnow.uk/api/auth/sign-up/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://pico.justnow.uk" },
      body: JSON.stringify({ email, password: "password1234", name: "Tester" }),
    }),
    env,
  );
  expect(res.status).toBe(200);
  const body = (await res.json()) as { user: { id: string } };
  const cookie = (res.headers.get("set-cookie") || "").split(";")[0];
  expect(cookie).toBeTruthy();

  // Trigger SaaS schema initialization and grant Pro so large uploads (>100 MiB) are allowed.
  await worker.fetch(new Request("https://pico.justnow.uk/api/account", { headers: { Cookie: cookie } }), env);
  const now = new Date().toISOString();
  sqlite
    .prepare(
      `INSERT INTO admin_pro_grants(
         user_id, status, granted_by_user_id, granted_by_email, granted_at, expires_at, note, updated_at
       ) VALUES (?, 'active', ?, ?, ?, NULL, 'test pro', ?)`,
    )
    .run(body.user.id, body.user.id, email, now, now);

  return { cookie, userId: body.user.id };
}

async function uploadLargeMultipartFile(
  env: Env,
  cookie: string,
  options: {
    filename: string;
    size: number;
    entryId?: string;
    version?: number;
  },
) {
  const initRes = await worker.fetch(
    new Request("https://pico.justnow.uk/api/entry/multipart/init", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        filename: options.filename,
        contentType: "application/octet-stream",
        size: options.size,
        entryId: options.entryId,
        version: options.version,
      }),
    }),
    env,
  );
  expect(initRes.status).toBe(200);
  const initBody = (await initRes.json()) as { uploadId: string; id: string; chunkSize: number };
  expect(initBody.chunkSize).toBe(EXPECTED_CHUNK_SIZE_BYTES);

  let remaining = options.size;
  let partNumber = 1;
  while (remaining > 0) {
    const partSize = Math.min(initBody.chunkSize, remaining);
    const partRes = await worker.fetch(
      new Request(
        `https://pico.justnow.uk/api/entry/multipart/part/${encodeURIComponent(initBody.uploadId)}/${partNumber}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/octet-stream", Cookie: cookie },
          body: new Uint8Array(partSize),
        },
      ),
      env,
    );
    expect(partRes.status).toBe(200);
    remaining -= partSize;
    partNumber += 1;
  }

  const completeRes = await worker.fetch(
    new Request("https://pico.justnow.uk/api/entry/multipart/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ uploadId: initBody.uploadId }),
    }),
    env,
  );
  return { initBody, completeRes };
}

describe("Large-file multipart completion without Error 1102", () => {
  it("completes multipart upload without BUCKET.get or md5HexFromStream, persists md5=null, and sets httpEtag on download", async () => {
    const ctx = createMultipartTestEnv();
    const { cookie, userId } = await signUpAndGrantPro(ctx.env, ctx.sqlite, "mp1@example.com");

    const fileSize = HUNDRED_MIB + 512 * 1024;
    ctx.resetCallTracking();
    const { initBody, completeRes } = await uploadLargeMultipartFile(ctx.env, cookie, {
      filename: "archive-100mb.bin",
      size: fileSize,
    });

    expect(completeRes.status).toBe(200);
    const completedJson = (await completeRes.json()) as {
      id: string;
      filename: string;
      version: number;
      md5: string | null;
    };
    expect(completedJson).toEqual({
      id: initBody.id,
      filename: "archive-100mb.bin",
      version: 1,
      md5: null,
    });

    // Critical: /complete must never read the object body back into Worker memory.
    expect(ctx.getCalls).toEqual([]);

    const entryRow = ctx.sqlite
      .prepare("SELECT id, size, md5, version FROM entries WHERE id = ?")
      .get(initBody.id) as { id: string; size: number; md5: string | null; version: number };
    expect(entryRow.size).toBe(fileSize);
    expect(entryRow.md5).toBeNull();
    expect(entryRow.version).toBe(1);

    const versionRow = ctx.sqlite
      .prepare("SELECT version, size, md5 FROM file_versions WHERE entry_id = ? AND version = 1")
      .get(initBody.id) as { version: number; size: number; md5: string | null };
    expect(versionRow.size).toBe(fileSize);
    expect(versionRow.md5).toBeNull();

    const reservation = ctx.sqlite
      .prepare("SELECT reservation_id FROM saas_storage_reservations WHERE user_id = ?")
      .get(userId);
    expect(reservation).toBeUndefined();

    // Public download works with null md5 and falls back to R2 httpEtag.
    const downloadRes = await worker.fetch(new Request(`https://pico.justnow.uk/-${initBody.id}`), ctx.env);
    expect(downloadRes.status).toBe(200);
    expect(downloadRes.headers.get("ETag")).toBe(`"r2-mp-${initBody.uploadId}"`);
  });

  it("falls back to BUCKET.head when multipart.complete omits size and rejects mismatched sizes cleanly", async () => {
    const ctx = createMultipartTestEnv({ completeReturnsNoSize: true });
    const { cookie, userId } = await signUpAndGrantPro(ctx.env, ctx.sqlite, "mp-head@example.com");

    // 1. Complete returns undefined -> falls back to BUCKET.head without BUCKET.get
    ctx.resetCallTracking();
    const okRun = await uploadLargeMultipartFile(ctx.env, cookie, {
      filename: "head-fallback.bin",
      size: HUNDRED_MIB,
    });
    expect(okRun.completeRes.status).toBe(200);
    expect(ctx.headCalls).toEqual([okRun.initBody.id]);
    expect(ctx.getCalls).toEqual([]);

    // 2. Size mismatch -> returns 400, deletes completed R2 object, and releases reservation
    ctx.setCompleteReturnsNoSize(false);
    ctx.setOverrideCompletedSize(HUNDRED_MIB - 1);
    ctx.resetCallTracking();
    const mismatchRun = await uploadLargeMultipartFile(ctx.env, cookie, {
      filename: "mismatch.bin",
      size: HUNDRED_MIB,
    });
    expect(mismatchRun.completeRes.status).toBe(400);
    const mismatchJson = (await mismatchRun.completeRes.json()) as { error: string };
    expect(mismatchJson.error).toContain("uploaded byte count does not match");
    expect(ctx.getCalls).toEqual([]);
    expect(ctx.deleteCalls).toContain(mismatchRun.initBody.id);
    expect(ctx.r2Objects.has(mismatchRun.initBody.id)).toBe(false);
    expect(
      ctx.sqlite.prepare("SELECT reservation_id FROM saas_storage_reservations WHERE user_id = ?").get(userId),
    ).toBeUndefined();
  });

  it("skips BUCKET.get and md5HexFromStream in listFileVersions and snapshotCurrentFileVersion for large files", async () => {
    const ctx = createMultipartTestEnv();
    const { cookie } = await signUpAndGrantPro(ctx.env, ctx.sqlite, "mp-ver@example.com");

    const v1 = await uploadLargeMultipartFile(ctx.env, cookie, {
      filename: "big-release.zip",
      size: HUNDRED_MIB,
    });
    expect(v1.completeRes.status).toBe(200);

    // Force listFileVersions backfill path by clearing file_versions.
    ctx.sqlite.prepare("DELETE FROM file_versions WHERE entry_id = ?").run(v1.initBody.id);
    ctx.resetCallTracking();
    const listRes = await worker.fetch(
      new Request(`https://pico.justnow.uk/api/entry/${v1.initBody.id}/versions`, {
        headers: { Cookie: cookie },
      }),
      ctx.env,
    );
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as { versions: Array<{ version: number; md5: string | null }> };
    expect(listJson.versions).toHaveLength(1);
    expect(listJson.versions[0].md5).toBeNull();
    expect(ctx.getCalls).toEqual([]);

    // Force snapshotCurrentFileVersion path during multipart replacement by deleting file_versions again.
    ctx.sqlite.prepare("DELETE FROM file_versions WHERE entry_id = ?").run(v1.initBody.id);
    ctx.resetCallTracking();
    const v2 = await uploadLargeMultipartFile(ctx.env, cookie, {
      filename: "big-release.zip",
      size: HUNDRED_MIB + 1024,
      entryId: v1.initBody.id,
      version: 1,
    });
    expect(v2.completeRes.status).toBe(200);
    const v2Json = (await v2.completeRes.json()) as { version: number; md5: string | null };
    expect(v2Json.version).toBe(2);
    expect(v2Json.md5).toBeNull();

    // snapshotCurrentFileVersion checked existence via head(), never get().
    expect(ctx.headCalls).toContain(v1.initBody.id);
    expect(ctx.getCalls).toEqual([]);

    const versions = ctx.sqlite
      .prepare("SELECT version, md5, size FROM file_versions WHERE entry_id = ? ORDER BY version ASC")
      .all(v1.initBody.id) as Array<{ version: number; md5: string | null; size: number }>;
    expect(versions).toEqual([
      { version: 1, md5: null, size: HUNDRED_MIB },
      { version: 2, md5: null, size: HUNDRED_MIB + 1024 },
    ]);
  });
});

describe("Stale multipart completion & active_parts recovery window", () => {
  it("blocks abort while locks are fresh and recovers stale complete_token and active_parts after 10 minutes", async () => {
    const ctx = createMultipartTestEnv();
    const { cookie, userId } = await signUpAndGrantPro(ctx.env, ctx.sqlite, "mp-stale@example.com");

    async function initUpload(name: string): Promise<string> {
      const res = await worker.fetch(
        new Request("https://pico.justnow.uk/api/entry/multipart/init", {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ filename: name, contentType: "application/octet-stream", size: HUNDRED_MIB }),
        }),
        ctx.env,
      );
      expect(res.status).toBe(200);
      return ((await res.json()) as { uploadId: string }).uploadId;
    }

    // 1. Fresh complete_token -> abort rejected with 409; stale (>10m) -> recovered with 200
    const uploadA = await initUpload("stale-complete.bin");
    ctx.sqlite
      .prepare("UPDATE multipart_uploads SET complete_token = 'tok-1', complete_started_at = CURRENT_TIMESTAMP WHERE upload_id = ?")
      .run(uploadA);

    const freshAbort = await worker.fetch(
      new Request("https://pico.justnow.uk/api/entry/multipart/abort", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ uploadId: uploadA }),
      }),
      ctx.env,
    );
    expect(freshAbort.status).toBe(409);

    ctx.sqlite
      .prepare("UPDATE multipart_uploads SET complete_started_at = datetime('now', '-11 minutes') WHERE upload_id = ?")
      .run(uploadA);

    const staleCompleteAbort = await worker.fetch(
      new Request("https://pico.justnow.uk/api/entry/multipart/abort", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ uploadId: uploadA }),
      }),
      ctx.env,
    );
    expect(staleCompleteAbort.status).toBe(200);
    expect(
      ctx.sqlite.prepare("SELECT upload_id FROM multipart_uploads WHERE upload_id = ?").get(uploadA),
    ).toBeUndefined();
    expect(
      ctx.sqlite.prepare("SELECT reservation_id FROM saas_storage_reservations WHERE reservation_id = ?").get(uploadA),
    ).toBeUndefined();

    // 2. Fresh active_parts -> abort rejected with 409; stale (>10m) -> recovered with 200
    const uploadB = await initUpload("stale-parts.bin");
    ctx.sqlite
      .prepare("UPDATE multipart_uploads SET active_parts = 2, active_parts_updated_at = CURRENT_TIMESTAMP WHERE upload_id = ?")
      .run(uploadB);

    const activePartAbort = await worker.fetch(
      new Request("https://pico.justnow.uk/api/entry/multipart/abort", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ uploadId: uploadB }),
      }),
      ctx.env,
    );
    expect(activePartAbort.status).toBe(409);

    ctx.sqlite
      .prepare("UPDATE multipart_uploads SET active_parts_updated_at = datetime('now', '-11 minutes') WHERE upload_id = ?")
      .run(uploadB);

    const stalePartAbort = await worker.fetch(
      new Request("https://pico.justnow.uk/api/entry/multipart/abort", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ uploadId: uploadB }),
      }),
      ctx.env,
    );
    expect(stalePartAbort.status).toBe(200);
    expect(
      ctx.sqlite.prepare("SELECT upload_id FROM multipart_uploads WHERE upload_id = ?").get(uploadB),
    ).toBeUndefined();
    expect(
      ctx.sqlite.prepare("SELECT reservation_id FROM saas_storage_reservations WHERE user_id = ?").get(userId),
    ).toBeUndefined();
  });
});

describe("Frontend /app multipart concurrency, retries, error surfacing, and update threshold", () => {
  function extractAppScript(html: string): string {
    const match = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(match).toBeTruthy();
    const code = match![1];
    expect(() => new Function(code)).not.toThrow();
    return code;
  }

  function extractFunctionSlice(script: string, startMarker: string, endMarker: string): string {
    const start = script.indexOf(startMarker);
    const end = script.indexOf(endMarker, start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    return script.slice(start, end);
  }

  it("extracts JSON error messages, enforces concurrency 3, retries transient 5xx/network errors, skips retry on 4xx, and routes large updateFileContent via multipart", async () => {
    const ctx = createMultipartTestEnv();
    const { cookie } = await signUpAndGrantPro(ctx.env, ctx.sqlite, "mp-ui@example.com");
    const appRes = await worker.fetch(new Request("https://pico.justnow.uk/app", { headers: { Cookie: cookie } }), ctx.env);
    expect(appRes.status).toBe(200);
    const appHtml = await appRes.text();
    const script = extractAppScript(appHtml);

    // Ensure submit handler no longer swallows single/batch fileError.message
    expect(script).toContain("var firstFailureMessage = '';");
    expect(script).toContain("if (filesToUpload.length === 1)");
    expect(script).toContain("setFlash(firstFailureMessage ||");

    const helperCode = extractFunctionSlice(
      script,
      "function extractErrorMessage(txt, status)",
      "async function downloadFileVersion(",
    );

    type MockFetch = (url: string, init?: RequestInit) => Promise<Response>;
    function instantiateHelpers(fetchImpl: MockFetch) {
      const busyMessages: string[] = [];
      let logoutCount = 0;
      const factory = new Function(
        "fetch",
        "authHeaders",
        "logout",
        "setBusy",
        "t",
        "multipartUploadThresholdBytes",
        "delayMsOverride",
        `${helperCode}
         if (delayMsOverride) delayMs = delayMsOverride;
         return { extractErrorMessage, api, multipartUploadFile, updateFileContent };`,
      );
      return {
        busyMessages,
        getLogoutCount: () => logoutCount,
        fns: factory(
          fetchImpl,
          (extra?: Record<string, string>) => Object.assign({}, extra || {}),
          () => { logoutCount += 1; },
          (_busy: boolean, msg?: string) => { if (msg) busyMessages.push(msg); },
          (key: string) => key,
          HUNDRED_MIB,
          async () => undefined,
        ) as {
          extractErrorMessage: (txt: string, status: number) => string;
          api: (path: string, options?: RequestInit) => Promise<unknown>;
          multipartUploadFile: (
            file: { name: string; type: string; size: number; slice: (s: number, e: number) => Uint8Array },
            note: string,
            exp: string | null,
            updateEntryId?: string,
            updateVersion?: number,
          ) => Promise<{ id: string; version: number }>;
          updateFileContent: (
            id: string,
            file: { name: string; type: string; size: number; slice: (s: number, e: number) => Uint8Array },
            version: number,
          ) => Promise<unknown>;
        },
      };
    }

    // 1. Concurrency == 3 and transient 503 + network failure retries succeed
    let inFlightParts = 0;
    let maxInFlightParts = 0;
    const partAttempts = new Map<number, number>();
    let completeCalls = 0;
    const harness1 = instantiateHelpers(async (url) => {
      if (url === "/api/entry/multipart/init") {
        return new Response(JSON.stringify({ uploadId: "u-1", id: "e-1", chunkSize: 1024 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.startsWith("/api/entry/multipart/part/")) {
        const partNumber = Number(url.split("/").pop());
        const attempt = (partAttempts.get(partNumber) || 0) + 1;
        partAttempts.set(partNumber, attempt);

        inFlightParts += 1;
        maxInFlightParts = Math.max(maxInFlightParts, inFlightParts);
        await new Promise((r) => setTimeout(r, 15));
        inFlightParts -= 1;

        if (partNumber === 2 && attempt === 1) {
          return new Response(JSON.stringify({ error: "temporary R2 outage" }), { status: 503 });
        }
        if (partNumber === 4 && attempt === 1) {
          throw new TypeError("network reset");
        }
        return new Response(JSON.stringify({ ok: true, partNumber }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === "/api/entry/multipart/complete") {
        completeCalls += 1;
        return new Response(JSON.stringify({ id: "e-1", filename: "big.bin", version: 1, md5: null }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });

    const fakeLargeFile = {
      name: "big.bin",
      type: "application/octet-stream",
      size: 7 * 1024, // 7 parts of 1024 bytes
      slice: (s: number, e: number) => new Uint8Array(e - s),
    };
    const result1 = await harness1.fns.multipartUploadFile(fakeLargeFile, "", "30");
    expect(result1).toEqual({ id: "e-1", filename: "big.bin", version: 1, md5: null });
    expect(maxInFlightParts).toBe(3);
    expect(partAttempts.get(2)).toBe(2);
    expect(partAttempts.get(4)).toBe(2);
    expect(completeCalls).toBe(1);
    expect(harness1.busyMessages).toContain("uploading_wait 7/7");

    // 2. 4xx error (413/409) is NOT retried and immediately triggers /abort with clean parsed error
    const abortedPayloads: string[] = [];
    let part409Attempts = 0;
    const harness2 = instantiateHelpers(async (url, init) => {
      if (url === "/api/entry/multipart/init") {
        return new Response(JSON.stringify({ uploadId: "u-2", id: "e-2", chunkSize: 1024 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.startsWith("/api/entry/multipart/part/")) {
        part409Attempts += 1;
        return new Response(JSON.stringify({ error: "storage quota exceeded" }), { status: 413 });
      }
      if (url === "/api/entry/multipart/abort") {
        abortedPayloads.push(String(init?.body || ""));
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });

    await expect(
      harness2.fns.multipartUploadFile(
        { name: "quota.bin", type: "application/octet-stream", size: 1024, slice: () => new Uint8Array(1024) },
        "",
        "30",
      ),
    ).rejects.toThrow("storage quota exceeded");
    expect(part409Attempts).toBe(1);
    expect(abortedPayloads).toEqual([JSON.stringify({ uploadId: "u-2" })]);

    // 3. updateFileContent uses multipartUploadFile when file.size >= multipartUploadThresholdBytes
    const calledPaths: string[] = [];
    const harness3 = instantiateHelpers(async (url, init) => {
      calledPaths.push(`${init?.method || "GET"} ${url}`);
      if (url === "/api/entry/multipart/init") {
        const body = JSON.parse(String(init?.body || "{}"));
        expect(body.entryId).toBe("entry-99");
        expect(body.version).toBe(3);
        return new Response(JSON.stringify({ uploadId: "u-upd", id: "entry-99", chunkSize: HUNDRED_MIB }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === "/api/entry/multipart/part/u-upd/1") {
        return new Response(JSON.stringify({ ok: true, partNumber: 1 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === "/api/entry/multipart/complete") {
        return new Response(JSON.stringify({ id: "entry-99", version: 4, md5: null }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });

    await harness3.fns.updateFileContent(
      "entry-99",
      {
        name: "huge.iso",
        type: "application/octet-stream",
        size: HUNDRED_MIB,
        slice: () => new Uint8Array(0),
      },
      3,
    );
    expect(calledPaths).toEqual([
      "POST /api/entry/multipart/init",
      "PUT /api/entry/multipart/part/u-upd/1",
      "POST /api/entry/multipart/complete",
    ]);
  });
});
