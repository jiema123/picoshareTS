import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import worker, { type Env } from "../src/index";
import { accountPage } from "../src/pages/account";
import { adminUserFilesPage } from "../src/pages/admin-user-files";
import { adminUsersPage } from "../src/pages/admin-users";
import { apiDocsPage } from "../src/pages/api-docs";
import { landingPage } from "../src/pages/landing";
import { privacyPolicyPage } from "../src/pages/privacy";

const SCHEMA_SQL = fs.readFileSync(path.resolve(__dirname, "../schema.sql"), "utf8");

function extractScriptBlocks(html: string): string[] {
  const matches: string[] = [];
  const regex = /<script>([\s\S]*?)<\/script>/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    matches.push(match[1]);
  }
  return matches;
}

function assertValidHtmlScripts(html: string, label: string): void {
  const scripts = extractScriptBlocks(html);
  expect(scripts.length, `${label} should contain at least one <script>`).toBeGreaterThan(0);
  for (const [index, code] of scripts.entries()) {
    expect(() => new Function(code), `${label} script #${index} must parse cleanly`).not.toThrow();
  }
}

function createTestEnv(options?: {
  saasEnabled?: boolean;
  superadminEmail?: string;
  kvPutError?: Error | null;
}) {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(SCHEMA_SQL);
  const kv = new Map<string, string>();
  const r2 = new Map<string, Uint8Array>();
  let kvPutError = options?.kvPutError ?? null;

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
            meta: { changes: Number(info.changes || 0), last_row_id: Number(info.lastInsertRowid || 0) },
          };
        },
      });
      return { bind: (...args: unknown[]) => makeStmt(args), ...makeStmt([]) };
    },
    async exec(sql: string) {
      sqlite.exec(sql);
      return { count: 1, duration: 0 };
    },
    async batch(stmts: Array<{ _sql: string; all: () => Promise<unknown>; run: () => Promise<unknown> }>) {
      const out = [];
      for (const st of stmts) {
        if (/^\s*(SELECT|PRAGMA)/i.test(st._sql)) out.push(await st.all());
        else out.push(await st.run());
      }
      return out;
    },
  };

  const env = {
    ASSETS: { async fetch() { return new Response("Not Found", { status: 404 }); } },
    DB: db,
    BUCKET: {
      async get(key: string) {
        const bytes = r2.get(key);
        if (!bytes) return null;
        return {
          body: bytes,
          writeHttpMetadata() {},
        };
      },
      async put(key: string, value: ArrayBuffer | Uint8Array) {
        r2.set(key, value instanceof Uint8Array ? value : new Uint8Array(value));
      },
      async delete(key: string) {
        r2.delete(key);
      },
    },
    CLIPBOARD: {
      async get(key: string, type?: string) {
        const value = kv.get(key);
        if (value == null) return null;
        return type === "json" ? JSON.parse(value) : value;
      },
      async put(key: string, value: string) {
        if (kvPutError) throw kvPutError;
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
    ENABLE_SAAS: options?.saasEnabled === false ? "false" : "true",
    BETTER_AUTH_SECRET: "1234567890123456789012345678901234567890",
    BETTER_AUTH_URL: "https://pico.justnow.uk",
    SAAS_SUPERADMIN_EMAILS: options?.superadminEmail ?? "admin@example.com",
  } as unknown as Env;

  return {
    env,
    sqlite,
    kv,
    r2,
    setKvPutError(err: Error | null) {
      kvPutError = err;
    },
  };
}

async function signUpAndGetCookie(env: Env, email: string, name: string): Promise<{ cookie: string; userId: string }> {
  const res = await worker.fetch(
    new Request("https://pico.justnow.uk/api/auth/sign-up/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://pico.justnow.uk" },
      body: JSON.stringify({ email, password: "password1234", name }),
    }),
    env,
  );
  expect(res.status).toBe(200);
  const body = (await res.json()) as { user: { id: string } };
  const setCookie = res.headers.get("set-cookie") || "";
  const cookie = setCookie.split(";")[0];
  expect(cookie).toBeTruthy();
  return { cookie, userId: body.user.id };
}

describe("Rendered HTML & inline script syntax + shared i18n topbar", () => {
  it("renders valid JS syntax and unified i18n topbar on account, adminUsers, and adminUserFiles pages", () => {
    const accountHtml = accountPage(true);
    const adminUsersHtml = adminUsersPage();
    const adminUserFilesHtml = adminUserFilesPage();

    assertValidHtmlScripts(accountHtml, "accountPage");
    assertValidHtmlScripts(adminUsersHtml, "adminUsersPage");
    assertValidHtmlScripts(adminUserFilesHtml, "adminUserFilesPage");

    for (const [name, html] of [
      ["accountPage", accountHtml],
      ["adminUsersPage", adminUsersHtml],
      ["adminUserFilesPage", adminUserFilesHtml],
    ] as const) {
      expect(html, `${name} should use shared topbar`).toContain('class="ps-topbar"');
      expect(html, `${name} should translate topbar links`).toContain('data-nav-i18n="upload"');
      expect(html, `${name} should link Files directly to ?view=files`).toContain('href="/app?view=files"');
      expect(html, `${name} should link Guest Links directly to ?view=guestLinks`).toContain('href="/app?view=guestLinks"');
      expect(html, `${name} should include Chinese nav translations`).toContain("用户管理");
      expect(html, `${name} should include admin users nav target`).toContain('href="/admin/users"');
    }

    // Account page links to standalone /admin/users instead of embedding the full user list
    expect(accountHtml).toContain('id="admin-console-panel"');
    expect(accountHtml).not.toContain('id="admin-users-list"');
    expect(accountHtml).not.toContain('id="admin-grant-panel"');

    // admin-user-files breadcrumb returns to /admin/users and supports both ?user= and ?userId=
    expect(adminUserFilesHtml).toContain('href="/admin/users"');
    expect(adminUserFilesHtml).toContain('params.get("user") || params.get("userId")');
  });

  it("renders valid JS on /app, /clips, and /c/<publicId> with cloud note save resilience", async () => {
    const { env } = createTestEnv();
    const { cookie } = await signUpAndGetCookie(env, "member@example.com", "Member");

    const appRes = await worker.fetch(new Request("https://pico.justnow.uk/app?view=files", { headers: { Cookie: cookie } }), env);
    expect(appRes.status).toBe(200);
    const appHtml = await appRes.text();
    assertValidHtmlScripts(appHtml, "/app");
    expect(appHtml).toContain("ALLOWED_INITIAL_VIEWS");
    expect(appHtml).toContain("menu_account");
    expect(appHtml).toContain('id="nav-admin-users"');

    const clipsRes = await worker.fetch(new Request("https://pico.justnow.uk/clips", { headers: { Cookie: cookie } }), env);
    expect(clipsRes.status).toBe(200);
    const clipsHtml = await clipsRes.text();
    assertValidHtmlScripts(clipsHtml, "/clips");
    expect(clipsHtml).toContain('class="ps-topbar"');
    expect(clipsHtml).toContain('data-nav-i18n="clips"');

    const putRes = await worker.fetch(
      new Request("https://pico.justnow.uk/clipboard-api/item/my-note", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ content: "hello" }),
      }),
      env,
    );
    expect(putRes.status).toBe(200);
    const saved = (await putRes.json()) as { publicId: string };

    const detailRes = await worker.fetch(new Request(`https://pico.justnow.uk/c/${saved.publicId}`), env);
    expect(detailRes.status).toBe(200);
    const detailHtml = await detailRes.text();
    assertValidHtmlScripts(detailHtml, "/c/<publicId>");
    expect(detailHtml).toContain(".hidden { display: none !important; }");
    expect(detailHtml).toContain("finally {");
    expect(detailHtml).toContain("MIN_WRITE_INTERVAL_MS");
    expect(detailHtml).toContain("canManagePassword");
    expect(detailHtml).toContain("clipboard text exceeds this plan's limit");
    expect(detailHtml).toContain("session_expired");
  });
});

describe("Cloud notes save backend edge cases & resilience", () => {
  it("allows saving a note whose slug is 'password' and updating its password via /password/password", async () => {
    const { env } = createTestEnv();
    const { cookie } = await signUpAndGetCookie(env, "noteuser@example.com", "Note User");

    const saveRes = await worker.fetch(
      new Request("https://pico.justnow.uk/clipboard-api/item/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ content: "note named password" }),
      }),
      env,
    );
    expect(saveRes.status).toBe(200);
    const saveJson = (await saveRes.json()) as { ok: boolean; slug: string; publicId: string };
    expect(saveJson.ok).toBe(true);
    expect(saveJson.slug).toBe("password");

    const pwRes = await worker.fetch(
      new Request("https://pico.justnow.uk/clipboard-api/item/password/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ newPassword: "secret" }),
      }),
      env,
    );
    expect(pwRes.status).toBe(200);
    const pwJson = (await pwRes.json()) as { ok: boolean; hasPassword: boolean };
    expect(pwJson.ok).toBe(true);
    expect(pwJson.hasPassword).toBe(true);
  });

  it("enforces owner maxClipboardBytes and separates canManagePassword on public routes", async () => {
    const { env } = createTestEnv();
    const { cookie } = await signUpAndGetCookie(env, "freeowner@example.com", "Free Owner");

    const createRes = await worker.fetch(
      new Request("https://pico.justnow.uk/clipboard-api/item/shared-note", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ content: "initial" }),
      }),
      env,
    );
    expect(createRes.status).toBe(200);
    const { publicId } = (await createRes.json()) as { publicId: string };

    // Anonymous visitor GET sees canEdit=true, canManagePassword=false, and owner's 32KiB maxContentBytes
    const visitorGet = await worker.fetch(new Request(`https://pico.justnow.uk/clipboard-api/public/${publicId}`), env);
    expect(visitorGet.status).toBe(200);
    const visitorData = (await visitorGet.json()) as { canEdit: boolean; canManagePassword: boolean; maxContentBytes: number };
    expect(visitorData.canEdit).toBe(true);
    expect(visitorData.canManagePassword).toBe(false);
    expect(visitorData.maxContentBytes).toBe(32 * 1024);

    // Anonymous visitor PUT > 32KiB is rejected with 413
    const oversizePut = await worker.fetch(
      new Request(`https://pico.justnow.uk/clipboard-api/public/${publicId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "x".repeat(33 * 1024) }),
      }),
      env,
    );
    expect(oversizePut.status).toBe(413);

    // CORS preflight allows X-Clip-Password header
    const optionsRes = await worker.fetch(
      new Request(`https://pico.justnow.uk/clipboard-api/public/${publicId}`, { method: "OPTIONS" }),
      env,
    );
    expect(optionsRes.headers.get("Access-Control-Allow-Headers")).toContain("X-Clip-Password");
  });

  it("handles KV 429 rate-limit and write failures cleanly with 429/503 JSON instead of throwing", async () => {
    const { env, setKvPutError } = createTestEnv();
    const { cookie } = await signUpAndGetCookie(env, "kvtest@example.com", "KV Test");

    setKvPutError(new Error("KV PUT failed: 429 Too Many Requests"));
    const rateRes = await worker.fetch(
      new Request("https://pico.justnow.uk/clipboard-api/item/rate-note", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ content: "fast" }),
      }),
      env,
    );
    expect(rateRes.status).toBe(429);

    setKvPutError(new Error("KV internal error"));
    const errRes = await worker.fetch(
      new Request("https://pico.justnow.uk/clipboard-api/item/rate-note", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ content: "fast" }),
      }),
      env,
    );
    expect(errRes.status).toBe(503);
  });
});

describe("Standalone /admin/users, /admin/user-files auth, and admin APIs", () => {
  it("enforces server-side superadmin auth on /admin/users and /admin/user-files", async () => {
    const { env, sqlite } = createTestEnv({ superadminEmail: "boss@example.com" });

    // Unauthenticated -> 302 redirect to /account
    const unauthUsers = await worker.fetch(new Request("https://pico.justnow.uk/admin/users"), env);
    expect(unauthUsers.status).toBe(302);
    expect(unauthUsers.headers.get("location")).toBe("https://pico.justnow.uk/account");

    const unauthFiles = await worker.fetch(new Request("https://pico.justnow.uk/admin/user-files?user=abc"), env);
    expect(unauthFiles.status).toBe(302);
    expect(unauthFiles.headers.get("location")).toBe("https://pico.justnow.uk/account");

    // Non-admin authenticated -> 302 redirect to /account (no admin HTML leaked)
    const normal = await signUpAndGetCookie(env, "regular@example.com", "Regular");
    const nonAdminRes = await worker.fetch(
      new Request("https://pico.justnow.uk/admin/users", { headers: { Cookie: normal.cookie } }),
      env,
    );
    expect(nonAdminRes.status).toBe(302);
    expect(nonAdminRes.headers.get("location")).toBe("https://pico.justnow.uk/account");

    // Superadmin (verified email) -> 200 HTML with noindex & no-store
    const admin = await signUpAndGetCookie(env, "boss@example.com", "Boss");
    sqlite.prepare('UPDATE "user" SET emailVerified = 1 WHERE id = ?').run(admin.userId);

    const adminUsersRes = await worker.fetch(
      new Request("https://pico.justnow.uk/admin/users", { headers: { Cookie: admin.cookie } }),
      env,
    );
    expect(adminUsersRes.status).toBe(200);
    expect(adminUsersRes.headers.get("X-Robots-Tag")).toContain("noindex");
    expect(adminUsersRes.headers.get("Cache-Control")).toBe("no-store");
    expect(await adminUsersRes.text()).toContain("User management");

    const adminFilesRes = await worker.fetch(
      new Request(`https://pico.justnow.uk/admin/user-files?user=${normal.userId}`, { headers: { Cookie: admin.cookie } }),
      env,
    );
    expect(adminFilesRes.status).toBe(200);

    // SaaS disabled -> 404
    const nonSaas = createTestEnv({ saasEnabled: false });
    const disabledRes = await worker.fetch(new Request("https://pico.justnow.uk/admin/users"), nonSaas.env);
    expect(disabledRes.status).toBe(404);
  });

  it("returns summary, clipCount, plan/sort filtering, totalStorageBytes, and allows proxied BETTER_AUTH_URL Origin on DELETE", async () => {
    const { env, sqlite } = createTestEnv({ superadminEmail: "boss@example.com" });
    const admin = await signUpAndGetCookie(env, "boss@example.com", "Boss");
    sqlite.prepare('UPDATE "user" SET emailVerified = 1 WHERE id = ?').run(admin.userId);

    const u1 = await signUpAndGetCookie(env, "alice@example.com", "Alice");
    const u2 = await signUpAndGetCookie(env, "bob@example.com", "Bob");

    // Seed a note for Alice and a file for Bob + manual Pro for Alice
    await worker.fetch(
      new Request("https://pico.justnow.uk/clipboard-api/item/alice-note", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: u1.cookie },
        body: JSON.stringify({ content: "hello" }),
      }),
      env,
    );
    sqlite.prepare(
      "INSERT INTO entries(id, filename, content_type, size, owner_id) VALUES (?, ?, ?, ?, ?)",
    ).run("file-bob-1", "report.txt", "text/plain", 4096, u2.userId);
    sqlite.prepare(
      "INSERT INTO admin_pro_grants(user_id, status, granted_by_user_id, granted_by_email) VALUES (?, 'active', ?, ?)",
    ).run(u1.userId, admin.userId, "boss@example.com");

    // Filter Pro only & check summary + clipCount
    const listRes = await worker.fetch(
      new Request("https://pico.ask.dpdns.org/api/admin/users?plan=pro&sort=storage", {
        headers: { Cookie: admin.cookie },
      }),
      env,
    );
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as {
      users: Array<{ email: string; plan: string; clipCount: number }>;
      total: number;
      summary: { totalUsers: number; proUsers: number; freeUsers: number; totalStorageBytes: number; totalFiles: number; totalClips: number };
    };
    expect(listJson.total).toBe(1);
    expect(listJson.users[0].email).toBe("alice@example.com");
    expect(listJson.users[0].plan).toBe("pro");
    expect(listJson.users[0].clipCount).toBe(1);
    expect(listJson.summary).toEqual({
      totalUsers: 2,
      proUsers: 1,
      freeUsers: 1,
      totalStorageBytes: 4096,
      totalFiles: 1,
      totalClips: 1,
    });

    // User files API returns totalStorageBytes
    const filesRes = await worker.fetch(
      new Request(`https://pico.ask.dpdns.org/api/admin/users/${u2.userId}/files`, {
        headers: { Cookie: admin.cookie },
      }),
      env,
    );
    expect(filesRes.status).toBe(200);
    const filesJson = (await filesRes.json()) as { total: number; totalStorageBytes: number };
    expect(filesJson.total).toBe(1);
    expect(filesJson.totalStorageBytes).toBe(4096);

    // DELETE file via reverse-proxied Worker URL accepts Origin matching BETTER_AUTH_URL (https://pico.justnow.uk)
    const badOriginDel = await worker.fetch(
      new Request(`https://pico.ask.dpdns.org/api/admin/users/${u2.userId}/files/file-bob-1`, {
        method: "DELETE",
        headers: { Cookie: admin.cookie, Origin: "https://evil.example" },
      }),
      env,
    );
    expect(badOriginDel.status).toBe(403);

    const proxiedDel = await worker.fetch(
      new Request(`https://pico.ask.dpdns.org/api/admin/users/${u2.userId}/files/file-bob-1`, {
        method: "DELETE",
        headers: { Cookie: admin.cookie, Origin: "https://pico.justnow.uk" },
      }),
      env,
    );
    expect(proxiedDel.status).toBe(200);
  });
});

describe("Unified typography & /account visual design system across all pages", () => {
  const REQUIRED_TOKENS = [
    "--ps-font-sans:",
    "--ps-font-mono:",
    "--ps-text-base: 14px;",
    "--ps-text-title: 28px;",
    "--ps-text-section: 18px;",
    "--ps-text-sub: 15px;",
    "--ps-text-brand: 17px;",
    "--ps-text-nav: 14px;",
    "--ps-text-btn: 14px;",
    "--ps-text-btn-sm: 13px;",
    "--ps-text-sm: 13px;",
    "--ps-text-xs: 12px;",
    "--ps-text-kpi: 24px;",
    "--ps-bg: #f6f5f4;",
    "--ps-surface: #ffffff;",
    "--ps-ink: #111111;",
    "--ps-muted: #615d59;",
    "--ps-border: rgba(0, 0, 0, 0.08);",
    "--ps-blue: #0075de;",
    "--ps-blue-soft: #e6f3fe;",
    "--ps-danger: #f64932;",
    "--ps-radius-sm: 8px;",
    "--ps-radius-card: 12px;",
    "--ps-container-max: 1280px;",
  ];

  it("embeds the shared typography scale and consistent base/heading tokens across every page", async () => {
    const { env, sqlite } = createTestEnv();
    const { cookie, userId } = await signUpAndGetCookie(env, "typo@example.com", "Typo");

    // Seed a cloud note and a guest link so /c/<publicId> and /guest/<id> render 200 HTML
    const putRes = await worker.fetch(
      new Request("https://pico.justnow.uk/clipboard-api/item/typo-note", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ content: "typography test" }),
      }),
      env,
    );
    expect(putRes.status).toBe(200);
    const { publicId } = (await putRes.json()) as { publicId: string };

    sqlite
      .prepare("INSERT INTO guest_links(id, label, owner_id) VALUES (?, ?, ?)")
      .run("guest-typo-1", "Guest Upload Test", userId);

    const appHtml = await (await worker.fetch(new Request("https://pico.justnow.uk/app", { headers: { Cookie: cookie } }), env)).text();
    const clipsHtml = await (await worker.fetch(new Request("https://pico.justnow.uk/clips", { headers: { Cookie: cookie } }), env)).text();
    const clipDetailHtml = await (await worker.fetch(new Request(`https://pico.justnow.uk/c/${publicId}`), env)).text();
    const guestHtml = await (await worker.fetch(new Request("https://pico.justnow.uk/guest/guest-typo-1"), env)).text();

    const allPages: Array<{ name: string; html: string; expectUnifiedTitle: boolean; hasScript: boolean }> = [
      { name: "/app", html: appHtml, expectUnifiedTitle: true, hasScript: true },
      { name: "/account", html: accountPage(true), expectUnifiedTitle: true, hasScript: true },
      { name: "/admin/users", html: adminUsersPage(), expectUnifiedTitle: true, hasScript: true },
      { name: "/admin/user-files", html: adminUserFilesPage(), expectUnifiedTitle: true, hasScript: true },
      { name: "/clips", html: clipsHtml, expectUnifiedTitle: true, hasScript: true },
      { name: "/c/<publicId>", html: clipDetailHtml, expectUnifiedTitle: false, hasScript: true },
      { name: "/guest/<id>", html: guestHtml, expectUnifiedTitle: true, hasScript: true },
      { name: "/api-docs", html: apiDocsPage("https://pico.justnow.uk"), expectUnifiedTitle: true, hasScript: true },
      { name: "/privacy", html: privacyPolicyPage("zh"), expectUnifiedTitle: true, hasScript: true },
      { name: "/ (landing)", html: landingPage(true, false), expectUnifiedTitle: false, hasScript: true },
    ];

    for (const page of allPages) {
      for (const token of REQUIRED_TOKENS) {
        expect(page.html, `${page.name} must define shared token ${token}`).toContain(token);
      }
      expect(page.html, `${page.name} must apply --ps-text-base to body`).toMatch(/body\s*\{[^}]*font-size\s*:\s*var\(--ps-text-base\)/);
      if (page.expectUnifiedTitle) {
        expect(page.html, `${page.name} must apply --ps-text-title to h1`).toContain("var(--ps-text-title)");
      }
      if (page.hasScript) {
        assertValidHtmlScripts(page.html, page.name);
      }
    }

    // Clip detail uses --ps-text-section for its compact .title bar
    expect(clipDetailHtml).toContain("var(--ps-text-section)");

    // Ensure /app matches /account's flat pill buttons, clean topbar, and sans font on buttons
    expect(appHtml).not.toContain(".brand { font-size: 28px; }");
    expect(appHtml).not.toContain("h1 { font-size: 40px; }");
    expect(appHtml).toContain("button { font-family: var(--ps-font-sans); }");
    expect(appHtml).toContain("font-size: var(--ps-text-btn-sm);");
    expect(appHtml).toContain(".btn::before { display: none; }");
    expect(appHtml).toContain("background: var(--ps-blue-soft);");
    expect(appHtml).toContain("background: var(--ps-danger-soft);");

    // Ensure /guest/<id> uses a clean /account-style card container
    expect(guestHtml).toContain('class="guest-card"');

    // Ensure /api-docs no longer contains legacy #eef1f8 glassmorphism CSS
    const docsHtml = apiDocsPage("https://pico.justnow.uk");
    expect(docsHtml).not.toContain("#eef1f8");
    expect(docsHtml).toContain("background: var(--ps-bg);");
    expect(docsHtml).toContain("border-radius: var(--ps-radius-card);");

    // Landing page keeps its intentional hero display scale while aligning body/nav/button/surface tokens
    const landingHtml = landingPage(true, false);
    expect(landingHtml).toContain(".hero h1 {");
    expect(landingHtml).toContain("font-size: var(--ps-text-brand)");
    expect(landingHtml).toContain("font-size: var(--ps-text-nav)");
    expect(landingHtml).toContain("font-size: var(--ps-text-btn)");
    expect(landingHtml).toContain("background: var(--ps-bg);");
  });
});

describe("Admin password reset & user change-password flows", () => {
  async function signInWithEmail(env: Env, email: string, password: string): Promise<{ status: number; cookie: string }> {
    const res = await worker.fetch(
      new Request("https://pico.justnow.uk/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: "https://pico.justnow.uk" },
        body: JSON.stringify({ email, password }),
      }),
      env,
    );
    const setCookie = res.headers.get("set-cookie") || "";
    return { status: res.status, cookie: setCookie.split(";")[0] };
  }

  it("enforces superadmin auth and Origin checks on POST /api/admin/users/:userId/reset-password", async () => {
    const { env, sqlite } = createTestEnv({ superadminEmail: "boss@example.com" });
    const admin = await signUpAndGetCookie(env, "boss@example.com", "Boss");
    sqlite.prepare('UPDATE "user" SET emailVerified = 1 WHERE id = ?').run(admin.userId);
    const member = await signUpAndGetCookie(env, "member@example.com", "Member");

    // Unauthenticated -> 401
    const unauth = await worker.fetch(
      new Request(`https://pico.justnow.uk/api/admin/users/${member.userId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: "https://pico.justnow.uk" },
        body: JSON.stringify({}),
      }),
      env,
    );
    expect(unauth.status).toBe(401);

    // Non-admin -> 403
    const nonAdmin = await worker.fetch(
      new Request(`https://pico.justnow.uk/api/admin/users/${member.userId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: member.cookie, Origin: "https://pico.justnow.uk" },
        body: JSON.stringify({}),
      }),
      env,
    );
    expect(nonAdmin.status).toBe(403);

    // Untrusted Origin -> 403
    const badOrigin = await worker.fetch(
      new Request(`https://pico.ask.dpdns.org/api/admin/users/${member.userId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: admin.cookie, Origin: "https://evil.example" },
        body: JSON.stringify({}),
      }),
      env,
    );
    expect(badOrigin.status).toBe(403);

    // Short custom password -> 400
    const shortPw = await worker.fetch(
      new Request(`https://pico.ask.dpdns.org/api/admin/users/${member.userId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: admin.cookie, Origin: "https://pico.justnow.uk" },
        body: JSON.stringify({ newPassword: "short" }),
      }),
      env,
    );
    expect(shortPw.status).toBe(400);
  });

  it("resets passwords (auto-generated and custom, including OAuth-only users), revokes sessions, and works with Better Auth sign-in", async () => {
    const { env, sqlite } = createTestEnv({ superadminEmail: "boss@example.com" });
    const admin = await signUpAndGetCookie(env, "boss@example.com", "Boss");
    sqlite.prepare('UPDATE "user" SET emailVerified = 1 WHERE id = ?').run(admin.userId);
    const alice = await signUpAndGetCookie(env, "alice@example.com", "Alice");

    // 1. Auto-generated password via reverse-proxied Worker URL + BETTER_AUTH_URL Origin
    const autoRes = await worker.fetch(
      new Request(`https://pico.ask.dpdns.org/api/admin/users/${alice.userId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: admin.cookie, Origin: "https://pico.justnow.uk" },
        body: JSON.stringify({}),
      }),
      env,
    );
    expect(autoRes.status).toBe(200);
    expect(autoRes.headers.get("Cache-Control")).toBe("no-store");
    const autoBody = (await autoRes.json()) as {
      ok: boolean;
      userId: string;
      email: string;
      password: string;
      generated: boolean;
      sessionsRevoked: number;
    };
    expect(autoBody.ok).toBe(true);
    expect(autoBody.userId).toBe(alice.userId);
    expect(autoBody.email).toBe("alice@example.com");
    expect(autoBody.generated).toBe(true);
    expect(autoBody.password.length).toBe(16);
    expect(autoBody.sessionsRevoked).toBeGreaterThanOrEqual(1);

    // Alice's old session cookie was revoked
    const oldSessionCheck = await worker.fetch(
      new Request("https://pico.justnow.uk/api/account", { headers: { Cookie: alice.cookie } }),
      env,
    );
    expect(oldSessionCheck.status).toBe(401);

    // Old password no longer works, generated temporary password genuinely signs in via Better Auth
    expect((await signInWithEmail(env, "alice@example.com", "password1234")).status).not.toBe(200);
    const autoSignIn = await signInWithEmail(env, "alice@example.com", autoBody.password);
    expect(autoSignIn.status).toBe(200);
    expect(autoSignIn.cookie).toBeTruthy();

    // Audit log recorded reset_password without storing plaintext password
    const auditRow = sqlite
      .prepare("SELECT action, details_json FROM admin_action_audit WHERE target_user_id = ? AND action = 'reset_password'")
      .get(alice.userId) as { action: string; details_json: string } | undefined;
    expect(auditRow?.action).toBe("reset_password");
    expect(auditRow?.details_json).not.toContain(autoBody.password);

    // 2. OAuth-only user (no credential row yet) + custom password
    const nowIso = new Date().toISOString();
    sqlite
      .prepare('INSERT INTO "user" (id, name, email, emailVerified, createdAt, updatedAt) VALUES (?, ?, ?, 1, ?, ?)')
      .run("oauth-user-1", "Google User", "oauth@example.com", nowIso, nowIso);
    sqlite
      .prepare('INSERT INTO "account" (id, accountId, providerId, userId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)')
      .run("oauth-acct-1", "google-sub-123", "google", "oauth-user-1", nowIso, nowIso);

    const customRes = await worker.fetch(
      new Request("https://pico.justnow.uk/api/admin/users/oauth-user-1/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: admin.cookie, Origin: "https://pico.justnow.uk" },
        body: JSON.stringify({ newPassword: "CustomReset#2026", revokeSessions: true }),
      }),
      env,
    );
    expect(customRes.status).toBe(200);
    const customBody = (await customRes.json()) as { ok: boolean; password: string; generated: boolean };
    expect(customBody.ok).toBe(true);
    expect(customBody.generated).toBe(false);
    expect(customBody.password).toBe("CustomReset#2026");

    const oauthSignIn = await signInWithEmail(env, "oauth@example.com", "CustomReset#2026");
    expect(oauthSignIn.status).toBe(200);
    expect(oauthSignIn.cookie).toBeTruthy();

    const oauthAccountRes = await worker.fetch(
      new Request("https://pico.justnow.uk/api/account", { headers: { Cookie: oauthSignIn.cookie } }),
      env,
    );
    expect(oauthAccountRes.status).toBe(200);
    const oauthAccountJson = (await oauthAccountRes.json()) as { hasPassword: boolean };
    expect(oauthAccountJson.hasPassword).toBe(true);
  });

  it("allows signed-in users to change their password, rejects wrong current password, and revokes other sessions", async () => {
    const { env } = createTestEnv();
    const firstSession = await signUpAndGetCookie(env, "changer@example.com", "Changer");
    const secondSession = await signInWithEmail(env, "changer@example.com", "password1234");
    expect(secondSession.status).toBe(200);

    // Wrong current password -> 400
    const wrongCurrent = await worker.fetch(
      new Request("https://pico.justnow.uk/api/account/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: firstSession.cookie, Origin: "https://pico.justnow.uk" },
        body: JSON.stringify({ currentPassword: "wrong-password", newPassword: "NewStrongPassword99!" }),
      }),
      env,
    );
    expect(wrongCurrent.status).toBe(400);

    // Untrusted origin -> 403
    const badOrigin = await worker.fetch(
      new Request("https://pico.ask.dpdns.org/api/account/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: firstSession.cookie, Origin: "https://evil.example" },
        body: JSON.stringify({ currentPassword: "password1234", newPassword: "NewStrongPassword99!" }),
      }),
      env,
    );
    expect(badOrigin.status).toBe(403);

    // Valid password change with revokeOtherSessions: true behind reverse proxy
    const okChange = await worker.fetch(
      new Request("https://pico.ask.dpdns.org/api/account/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: firstSession.cookie, Origin: "https://pico.justnow.uk" },
        body: JSON.stringify({
          currentPassword: "password1234",
          newPassword: "NewStrongPassword99!",
          revokeOtherSessions: true,
        }),
      }),
      env,
    );
    expect(okChange.status).toBe(200);
    expect(okChange.headers.get("Cache-Control")).toBe("no-store");
    const okJson = (await okChange.json()) as { ok: boolean; sessionsRevoked: number };
    expect(okJson.ok).toBe(true);
    expect(okJson.sessionsRevoked).toBeGreaterThanOrEqual(1);

    // Current session stays valid, other session was revoked
    const stillValid = await worker.fetch(
      new Request("https://pico.justnow.uk/api/account", { headers: { Cookie: firstSession.cookie } }),
      env,
    );
    expect(stillValid.status).toBe(200);

    const revokedOther = await worker.fetch(
      new Request("https://pico.justnow.uk/api/account", { headers: { Cookie: secondSession.cookie } }),
      env,
    );
    expect(revokedOther.status).toBe(401);

    // Old password rejected, new password signs in cleanly
    expect((await signInWithEmail(env, "changer@example.com", "password1234")).status).not.toBe(200);
    expect((await signInWithEmail(env, "changer@example.com", "NewStrongPassword99!")).status).toBe(200);
  });

  it("renders valid JS, unified typography, and bilingual password-management controls on /admin/users and /account", () => {
    const adminHtml = adminUsersPage();
    const accountHtml = accountPage(true);

    assertValidHtmlScripts(adminHtml, "adminUsersPage");
    assertValidHtmlScripts(accountHtml, "accountPage");

    // Admin users modal & bilingual copy
    expect(adminHtml).toContain('id="reset-pw-modal"');
    expect(adminHtml).toContain('id="reset-pw-output"');
    expect(adminHtml).toContain("Reset Password");
    expect(adminHtml).toContain("重置密码");
    expect(adminHtml).toContain("Copy Password");
    expect(adminHtml).toContain("复制密码");
    expect(adminHtml).toContain("同时注销该用户现有登录会话");

    // Account page change-password card & updated forgot-password note
    expect(accountHtml).toContain('id="change-password-form"');
    expect(accountHtml).toContain("Change Password");
    expect(accountHtml).toContain("修改密码");
    expect(accountHtml).toContain("Contact an administrator to reset it");
    expect(accountHtml).toContain("请联系管理员为您重置密码");
  });
});
