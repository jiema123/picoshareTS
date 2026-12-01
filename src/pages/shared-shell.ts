export type SharedNavActive =
  | "upload"
  | "files"
  | "clips"
  | "guestLinks"
  | "account"
  | "adminUsers"
  | "adminUserFiles"
  | "apiDocs"
  | "none";

export interface SharedTopbarOptions {
  active: SharedNavActive;
  saasMode?: boolean;
  showAdminLink?: boolean;
  showSystemMenu?: boolean;
  showLogout?: boolean;
}

export const SHARED_TYPOGRAPHY_CSS = `
    :root {
      color-scheme: light;
      --ps-font-sans: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
      --ps-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --ps-text-base: 14px;
      --ps-text-sm: 13px;
      --ps-text-xs: 12px;
      --ps-text-title: 28px;
      --ps-text-section: 18px;
      --ps-text-sub: 15px;
      --ps-text-brand: 17px;
      --ps-text-nav: 14px;
      --ps-text-btn: 14px;
      --ps-text-btn-sm: 13px;
      --ps-text-kpi: 24px;
      --ps-leading-base: 1.55;
      --ps-leading-tight: 1.2;
      --ps-bg: #f6f5f4;
      --ps-surface: #ffffff;
      --ps-surface-subtle: #fbfaf9;
      --ps-surface-hover: #fcfbfa;
      --ps-ink: #111111;
      --ps-muted: #615d59;
      --ps-muted-light: #8a8580;
      --ps-border: rgba(0, 0, 0, 0.08);
      --ps-border-input: rgba(0, 0, 0, 0.16);
      --ps-blue: #0075de;
      --ps-blue-hover: #0068c7;
      --ps-blue-soft: #e6f3fe;
      --ps-blue-soft-hover: #d8edfc;
      --ps-blue-text-hover: #005fb8;
      --ps-danger: #f64932;
      --ps-danger-hover: #d93420;
      --ps-danger-soft: #fff0ed;
      --ps-danger-soft-hover: #ffe4df;
      --ps-danger-text: #d83a2b;
      --ps-success: #18864b;
      --ps-success-soft: #e8f6ee;
      --ps-focus-ring: 0 0 0 3px rgba(0, 117, 222, 0.12);
      --ps-radius-sm: 8px;
      --ps-radius-card: 12px;
      --ps-radius-modal: 14px;
      --ps-shadow-menu: 0 10px 30px rgba(30, 39, 55, 0.12);
      --ps-shadow-modal: 0 18px 48px rgba(17, 17, 17, 0.22);
      --ps-container-max: 1280px;
      --ps-shell-max: 1328px;
      --ps-card-padding: 20px 22px;
      --ps-card-gap: 14px;
    }
    @media (max-width: 640px) {
      :root {
        --ps-text-title: 24px;
        --ps-text-section: 17px;
        --ps-text-brand: 16px;
        --ps-text-nav: 13px;
        --ps-text-kpi: 20px;
        --ps-card-padding: 16px;
      }
    }
`;

export const SHARED_TOPBAR_CSS = `
    ${SHARED_TYPOGRAPHY_CSS}
    .ps-topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%; max-width: var(--ps-shell-max); margin: 0 auto; padding: 14px 24px; }
    .ps-topbar-left { display: flex; align-items: center; gap: 22px; min-width: 0; }
    .ps-brand { display: inline-flex; flex: none; align-items: center; gap: 9px; color: var(--ps-ink); font-size: var(--ps-text-brand); font-weight: 650; line-height: var(--ps-leading-tight); letter-spacing: -.03em; text-decoration: none; white-space: nowrap; }
    .ps-brand:hover { color: var(--ps-ink); text-decoration: none; }
    .ps-brand-icon { display: block; width: 28px; height: 28px; object-fit: contain; }
    .ps-nav { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
    .ps-nav-link, .ps-nav-btn { display: inline-flex; min-height: 36px; align-items: center; justify-content: center; gap: 6px; padding: 7px 13px; border: 1px solid transparent; border-radius: var(--ps-radius-sm); color: var(--ps-blue); background: var(--ps-blue-soft); font-family: var(--ps-font-sans); font-size: var(--ps-text-nav); font-weight: 600; line-height: 1.2; text-decoration: none; white-space: nowrap; cursor: pointer; transition: background-color .18s ease, color .18s ease, border-color .18s ease; }
    .ps-nav-link:hover, .ps-nav-btn:hover { color: var(--ps-blue-text-hover); background: var(--ps-blue-soft-hover); text-decoration: none; }
    .ps-nav-link[aria-current="page"] { color: #fff; background: var(--ps-blue); border-color: var(--ps-blue); }
    .ps-nav-link[aria-current="page"]:hover { color: #fff; background: var(--ps-blue-hover); }
    .ps-nav-link.ps-hidden, .ps-system-menu .ps-hidden { display: none !important; }
    .ps-top-right { position: relative; display: flex; flex: none; align-items: center; gap: 8px; }
    .ps-system-toggle { color: var(--ps-muted); background: transparent; border-color: transparent; }
    .ps-system-toggle:hover, .ps-system-toggle[aria-expanded="true"] { color: var(--ps-blue); background: var(--ps-blue-soft); }
    .ps-system-menu { position: absolute; z-index: 30; top: calc(100% + 8px); right: 0; display: none; min-width: 210px; padding: 6px; border: 1px solid var(--ps-border); border-radius: var(--ps-radius-card); background: var(--ps-surface); box-shadow: var(--ps-shadow-menu); }
    .ps-system-menu.open { display: grid; gap: 2px; }
    .ps-system-menu a, .ps-system-menu button { display: block; width: 100%; padding: 9px 12px; border: 0; border-radius: var(--ps-radius-sm); color: var(--ps-ink); background: transparent; font-family: var(--ps-font-sans); font-size: var(--ps-text-nav); font-weight: 500; line-height: 1.3; text-align: left; text-decoration: none; cursor: pointer; }
    .ps-system-menu a:hover, .ps-system-menu button:hover { color: var(--ps-blue); background: var(--ps-blue-soft); }
    .ps-system-menu a[aria-current="page"] { color: var(--ps-blue); background: var(--ps-blue-soft); font-weight: 600; }
    @media (max-width: 960px) {
      .ps-topbar { padding: 12px 16px; flex-wrap: wrap; gap: 10px; }
      .ps-topbar-left { width: 100%; justify-content: space-between; gap: 12px; }
      .ps-nav { order: 3; width: 100%; flex-wrap: nowrap; overflow-x: auto; padding-bottom: 2px; }
    }
    @media (max-width: 640px) {
      .ps-topbar { padding: 12px 14px; }
      .ps-nav { gap: 6px; }
      .ps-nav-link, .ps-nav-btn { min-height: 34px; padding: 6px 11px; font-size: var(--ps-text-nav); }
    }
`;

export function renderSharedTopbar(options: SharedTopbarOptions): string {
  const {
    active,
    saasMode = true,
    showAdminLink = false,
    showSystemMenu = true,
    showLogout = true,
  } = options;
  const current = (name: SharedNavActive) => (active === name ? ' aria-current="page"' : "");
  const adminHiddenClass = showAdminLink ? "" : " ps-hidden";

  return `<header class="ps-topbar">
      <div class="ps-topbar-left">
        <a class="ps-brand" href="/" aria-label="PicoShare home"><img class="ps-brand-icon" src="/favicon.svg" alt="" />PicoShare</a>
        <nav class="ps-nav" aria-label="Primary navigation">
          <a class="ps-nav-link" href="/app?view=upload" data-nav-i18n="upload"${current("upload")}>Upload</a>
          <a class="ps-nav-link" href="/app?view=files" data-nav-i18n="files"${current("files")}>Files</a>
          <a class="ps-nav-link" href="/clips" data-nav-i18n="clips"${current("clips")}>Clips</a>
          <a class="ps-nav-link" href="/app?view=guestLinks" data-nav-i18n="guest"${current("guestLinks")}>Guest Links</a>
          ${saasMode ? `<a id="nav-admin-users" class="ps-nav-link${adminHiddenClass}" href="/admin/users" data-nav-i18n="users"${current("adminUsers")}>Users</a>` : ""}
        </nav>
      </div>
      <div class="ps-top-right">
        <button id="lang-toggle" class="ps-nav-btn" type="button">中文</button>
        ${showSystemMenu ? `<button id="system-toggle" class="ps-nav-btn ps-system-toggle" type="button" aria-haspopup="menu" aria-expanded="false"><span data-nav-i18n="system">System</span> ▾</button>
        <div id="system-menu" class="ps-system-menu" role="menu">
          ${saasMode ? `<a href="/account" role="menuitem" data-nav-i18n="account"${current("account")}>Account &amp; Subscription</a>` : ""}
          ${saasMode ? `<a id="menu-admin-users" class="${showAdminLink ? "" : "ps-hidden"}" href="/admin/users" role="menuitem" data-nav-i18n="userManagement"${active === "adminUsers" || active === "adminUserFiles" ? ' aria-current="page"' : ""}>User Management</a>` : ""}
          <a href="/app?view=systemInfo" role="menuitem" data-nav-i18n="systemInfo">System Information</a>
          <a href="/app?view=settings" role="menuitem" data-nav-i18n="settings">Settings</a>
          <a href="/api-docs" role="menuitem" data-nav-i18n="apiDocs"${current("apiDocs")}>API Documentation</a>
          <a href="/privacy" role="menuitem" data-nav-i18n="privacy">Privacy</a>
          ${showLogout ? `<button id="nav-logout" type="button" role="menuitem" data-nav-i18n="logout">Logout</button>` : ""}
        </div>` : ""}
      </div>
    </header>`;
}

export const SHARED_TOPBAR_SCRIPT = `
    (function() {
      var NAV_WORDS = {
        en: {
          upload: "Upload",
          files: "Files",
          clips: "Clips",
          guest: "Guest Links",
          users: "Users",
          system: "System",
          account: "Account & Subscription",
          userManagement: "User Management",
          systemInfo: "System Information",
          settings: "Settings",
          apiDocs: "API Documentation",
          privacy: "Privacy",
          logout: "Logout",
          langSwitch: "中文"
        },
        zh: {
          upload: "上传",
          files: "文件",
          clips: "云便签",
          guest: "访客链接",
          users: "用户管理",
          system: "系统",
          account: "账户与订阅",
          userManagement: "用户管理",
          systemInfo: "系统信息",
          settings: "设置",
          apiDocs: "API 接口文档",
          privacy: "隐私政策",
          logout: "退出登录",
          langSwitch: "EN"
        }
      };

      function getStoredLang() {
        try { return localStorage.getItem("ps_lang") === "zh" ? "zh" : "en"; } catch (_) { return "en"; }
      }

      function applyNav(lang) {
        var pack = NAV_WORDS[lang === "zh" ? "zh" : "en"] || NAV_WORDS.en;
        document.querySelectorAll("[data-nav-i18n]").forEach(function(el) {
          var key = el.getAttribute("data-nav-i18n");
          if (key && pack[key]) el.textContent = pack[key];
        });
        var langBtn = document.getElementById("lang-toggle");
        if (langBtn) langBtn.textContent = pack.langSwitch;
      }

      function setAdmin(isAdmin) {
        var visible = Boolean(isAdmin);
        var navLink = document.getElementById("nav-admin-users");
        if (navLink) navLink.classList.toggle("ps-hidden", !visible);
        var menuLink = document.getElementById("menu-admin-users");
        if (menuLink) menuLink.classList.toggle("ps-hidden", !visible);
      }

      function bindNav(options) {
        var opts = options || {};
        var menu = document.getElementById("system-menu");
        var toggle = document.getElementById("system-toggle");
        if (menu && toggle && !toggle.dataset.psNavBound) {
          toggle.dataset.psNavBound = "1";
          toggle.addEventListener("click", function(event) {
            event.stopPropagation();
            var open = menu.classList.toggle("open");
            toggle.setAttribute("aria-expanded", String(open));
          });
          document.addEventListener("click", function(event) {
            if (!menu.contains(event.target) && event.target !== toggle) {
              menu.classList.remove("open");
              toggle.setAttribute("aria-expanded", "false");
            }
          });
          document.addEventListener("keydown", function(event) {
            if (event.key === "Escape") {
              menu.classList.remove("open");
              toggle.setAttribute("aria-expanded", "false");
            }
          });
        }
        var logoutBtn = document.getElementById("nav-logout");
        if (logoutBtn && !logoutBtn.dataset.psNavBound) {
          logoutBtn.dataset.psNavBound = "1";
          logoutBtn.addEventListener("click", async function() {
            if (typeof opts.onLogout === "function") {
              opts.onLogout();
              return;
            }
            try {
              await fetch("/api/auth/sign-out", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({})
              });
            } catch (_) {}
            location.href = "/account";
          });
        }
        if (typeof opts.onExternalLang === "function") {
          window.addEventListener("storage", function(event) {
            if (event.key === "ps_lang") {
              var next = event.newValue === "zh" ? "zh" : "en";
              applyNav(next);
              opts.onExternalLang(next);
            }
          });
        }
        applyNav(typeof opts.getLang === "function" ? opts.getLang() : getStoredLang());
      }

      window.PicoShareNav = {
        getLang: getStoredLang,
        apply: applyNav,
        setAdmin: setAdmin,
        bind: bindNav
      };
    })();
`;
