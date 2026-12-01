import { renderSharedTopbar, SHARED_TOPBAR_CSS, SHARED_TOPBAR_SCRIPT } from "./shared-shell";

export function adminUsersPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <title>PicoShare · User management</title>
  <style>
    * { box-sizing: border-box; }
    ${SHARED_TOPBAR_CSS}
    :root { --ink:var(--ps-ink); --muted:var(--ps-muted); --line:var(--ps-border); --blue:var(--ps-blue); --blue-soft:var(--ps-blue-soft); --paper:var(--ps-bg); --danger:var(--ps-danger-text); --danger-soft:var(--ps-danger-soft); --green:var(--ps-success); --green-soft:var(--ps-success-soft); }
    body { margin:0; color:var(--ps-ink); background:var(--ps-bg); font-family:var(--ps-font-sans); font-size:var(--ps-text-base); line-height:var(--ps-leading-base); }
    .shell { width:100%; max-width:var(--ps-shell-max); min-height:100vh; margin:0 auto; }
    main { max-width:var(--ps-container-max); margin:0 auto; padding:12px 24px 48px; }
    .breadcrumb { display:flex; align-items:center; gap:8px; margin:4px 0 12px; color:var(--ps-muted-light); font-size:var(--ps-text-sm); }
    .breadcrumb a { color:var(--ps-muted); text-decoration:none; }
    .breadcrumb a:hover { color:var(--ps-blue); }
    .heading { display:flex; align-items:flex-end; justify-content:space-between; gap:20px; margin-bottom:18px; }
    h1 { margin:0; font-size:var(--ps-text-title); font-weight:650; line-height:var(--ps-leading-tight); letter-spacing:-.03em; color:var(--ps-ink); }
    .subtitle { margin:6px 0 0; color:var(--ps-muted); font-size:var(--ps-text-sm); }
    .heading-actions { display:flex; align-items:center; gap:8px; }
    button, input, select { font-family:var(--ps-font-sans); font-size:var(--ps-text-btn); }
    .button { display:inline-flex; min-height:38px; align-items:center; justify-content:center; gap:6px; padding:8px 14px; border:1px solid transparent; border-radius:var(--ps-radius-sm); color:var(--ps-blue); background:var(--ps-blue-soft); font-size:var(--ps-text-btn); font-weight:600; text-decoration:none; white-space:nowrap; cursor:pointer; transition:background-color .18s ease, color .18s ease; }
    .button:hover { color:var(--ps-blue-text-hover); background:var(--ps-blue-soft-hover); }
    .button:disabled { opacity:.5; cursor:not-allowed; }
    .button.primary { color:#fff; background:var(--ps-blue); }
    .button.primary:hover:not(:disabled) { color:#fff; background:var(--ps-blue-hover); }
    .button.danger { color:var(--ps-danger-text); background:var(--ps-danger-soft); }
    .button.danger:hover:not(:disabled) { color:var(--ps-danger-text); background:var(--ps-danger-soft-hover); }
    .button.danger-solid { color:#fff; background:var(--ps-danger); }
    .button.danger-solid:hover:not(:disabled) { color:#fff; background:var(--ps-danger-hover); }
    .button.compact { min-height:34px; padding:5px 11px; font-size:var(--ps-text-btn-sm); }
    .stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin-bottom:14px; }
    .stat { min-height:84px; padding:16px 18px; border:1px solid var(--ps-border); border-radius:var(--ps-radius-card); background:var(--ps-surface); }
    .stat-label { color:var(--ps-muted); font-size:var(--ps-text-sm); }
    .stat-value { margin-top:4px; font-size:var(--ps-text-kpi); font-weight:650; line-height:1.15; letter-spacing:-.03em; color:var(--ps-ink); }
    .stat-sub { margin-top:3px; color:var(--ps-muted-light); font-size:var(--ps-text-xs); }
    .panel { overflow:hidden; border:1px solid var(--ps-border); border-radius:var(--ps-radius-card); background:var(--ps-surface); }
    .panel-head { display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap; padding:16px 22px; border-bottom:1px solid var(--ps-border); }
    .panel-title { margin:0; font-size:var(--ps-text-section); font-weight:620; line-height:1.3; letter-spacing:-.025em; color:var(--ps-ink); }
    .toolbar { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
    .search { display:flex; width:min(280px,100%); height:38px; align-items:center; gap:8px; padding:0 12px; border:1px solid var(--ps-border-input); border-radius:var(--ps-radius-sm); background:var(--ps-surface); }
    .search:focus-within { border-color:var(--ps-blue); box-shadow:var(--ps-focus-ring); }
    .search svg { width:16px; height:16px; flex:none; color:var(--ps-muted-light); }
    .search input { width:100%; min-width:0; border:0; outline:0; color:var(--ps-ink); background:transparent; font-size:var(--ps-text-btn); }
    .filter-select { height:38px; padding:0 12px; border:1px solid var(--ps-border-input); border-radius:var(--ps-radius-sm); color:var(--ps-ink); background:var(--ps-surface); font-size:var(--ps-text-btn); }
    .filter-select:focus { outline:0; border-color:var(--ps-blue); box-shadow:var(--ps-focus-ring); }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; text-align:left; }
    th { height:42px; padding:0 16px; color:#817b75; background:#fbfaf9; font-size:var(--ps-text-xs); font-weight:600; white-space:nowrap; }
    td { padding:12px 16px; border-top:1px solid rgba(0,0,0,.055); color:#222; font-size:var(--ps-text-base); vertical-align:middle; }
    tbody tr { transition:background-color .15s ease; }
    tbody tr:hover { background:#fcfbfa; }
    th:first-child, td:first-child { padding-left:20px; }
    th:last-child, td:last-child { padding-right:20px; }
    .user-cell { display:flex; min-width:220px; align-items:center; gap:11px; }
    .avatar { display:grid; width:36px; height:36px; flex:none; place-items:center; border-radius:10px; color:#075da8; background:var(--blue-soft); font-size:var(--ps-text-base); font-weight:650; }
    .user-copy { min-width:0; }
    .user-name { overflow:hidden; color:#111; font-size:var(--ps-text-base); font-weight:600; text-overflow:ellipsis; white-space:nowrap; max-width:260px; }
    .user-email { overflow:hidden; color:var(--muted); font-size:var(--ps-text-sm); text-overflow:ellipsis; white-space:nowrap; max-width:260px; }
    .badge { display:inline-flex; align-items:center; gap:5px; padding:3px 9px; border-radius:999px; font-size:var(--ps-text-xs); font-weight:600; white-space:nowrap; }
    .badge.pro { color:var(--blue); background:var(--blue-soft); }
    .badge.free { color:#615d59; background:#f0efed; }
    .badge.role { color:#4a4642; background:#f4f3f1; }
    .plan-sub { margin-top:4px; color:#8a8580; font-size:var(--ps-text-xs); }
    .usage-main { font-weight:550; color:#222; font-size:var(--ps-text-base); }
    .usage-sub { margin-top:2px; color:var(--muted); font-size:var(--ps-text-xs); }
    .muted { color:var(--muted); }
    .row-actions { display:flex; justify-content:flex-end; gap:6px; flex-wrap:nowrap; white-space:nowrap; }
    .empty { padding:56px 20px; color:var(--muted); font-size:var(--ps-text-base); text-align:center; }
    .table-foot { display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:54px; padding:10px 20px; border-top:1px solid var(--line); }
    #page-info { color:var(--muted); font-size:var(--ps-text-sm); }
    #message { min-height:20px; margin:12px 2px 0; color:#bd3b2d; font-size:var(--ps-text-sm); }
    #message.ok { color:var(--green); }
    .modal-backdrop { position:fixed; inset:0; z-index:40; display:grid; place-items:center; padding:20px; background:rgba(17,17,17,.45); }
    .modal-backdrop.hidden { display:none; }
    .modal-card { width:min(100%, 540px); max-height:90vh; overflow-y:auto; padding:22px 24px; border:1px solid var(--line); border-radius:14px; background:#fff; box-shadow:0 18px 48px rgba(17,17,17,.22); }
    .modal-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:14px; }
    .modal-head h2 { margin:0; font-size:var(--ps-text-section); font-weight:620; letter-spacing:-.02em; }
    .modal-summary { padding:12px 14px; border:1px solid var(--line); border-radius:10px; background:#fbfaf9; margin-bottom:14px; font-size:var(--ps-text-base); }
    .form-grid { display:grid; gap:12px; margin-bottom:14px; }
    .form-field label { display:block; margin-bottom:5px; color:var(--muted); font-size:var(--ps-text-sm); font-weight:500; }
    .form-field input, .form-field select { width:100%; height:38px; padding:0 11px; border:1px solid rgba(0,0,0,.16); border-radius:8px; background:#fff; font-size:var(--ps-text-btn); }
    .form-field input:focus, .form-field select:focus { outline:0; border-color:var(--blue); box-shadow:0 0 0 3px rgba(0,117,222,.12); }
    .field-hint { margin:5px 0 0; color:var(--muted); font-size:var(--ps-text-xs); }
    .check-field { display:flex; align-items:center; gap:8px; cursor:pointer; color:var(--ink); font-size:var(--ps-text-sm); user-select:none; }
    .check-field input[type="checkbox"] { width:16px; height:16px; margin:0; flex:none; accent-color:var(--blue); cursor:pointer; }
    .pw-result { margin-top:16px; padding:14px 16px; border:1px solid rgba(0,117,222,.22); border-radius:10px; background:var(--blue-soft); }
    .pw-result-title { margin:0 0 8px; color:var(--ink); font-size:var(--ps-text-sm); font-weight:600; }
    .pw-output-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
    .pw-output-row input { flex:1 1 220px; min-width:0; height:38px; padding:0 11px; border:1px solid rgba(0,0,0,.14); border-radius:8px; background:#fff; color:var(--ink); font-family:var(--ps-font-mono); font-size:var(--ps-text-base); font-weight:600; letter-spacing:.02em; }
    .pw-result-note { margin:8px 0 0; color:var(--muted); font-size:var(--ps-text-xs); }
    .modal-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
    .audit-title { margin:18px 0 8px; font-size:var(--ps-text-sm); font-weight:600; color:var(--muted); }
    .audit-list { margin:0; padding-left:18px; color:var(--muted); font-size:var(--ps-text-sm); display:grid; gap:5px; }
    .modal-msg { min-height:20px; margin:10px 0 0; font-size:var(--ps-text-sm); color:#bd3b2d; }
    .modal-msg.ok { color:var(--green); }
    .hidden { display:none !important; }
    @media (max-width: 960px) {
      .stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
    }
    @media (max-width: 640px) {
      main { padding:14px 14px 40px; }
      .heading { align-items:flex-start; flex-direction:column; gap:12px; }
      .stats { gap:8px; }
      .stat { min-height:76px; padding:12px 14px; }
      .panel-head { padding:14px; }
      .toolbar, .search, .filter-select { width:100%; }
      .table-wrap { overflow:visible; }
      table, tbody, tr, td { display:block; width:100%; }
      thead { display:none; }
      tbody tr { padding:14px; border-top:1px solid rgba(0,0,0,.06); }
      td { padding:4px 0; border:0; }
      td:first-child, td:last-child { padding-left:0; padding-right:0; }
      td[data-label]::before { content:attr(data-label) ": "; color:#8a8580; font-size:var(--ps-text-xs); }
      .user-cell { min-width:0; }
      .user-name, .user-email { max-width:100%; }
      .row-actions { justify-content:flex-start; flex-wrap:wrap; margin-top:8px; }
      .table-foot { padding:10px 14px; flex-wrap:wrap; }
    }
  </style>
</head>
<body>
  <div class="shell">
    ${renderSharedTopbar({ active: "adminUsers", saasMode: true, showAdminLink: true, showSystemMenu: true, showLogout: true })}
    <main>
      <div class="breadcrumb"><a href="/account" data-i18n="account">Account</a><span>›</span><span data-i18n="crumb">User management</span></div>
      <section class="heading">
        <div>
          <h1 data-i18n="title">User management</h1>
          <p class="subtitle" data-i18n="subtitle">Search registered users, manage Pro access, inspect files, and remove accounts.</p>
        </div>
        <div class="heading-actions">
          <a class="button" href="/account" data-i18n="backAccount">← Back to account</a>
        </div>
      </section>
      <section class="stats" aria-label="User summary">
        <div class="stat"><div class="stat-label" data-i18n="statUsers">Registered users</div><div id="stat-users" class="stat-value">—</div><div id="stat-users-sub" class="stat-sub"></div></div>
        <div class="stat"><div class="stat-label" data-i18n="statPro">Pro accounts</div><div id="stat-pro" class="stat-value">—</div><div id="stat-pro-sub" class="stat-sub"></div></div>
        <div class="stat"><div class="stat-label" data-i18n="statStorage">Total storage</div><div id="stat-storage" class="stat-value">—</div><div id="stat-storage-sub" class="stat-sub"></div></div>
        <div class="stat"><div class="stat-label" data-i18n="statItems">Files &amp; notes</div><div id="stat-items" class="stat-value">—</div><div id="stat-items-sub" class="stat-sub"></div></div>
      </section>
      <section class="panel">
        <div class="panel-head">
          <h2 class="panel-title" data-i18n="directory">User directory</h2>
          <form id="search-form" class="toolbar">
            <label class="search">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
              <input id="search" type="search" maxlength="100" autocomplete="off" />
            </label>
            <select id="plan-filter" class="filter-select" aria-label="Filter by plan">
              <option value="all" data-i18n="filterAll">All plans</option>
              <option value="pro" data-i18n="filterPro">Pro only</option>
              <option value="free" data-i18n="filterFree">Free only</option>
            </select>
            <select id="sort-select" class="filter-select" aria-label="Sort users">
              <option value="newest" data-i18n="sortNewest">Newest first</option>
              <option value="storage" data-i18n="sortStorage">Most storage</option>
              <option value="files" data-i18n="sortFiles">Most files</option>
            </select>
            <button class="button compact" type="submit" data-i18n="searchBtn">Search</button>
          </form>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th data-i18n="colUser">User</th>
                <th data-i18n="colRole">Role</th>
                <th data-i18n="colPlan">Plan &amp; status</th>
                <th data-i18n="colUsage">Usage</th>
                <th data-i18n="colJoined">Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="users-body"></tbody>
          </table>
          <div id="empty" class="empty" hidden data-i18n="empty">No matching users found.</div>
        </div>
        <div class="table-foot">
          <span id="page-info">—</span>
          <div class="row-actions">
            <button id="prev" class="button compact" type="button" data-i18n="previous">Previous</button>
            <button id="next" class="button compact" type="button" data-i18n="next">Next</button>
          </div>
        </div>
      </section>
      <p id="message" role="status" aria-live="polite"></p>
    </main>
  </div>

  <div id="pro-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="pro-modal-title">
    <div class="modal-card">
      <div class="modal-head">
        <h2 id="pro-modal-title" data-i18n="proModalTitle">Manage Pro access</h2>
        <button id="pro-modal-close" class="button compact" type="button" data-i18n="close">Close</button>
      </div>
      <div id="pro-modal-summary" class="modal-summary"></div>
      <p id="pro-grant-status" class="muted" style="margin:0 0 14px;font-size:13px;"></p>
      <div class="form-grid">
        <div class="form-field">
          <label for="pro-duration" data-i18n="durationLabel">Duration</label>
          <select id="pro-duration">
            <option value="permanent" data-i18n="durPermanent">Permanent</option>
            <option value="30" data-i18n="dur30">30 days</option>
            <option value="90" data-i18n="dur90">90 days</option>
            <option value="365" data-i18n="dur365">365 days</option>
          </select>
        </div>
        <div class="form-field">
          <label for="pro-note" data-i18n="noteLabel">Internal note (optional)</label>
          <input id="pro-note" type="text" maxlength="200" autocomplete="off" />
        </div>
      </div>
      <div class="modal-actions">
        <button id="pro-grant-btn" class="button primary" type="button" data-i18n="grantPro">Grant Pro</button>
        <button id="pro-revoke-btn" class="button danger-solid hidden" type="button" data-i18n="revokePro">Revoke manual grant</button>
      </div>
      <p id="pro-modal-msg" class="modal-msg" role="status" aria-live="polite"></p>
      <h3 class="audit-title" data-i18n="auditTitle">Recent admin actions</h3>
      <ol id="pro-audit-list" class="audit-list"></ol>
    </div>
  </div>

  <div id="reset-pw-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="reset-pw-title">
    <div class="modal-card">
      <div class="modal-head">
        <h2 id="reset-pw-title" data-i18n="resetModalTitle">Reset password</h2>
        <button id="reset-pw-close" class="button compact" type="button" data-i18n="close">Close</button>
      </div>
      <div id="reset-pw-summary" class="modal-summary"></div>
      <form id="reset-pw-form">
        <div class="form-grid">
          <div class="form-field">
            <label for="reset-pw-input" data-i18n="resetPwLabel">New password (optional)</label>
            <input id="reset-pw-input" type="text" maxlength="128" autocomplete="new-password" />
            <p class="field-hint" data-i18n="resetPwHint">Leave blank to auto-generate a 16-character random password, or enter 8–128 characters.</p>
          </div>
          <label class="check-field" for="reset-pw-revoke">
            <input id="reset-pw-revoke" type="checkbox" checked />
            <span data-i18n="resetRevokeLabel">Revoke active sessions for this user</span>
          </label>
        </div>
        <div class="modal-actions">
          <button id="reset-pw-submit" class="button primary" type="submit" data-i18n="resetSubmit">Reset password</button>
        </div>
      </form>
      <p id="reset-pw-msg" class="modal-msg" role="status" aria-live="polite"></p>
      <div id="reset-pw-result" class="pw-result hidden" aria-live="polite">
        <p class="pw-result-title" data-i18n="resetResultTitle">New password (shown once)</p>
        <div class="pw-output-row">
          <input id="reset-pw-output" type="text" readonly />
          <button id="reset-pw-copy" class="button primary" type="button" data-i18n="copyPassword">Copy password</button>
        </div>
        <p id="reset-pw-copy-status" class="pw-result-note" role="status"></p>
        <p class="pw-result-note" data-i18n="resetResultHint">Share this password securely with the user and remind them to change it on the Account page.</p>
      </div>
    </div>
  </div>

  <script>
    ${SHARED_TOPBAR_SCRIPT}
    (function() {
      var state = {
        lang: window.PicoShareNav.getLang(),
        search: "",
        plan: "all",
        sort: "newest",
        offset: 0,
        limit: 20,
        total: 0,
        users: [],
        summary: null,
        deleting: false,
        activeGrantData: null,
        activeResetUser: null,
        activeResetResult: null,
        resetCopyStatus: ""
      };

      var I18N = {
        en: {
          docTitle: "PicoShare · User management",
          account: "Account",
          crumb: "User management",
          title: "User management",
          subtitle: "Search registered users, manage Pro access, inspect files, and remove accounts.",
          backAccount: "← Back to account",
          statUsers: "Registered users",
          statPro: "Pro accounts",
          statStorage: "Total storage",
          statItems: "Files & notes",
          statFreeSub: "{count} Free accounts",
          statProSub: "Paid & admin granted",
          statFilesSub: "{files} files · {clips} notes",
          directory: "User directory",
          searchPlaceholder: "Search by email or name",
          filterAll: "All plans",
          filterPro: "Pro only",
          filterFree: "Free only",
          sortNewest: "Newest first",
          sortStorage: "Most storage",
          sortFiles: "Most files",
          searchBtn: "Search",
          colUser: "User",
          colRole: "Role",
          colPlan: "Plan & status",
          colUsage: "Usage",
          colJoined: "Joined",
          roleMember: "Member",
          planFree: "FREE",
          planPro: "PRO",
          statusActive: "Active",
          statusAdminGranted: "Admin granted",
          statusTrialing: "Trialing",
          statusPastDue: "Past due",
          statusCanceling: "Canceling",
          statusCanceled: "Canceled",
          statusFree: "Free",
          statusExpired: "Expired",
          usageDetail: "{files} files · {clips} notes",
          viewFiles: "Files",
          managePro: "Manage Pro",
          resetPassword: "Reset Password",
          deleteAccount: "Delete",
          resetModalTitle: "Reset user password",
          resetPwLabel: "New password (optional)",
          resetPwPlaceholder: "Leave blank to auto-generate a 16-char password",
          resetPwHint: "Leave blank to auto-generate a 16-character random password, or enter 8–128 characters.",
          resetRevokeLabel: "Revoke active sessions for this user",
          resetSubmit: "Reset Password",
          resetSubmitting: "Resetting…",
          resetResultTitle: "New password (shown once)",
          copyPassword: "Copy Password",
          passwordCopied: "Password copied to clipboard.",
          passwordCopyFailed: "Could not copy automatically. Select the password and copy it manually.",
          resetResultHint: "Share this password securely with the user and remind them to change it on the Account page.",
          resetSuccess: "Password reset for {email}.",
          resetSuccessRevoked: "Password reset for {email}. Revoked {count} active session(s).",
          errPwLength: "Password must be between 8 and 128 characters.",
          errProtectedReset: "Protected superadmin accounts cannot be modified here.",
          empty: "No matching users found.",
          loading: "Loading users…",
          previous: "Previous",
          next: "Next",
          pageLine: "{start}–{end} of {total}",
          defaultUser: "PicoShare user",
          proModalTitle: "Manage Pro access",
          close: "Close",
          durationLabel: "Duration",
          durPermanent: "Permanent",
          dur30: "30 days",
          dur90: "90 days",
          dur365: "365 days",
          noteLabel: "Internal note (optional)",
          notePlaceholder: "Reason for this grant",
          grantPro: "Grant Pro",
          revokePro: "Revoke manual grant",
          auditTitle: "Recent admin actions",
          auditEmpty: "No manual Pro actions yet.",
          auditGrant: "Granted Pro",
          auditRevoke: "Revoked manual Pro",
          manualNone: "No manual Pro grant is on record.",
          manualActive: "Manual Pro access is active.",
          manualExpired: "Manual Pro grant has expired.",
          manualRevoked: "Manual Pro grant was revoked.",
          expiresLabel: "Ends",
          confirmGrant: "Grant Pro to {email} without a transaction?",
          confirmRevoke: "Revoke the manual Pro grant for {email}?",
          grantSuccess: "Pro was granted to {email}.",
          revokeSuccess: "Manual Pro grant for {email} was revoked.",
          deletePrompt: "Type {email} to confirm deleting this account:",
          deleteMismatch: "The typed email does not match exactly.",
          deleteConfirm: "Delete account {email} and all of its files and notes? This cannot be undone.",
          deleteProgress: "Deleting account data in batches… please keep this page open.",
          deleteDone: "Deleted account {email}.",
          requestFailed: "Request failed",
          errSubActive: "This subscription is still active. Cancel it and wait until it ends before deletion.",
          errCleanupPending: "Account cleanup was interrupted. Retry deletion to resume it.",
          errProtected: "Protected superadmin accounts cannot be deleted.",
          errSelfDelete: "You cannot delete your own account.",
          errOrigin: "Request origin is not allowed."
        },
        zh: {
          docTitle: "PicoShare · 用户管理",
          account: "账户与订阅",
          crumb: "用户管理",
          title: "用户管理",
          subtitle: "搜索已注册用户、管理 Pro 权限、查看用户文件及清理账号数据。",
          backAccount: "← 返回账户页",
          statUsers: "注册用户",
          statPro: "专业版账号",
          statStorage: "总占用空间",
          statItems: "文件与云便签",
          statFreeSub: "{count} 个免费版账号",
          statProSub: "含付费订阅与超管开通",
          statFilesSub: "{files} 个文件 · {clips} 条便签",
          directory: "用户列表",
          searchPlaceholder: "按邮箱或姓名搜索",
          filterAll: "全部套餐",
          filterPro: "仅专业版",
          filterFree: "仅免费版",
          sortNewest: "最新注册",
          sortStorage: "按存储降序",
          sortFiles: "按文件数降序",
          searchBtn: "搜索",
          colUser: "用户",
          colRole: "角色",
          colPlan: "套餐与状态",
          colUsage: "资源用量",
          colJoined: "注册时间",
          roleMember: "普通用户",
          planFree: "免费版",
          planPro: "专业版",
          statusActive: "有效",
          statusAdminGranted: "超管开通",
          statusTrialing: "试用中",
          statusPastDue: "待付款",
          statusCanceling: "到期取消",
          statusCanceled: "已取消",
          statusFree: "免费",
          statusExpired: "已过期",
          usageDetail: "{files} 个文件 · {clips} 条便签",
          viewFiles: "查看文件",
          managePro: "Pro 权限",
          resetPassword: "重置密码",
          deleteAccount: "删除账号",
          resetModalTitle: "重置用户密码",
          resetPwLabel: "新密码（可选）",
          resetPwPlaceholder: "留空则自动生成 16 位强随机密码",
          resetPwHint: "留空将自动生成 16 位随机密码，或手动输入 8–128 位自定义密码。",
          resetRevokeLabel: "同时注销该用户现有登录会话",
          resetSubmit: "确认重置密码",
          resetSubmitting: "正在重置…",
          resetResultTitle: "新密码（仅显示一次）",
          copyPassword: "复制密码",
          passwordCopied: "密码已复制到剪贴板。",
          passwordCopyFailed: "无法自动复制，请手动选中密码并复制。",
          resetResultHint: "请通过安全渠道发送给用户，并提醒其尽快在「账户与订阅」页修改密码。",
          resetSuccess: "已重置 {email} 的密码。",
          resetSuccessRevoked: "已重置 {email} 的密码，并注销 {count} 个活跃会话。",
          errPwLength: "密码长度须为 8–128 位。",
          errProtectedReset: "受保护的超管账号无法在此重置密码。",
          empty: "没有匹配的用户。",
          loading: "正在加载用户…",
          previous: "上一页",
          next: "下一页",
          pageLine: "第 {start}–{end} 条，共 {total} 条",
          defaultUser: "PicoShare 用户",
          proModalTitle: "管理 Pro 权限",
          close: "关闭",
          durationLabel: "开通期限",
          durPermanent: "永久",
          dur30: "30 天",
          dur90: "90 天",
          dur365: "365 天",
          noteLabel: "内部备注（可选）",
          notePlaceholder: "填写开通原因",
          grantPro: "开通 Pro",
          revokePro: "撤销手动开通",
          auditTitle: "最近超管操作",
          auditEmpty: "暂无手动 Pro 操作记录。",
          auditGrant: "开通 Pro",
          auditRevoke: "撤销手动 Pro",
          manualNone: "当前没有手动开通 Pro 记录。",
          manualActive: "手动 Pro 权限生效中。",
          manualExpired: "手动 Pro 权限已过期。",
          manualRevoked: "手动 Pro 权限已撤销。",
          expiresLabel: "到期",
          confirmGrant: "确认为 {email} 手动开通 Pro？",
          confirmRevoke: "确认撤销 {email} 的手动 Pro 权限？",
          grantSuccess: "已为 {email} 开通 Pro。",
          revokeSuccess: "已撤销 {email} 的手动 Pro 权限。",
          deletePrompt: "请输入 {email} 以确认删除该账号：",
          deleteMismatch: "输入的邮箱不完全匹配。",
          deleteConfirm: "确定删除账号 {email} 及其全部文件与云便签？此操作不可恢复。",
          deleteProgress: "正在分批清理账号数据，请保持页面打开……",
          deleteDone: "账号 {email} 已删除。",
          requestFailed: "请求失败",
          errSubActive: "该账号的付费订阅仍有效，请先取消并等待结束后再删除。",
          errCleanupPending: "账号清理中断，请重试删除以继续。",
          errProtected: "受保护的超管账号不能删除。",
          errSelfDelete: "不能删除当前登录账号。",
          errOrigin: "请求来源不被允许。"
        }
      };

      var $ = function(id) { return document.getElementById(id); };
      function t(key) { return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key; }
      function locale() { return state.lang === "zh" ? "zh-CN" : "en-US"; }
      function fmt(tpl, map) {
        return Object.keys(map).reduce(function(acc, k) { return acc.replace("{" + k + "}", String(map[k])); }, tpl);
      }
      function bytes(n) {
        var v = Number(n || 0), units = ["B", "KiB", "MiB", "GiB", "TiB"], i = 0;
        while (v >= 1024 && i < units.length - 1) { v /= 1024; i += 1; }
        return v.toFixed(i ? 1 : 0) + " " + units[i];
      }
      function formatDate(iso) {
        var d = new Date(iso);
        return Number.isNaN(d.getTime()) ? String(iso || "—") : d.toLocaleDateString(locale(), { year: "numeric", month: "short", day: "numeric" });
      }
      function formatDateTime(iso) {
        var d = new Date(iso);
        return Number.isNaN(d.getTime()) ? String(iso || "—") : d.toLocaleString(locale());
      }
      function localizeError(raw) {
        var msg = String(raw || "");
        if (msg === "subscription_active") return t("errSubActive");
        if (msg === "account_cleanup_pending") return t("errCleanupPending");
        if (msg.indexOf("Protected superadmin accounts cannot be modified") === 0) return t("errProtectedReset");
        if (msg.indexOf("Protected superadmin") === 0) return t("errProtected");
        if (msg.indexOf("Password must be between 8 and 128") === 0) return t("errPwLength");
        if (msg.indexOf("cannot delete your own") >= 0) return t("errSelfDelete");
        if (msg.indexOf("Request origin is not allowed") === 0) return t("errOrigin");
        return msg || t("requestFailed");
      }
      function setMessage(text, ok) {
        var el = $("message");
        el.textContent = text || "";
        el.classList.toggle("ok", Boolean(ok));
      }
      function setModalMessage(text, ok) {
        var el = $("pro-modal-msg");
        el.textContent = text || "";
        el.classList.toggle("ok", Boolean(ok));
      }
      function planLabel(plan) {
        return String(plan || "").toLowerCase() === "pro" ? t("planPro") : t("planFree");
      }
      function statusLabel(status) {
        var map = {
          active: "statusActive",
          admin_granted: "statusAdminGranted",
          trialing: "statusTrialing",
          past_due: "statusPastDue",
          canceling: "statusCanceling",
          canceled: "statusCanceled",
          cancelled: "statusCanceled",
          free: "statusFree",
          expired: "statusExpired"
        };
        var k = map[String(status || "").toLowerCase()];
        return k ? t(k) : String(status || "");
      }
      async function request(url, options) {
        var res = await fetch(url, Object.assign({ credentials: "same-origin" }, options || {}));
        var data = await res.json().catch(function() { return {}; });
        if (!res.ok) throw new Error(data.message || data.error || (t("requestFailed") + " (" + res.status + ")"));
        return data;
      }

      function renderStats() {
        var s = state.summary || {
          totalUsers: state.total,
          proUsers: state.users.filter(function(u) { return u.plan === "pro"; }).length,
          freeUsers: state.users.filter(function(u) { return u.plan !== "pro"; }).length,
          totalStorageBytes: state.users.reduce(function(sum, u) { return sum + Number(u.storageBytes || 0); }, 0),
          totalFiles: state.users.reduce(function(sum, u) { return sum + Number(u.fileCount || 0); }, 0),
          totalClips: state.users.reduce(function(sum, u) { return sum + Number(u.clipCount || 0); }, 0)
        };
        $("stat-users").textContent = Number(s.totalUsers || 0).toLocaleString(locale());
        $("stat-users-sub").textContent = fmt(t("statFreeSub"), { count: Number(s.freeUsers || 0).toLocaleString(locale()) });
        $("stat-pro").textContent = Number(s.proUsers || 0).toLocaleString(locale());
        $("stat-pro-sub").textContent = t("statProSub");
        $("stat-storage").textContent = bytes(s.totalStorageBytes || 0);
        $("stat-items").textContent = (Number(s.totalFiles || 0) + Number(s.totalClips || 0)).toLocaleString(locale());
        $("stat-items-sub").textContent = fmt(t("statFilesSub"), {
          files: Number(s.totalFiles || 0).toLocaleString(locale()),
          clips: Number(s.totalClips || 0).toLocaleString(locale())
        });
      }

      function renderTable() {
        var tbody = $("users-body");
        tbody.replaceChildren();
        state.users.forEach(function(user) {
          var tr = document.createElement("tr");

          var userTd = document.createElement("td");
          var cell = document.createElement("div"); cell.className = "user-cell";
          var avatar = document.createElement("div"); avatar.className = "avatar";
          avatar.textContent = (user.name || user.email || "U").trim().charAt(0).toUpperCase();
          var copy = document.createElement("div"); copy.className = "user-copy";
          var name = document.createElement("div"); name.className = "user-name"; name.textContent = user.name || t("defaultUser"); name.title = user.id || "";
          var email = document.createElement("div"); email.className = "user-email"; email.textContent = user.email || ""; email.title = user.email || "";
          copy.append(name, email);
          cell.append(avatar, copy);
          userTd.appendChild(cell);

          var roleTd = document.createElement("td"); roleTd.dataset.label = t("colRole");
          var roleBadge = document.createElement("span"); roleBadge.className = "badge role"; roleBadge.textContent = t("roleMember");
          roleTd.appendChild(roleBadge);

          var planTd = document.createElement("td"); planTd.dataset.label = t("colPlan");
          var isPro = String(user.plan || "").toLowerCase() === "pro";
          var planBadge = document.createElement("span");
          planBadge.className = "badge " + (isPro ? "pro" : "free");
          planBadge.textContent = planLabel(user.plan) + " · " + statusLabel(user.status);
          planTd.appendChild(planBadge);

          var usageTd = document.createElement("td"); usageTd.dataset.label = t("colUsage");
          var usageMain = document.createElement("div"); usageMain.className = "usage-main"; usageMain.textContent = bytes(user.storageBytes);
          var usageSub = document.createElement("div"); usageSub.className = "usage-sub";
          usageSub.textContent = fmt(t("usageDetail"), {
            files: Number(user.fileCount || 0).toLocaleString(locale()),
            clips: Number(user.clipCount || 0).toLocaleString(locale())
          });
          usageTd.append(usageMain, usageSub);

          var joinedTd = document.createElement("td"); joinedTd.dataset.label = t("colJoined"); joinedTd.className = "muted";
          joinedTd.textContent = formatDate(user.createdAt);

          var actionTd = document.createElement("td");
          var actions = document.createElement("div"); actions.className = "row-actions";
          var filesLink = document.createElement("a");
          filesLink.className = "button compact";
          filesLink.href = "/admin/user-files?user=" + encodeURIComponent(user.id);
          filesLink.textContent = t("viewFiles") + " (" + Number(user.fileCount || 0) + ")";
          var proBtn = document.createElement("button");
          proBtn.type = "button";
          proBtn.className = "button compact";
          proBtn.textContent = t("managePro");
          proBtn.addEventListener("click", function() { openProModal(user); });
          var resetBtn = document.createElement("button");
          resetBtn.type = "button";
          resetBtn.className = "button compact";
          resetBtn.textContent = t("resetPassword");
          resetBtn.addEventListener("click", function() { openResetPwModal(user); });
          var delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "button compact danger";
          delBtn.textContent = t("deleteAccount");
          delBtn.addEventListener("click", function() { deleteUser(user); });
          actions.append(filesLink, proBtn, resetBtn, delBtn);
          actionTd.appendChild(actions);

          tr.append(userTd, roleTd, planTd, usageTd, joinedTd, actionTd);
          tbody.appendChild(tr);
        });

        var empty = state.users.length === 0;
        $("empty").hidden = !empty;
        tbody.hidden = empty;
        var start = state.total ? state.offset + 1 : 0;
        var end = Math.min(state.offset + state.limit, state.total);
        $("page-info").textContent = state.total ? fmt(t("pageLine"), { start: start, end: end, total: state.total }) : t("empty");
        $("prev").disabled = state.offset <= 0;
        $("next").disabled = state.offset + state.limit >= state.total;
      }

      function renderProModal() {
        var data = state.activeGrantData;
        if (!data || !data.user) return;
        $("pro-modal-summary").textContent = (data.user.name || t("defaultUser")) + " · " + data.user.email + " · " + planLabel(data.plan) + " (" + statusLabel(data.status) + ")";
        var grant = data.manualGrant;
        var info = t("manualNone");
        if (grant) {
          info = grant.active ? t("manualActive") : grant.status === "revoked" ? t("manualRevoked") : t("manualExpired");
          if (grant.expiresAt) info += " · " + t("expiresLabel") + ": " + formatDateTime(grant.expiresAt);
          else if (grant.active) info += " · " + t("durPermanent");
          if (grant.note) info += " · " + grant.note;
        }
        $("pro-grant-status").textContent = info;
        $("pro-revoke-btn").classList.toggle("hidden", !grant || !grant.active);
        var list = $("pro-audit-list");
        list.replaceChildren();
        var items = data.audit || [];
        if (!items.length) {
          var emptyLi = document.createElement("li");
          emptyLi.textContent = t("auditEmpty");
          list.appendChild(emptyLi);
        } else {
          items.forEach(function(item) {
            var li = document.createElement("li");
            var line = t(item.action === "grant_pro" ? "auditGrant" : "auditRevoke") + " · " + formatDateTime(item.created_at) + " · " + item.actor_email;
            if (item.expires_at) line += " · " + formatDate(item.expires_at);
            if (item.note) line += " · " + item.note;
            li.textContent = line;
            list.appendChild(li);
          });
        }
      }

      function applyTranslations() {
        document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
        document.title = t("docTitle");
        window.PicoShareNav.apply(state.lang);
        document.querySelectorAll("[data-i18n]").forEach(function(el) {
          el.textContent = t(el.getAttribute("data-i18n"));
        });
        $("search").placeholder = t("searchPlaceholder");
        $("pro-note").placeholder = t("notePlaceholder");
        $("reset-pw-input").placeholder = t("resetPwPlaceholder");
        renderStats();
        renderTable();
        if (state.activeGrantData) renderProModal();
        if (state.activeResetUser) renderResetPwModal();
      }

      async function loadUsers(resetOffset) {
        if (resetOffset) state.offset = 0;
        state.search = $("search").value.trim();
        state.plan = $("plan-filter").value;
        state.sort = $("sort-select").value;
        setMessage(t("loading"), false);
        try {
          var qs = "?search=" + encodeURIComponent(state.search)
            + "&plan=" + encodeURIComponent(state.plan)
            + "&sort=" + encodeURIComponent(state.sort)
            + "&limit=" + state.limit
            + "&offset=" + state.offset;
          var result = await request("/api/admin/users" + qs);
          state.users = result.users || [];
          state.total = Number(result.total || 0);
          state.limit = Number(result.limit || state.limit);
          state.offset = Number(result.offset || 0);
          state.summary = result.summary || null;
          setMessage("", false);
          renderStats();
          renderTable();
        } catch (err) {
          setMessage(localizeError(err && err.message), false);
        }
      }

      async function openProModal(user) {
        $("pro-modal").classList.remove("hidden");
        $("pro-note").value = "";
        setModalMessage("", false);
        $("pro-modal-summary").textContent = (user.name || t("defaultUser")) + " · " + user.email;
        $("pro-grant-status").textContent = t("loading");
        $("pro-audit-list").replaceChildren();
        try {
          state.activeGrantData = await request("/api/admin/pro-grant?email=" + encodeURIComponent(user.email));
          renderProModal();
        } catch (err) {
          setModalMessage(localizeError(err && err.message), false);
        }
      }

      function closeProModal() {
        $("pro-modal").classList.add("hidden");
        state.activeGrantData = null;
      }

      function setResetModalMessage(text, ok) {
        var el = $("reset-pw-msg");
        el.textContent = text || "";
        el.classList.toggle("ok", Boolean(ok));
      }

      function renderResetPwModal() {
        var user = state.activeResetUser;
        if (!user) return;
        $("reset-pw-summary").textContent = (user.name || t("defaultUser")) + " · " + user.email;
        var res = state.activeResetResult;
        $("reset-pw-result").classList.toggle("hidden", !res);
        if (res) {
          $("reset-pw-output").value = res.password || "";
          $("reset-pw-copy-status").textContent = state.resetCopyStatus ? t(state.resetCopyStatus) : "";
        }
      }

      function openResetPwModal(user) {
        state.activeResetUser = user;
        state.activeResetResult = null;
        state.resetCopyStatus = "";
        $("reset-pw-input").value = "";
        $("reset-pw-revoke").checked = true;
        $("reset-pw-output").value = "";
        $("reset-pw-copy-status").textContent = "";
        setResetModalMessage("", false);
        renderResetPwModal();
        $("reset-pw-modal").classList.remove("hidden");
      }

      function closeResetPwModal() {
        $("reset-pw-modal").classList.add("hidden");
        $("reset-pw-input").value = "";
        $("reset-pw-output").value = "";
        state.activeResetUser = null;
        state.activeResetResult = null;
        state.resetCopyStatus = "";
      }

      async function submitResetPassword(event) {
        event.preventDefault();
        var user = state.activeResetUser;
        if (!user || !user.id) return;
        var rawPassword = $("reset-pw-input").value;
        if (rawPassword.length > 0 && (rawPassword.length < 8 || rawPassword.length > 128)) {
          setResetModalMessage(t("errPwLength"), false);
          return;
        }
        var btn = $("reset-pw-submit");
        btn.disabled = true;
        btn.textContent = t("resetSubmitting");
        setResetModalMessage("", false);
        try {
          var payload = { revokeSessions: $("reset-pw-revoke").checked };
          if (rawPassword.length > 0) payload.newPassword = rawPassword;
          var result = await request("/api/admin/users/" + encodeURIComponent(user.id) + "/reset-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          state.activeResetResult = result;
          state.resetCopyStatus = "";
          $("reset-pw-input").value = "";
          renderResetPwModal();
          var msg = result.sessionsRevoked > 0
            ? fmt(t("resetSuccessRevoked"), { email: user.email, count: result.sessionsRevoked })
            : fmt(t("resetSuccess"), { email: user.email });
          setResetModalMessage(msg, true);
        } catch (err) {
          setResetModalMessage(localizeError(err && err.message), false);
        } finally {
          btn.disabled = false;
          btn.textContent = t("resetSubmit");
        }
      }

      async function copyResetPassword() {
        var pw = (state.activeResetResult && state.activeResetResult.password) || "";
        if (!pw) return;
        var copied = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(pw);
            copied = true;
          }
        } catch (_) {}
        if (!copied) {
          var input = $("reset-pw-output");
          input.focus();
          input.select();
          try { copied = document.execCommand("copy"); } catch (_) {}
        }
        state.resetCopyStatus = copied ? "passwordCopied" : "passwordCopyFailed";
        renderResetPwModal();
      }

      async function grantPro() {
        var data = state.activeGrantData;
        if (!data || !data.user) return;
        var email = data.user.email;
        if (!confirm(fmt(t("confirmGrant"), { email: email }))) return;
        $("pro-grant-btn").disabled = true;
        setModalMessage("", false);
        try {
          var duration = $("pro-duration").value;
          await request("/api/admin/pro-grant", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: email,
              durationDays: duration === "permanent" ? null : Number(duration),
              note: $("pro-note").value
            })
          });
          state.activeGrantData = await request("/api/admin/pro-grant?email=" + encodeURIComponent(email));
          renderProModal();
          setModalMessage(fmt(t("grantSuccess"), { email: email }), true);
          await loadUsers(false);
        } catch (err) {
          setModalMessage(localizeError(err && err.message), false);
        } finally {
          $("pro-grant-btn").disabled = false;
        }
      }

      async function revokePro() {
        var data = state.activeGrantData;
        if (!data || !data.user) return;
        var email = data.user.email;
        if (!confirm(fmt(t("confirmRevoke"), { email: email }))) return;
        $("pro-revoke-btn").disabled = true;
        setModalMessage("", false);
        try {
          await request("/api/admin/pro-grant", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email })
          });
          state.activeGrantData = await request("/api/admin/pro-grant?email=" + encodeURIComponent(email));
          renderProModal();
          setModalMessage(fmt(t("revokeSuccess"), { email: email }), true);
          await loadUsers(false);
        } catch (err) {
          setModalMessage(localizeError(err && err.message), false);
        } finally {
          $("pro-revoke-btn").disabled = false;
        }
      }

      async function deleteUser(user) {
        if (state.deleting || !user || !user.id || !user.email) return;
        var typed = prompt(fmt(t("deletePrompt"), { email: user.email }));
        if (typed === null) return;
        if (typed !== user.email) { setMessage(t("deleteMismatch"), false); return; }
        if (!confirm(fmt(t("deleteConfirm"), { email: user.email }))) return;
        state.deleting = true;
        try {
          var result;
          do {
            result = await request("/api/admin/users/" + encodeURIComponent(user.id), {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ confirmEmail: typed })
            });
            if (result.pending) setMessage(t("deleteProgress"), false);
          } while (result.pending);
          setMessage(fmt(t("deleteDone"), { email: user.email }), true);
          await loadUsers(false);
        } catch (err) {
          setMessage(localizeError(err && err.message), false);
        } finally {
          state.deleting = false;
        }
      }

      $("lang-toggle").addEventListener("click", function() {
        state.lang = state.lang === "en" ? "zh" : "en";
        localStorage.setItem("ps_lang", state.lang);
        applyTranslations();
      });
      $("search-form").addEventListener("submit", function(event) {
        event.preventDefault();
        loadUsers(true);
      });
      $("plan-filter").addEventListener("change", function() { loadUsers(true); });
      $("sort-select").addEventListener("change", function() { loadUsers(true); });
      $("prev").addEventListener("click", function() {
        if (state.offset <= 0) return;
        state.offset = Math.max(0, state.offset - state.limit);
        loadUsers(false);
      });
      $("next").addEventListener("click", function() {
        if (state.offset + state.limit >= state.total) return;
        state.offset += state.limit;
        loadUsers(false);
      });
      $("pro-modal-close").addEventListener("click", closeProModal);
      $("pro-modal").addEventListener("click", function(event) { if (event.target === this) closeProModal(); });
      $("reset-pw-close").addEventListener("click", closeResetPwModal);
      $("reset-pw-modal").addEventListener("click", function(event) { if (event.target === this) closeResetPwModal(); });
      $("reset-pw-form").addEventListener("submit", submitResetPassword);
      $("reset-pw-copy").addEventListener("click", copyResetPassword);
      document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") { closeProModal(); closeResetPwModal(); }
      });
      $("pro-grant-btn").addEventListener("click", grantPro);
      $("pro-revoke-btn").addEventListener("click", revokePro);

      window.PicoShareNav.bind({
        getLang: function() { return state.lang; },
        onExternalLang: function(next) { state.lang = next; applyTranslations(); }
      });
      applyTranslations();
      loadUsers(false);
    })();
  </script>
</body>
</html>`;
}
