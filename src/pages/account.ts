import { renderSharedTopbar, SHARED_TOPBAR_CSS, SHARED_TOPBAR_SCRIPT } from "./shared-shell";

export function accountPage(googleLoginEnabled: boolean): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <title id="page-title">PicoShare Account</title>
  <style>
    * { box-sizing: border-box; }
    ${SHARED_TOPBAR_CSS}
    body { margin: 0; padding: 0; color: var(--ps-ink); background: var(--ps-bg); font-family: var(--ps-font-sans); font-size: var(--ps-text-base); line-height: var(--ps-leading-base); }
    main { max-width: var(--ps-container-max); margin: 0 auto; padding: 12px 24px 48px; }
    h1, h2, h3 { color: var(--ps-ink); letter-spacing: -.025em; }
    h1 { margin: 8px 0 18px; font-size: var(--ps-text-title); font-weight: 650; line-height: var(--ps-leading-tight); letter-spacing: -.03em; }
    h2 { margin: 0 0 12px; font-size: var(--ps-text-section); font-weight: 620; line-height: 1.3; }
    h3 { margin: 0 0 10px; font-size: var(--ps-text-sub); font-weight: 600; line-height: 1.35; }
    .card { margin: var(--ps-card-gap) 0; padding: var(--ps-card-padding); border: 1px solid var(--ps-border); border-radius: var(--ps-radius-card); background: var(--ps-surface); }
    .card p { margin: 6px 0; }
    .row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    button, input, select { font-family: var(--ps-font-sans); font-size: var(--ps-text-btn); line-height: 1.4; padding: 8px 13px; border: 1px solid var(--ps-border-input); border-radius: var(--ps-radius-sm); background: var(--ps-surface); color: var(--ps-ink); }
    input:focus, select:focus { outline: 0; border-color: var(--ps-blue); box-shadow: var(--ps-focus-ring); }
    button { cursor: pointer; color: var(--ps-blue); border: 1px solid transparent; background: var(--ps-blue-soft); font-weight: 600; transition: background-color .18s ease, color .18s ease; }
    button:hover:not(:disabled) { color: var(--ps-blue-text-hover); background: var(--ps-blue-soft-hover); }
    button:disabled { cursor: not-allowed; opacity: .5; }
    button.danger { color: #fff; background: var(--ps-danger); }
    button.danger:hover:not(:disabled) { color: #fff; background: var(--ps-danger-hover); }
    #email-submit, #buy-monthly, #buy-yearly, #create-key button, #change-password-submit, .admin-entry-link { color: #fff; background: var(--ps-blue); }
    #email-submit:hover:not(:disabled), #buy-monthly:hover:not(:disabled), #buy-yearly:hover:not(:disabled), #create-key button:hover:not(:disabled), #change-password-submit:hover:not(:disabled), .admin-entry-link:hover { background: var(--ps-blue-hover); color: #fff; }
    .admin-entry-link { display: inline-flex; min-height: 38px; align-items: center; justify-content: center; gap: 6px; padding: 8px 15px; border-radius: var(--ps-radius-sm); font-size: var(--ps-text-btn); font-weight: 600; text-decoration: none; white-space: nowrap; transition: background-color .18s ease; }
    .admin-console-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .muted { color: var(--ps-muted); font-size: var(--ps-text-sm); }
    .hidden { display: none !important; }
    .key { padding: 10px 12px; margin: 8px 0; border-radius: var(--ps-radius-sm); background: var(--ps-blue-soft); font-size: var(--ps-text-sm); overflow-wrap: anywhere; justify-content: space-between; }
    .key-output { display: flex; gap: 10px; align-items: flex-start; flex-wrap: wrap; }
    .key-output code { flex: 1 1 320px; min-width: 0; padding: 10px; border: 1px solid var(--ps-border); border-radius: var(--ps-radius-sm); background: var(--ps-surface); font-family: var(--ps-font-mono); font-size: var(--ps-text-sm); overflow-wrap: anywhere; user-select: all; }
    code { font-family: var(--ps-font-mono); font-size: var(--ps-text-sm); }
    #opcpay-qr-panel { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 20px; background: rgba(0,0,0,.55); }
    #opcpay-qr-card { width: min(100%, 380px); padding: 24px; border-radius: 14px; background: #fff; color: #111; text-align: center; }
    #opcpay-qr-image { display: block; width: 240px; height: 240px; max-width: 100%; margin: 16px auto; object-fit: contain; }
    #opcpay-qr-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
    #new-key-copy-status { min-height: 1.4em; margin: 6px 0 0; }
    #create-key { display: grid; grid-template-columns: minmax(180px, 1fr) minmax(150px, 190px) auto; gap: 10px; align-items: end; }
    #create-key label { display: block; margin-bottom: 5px; color: #615d59; font-size: var(--ps-text-sm); font-weight: 500; }
    #create-key input, #create-key select { width: 100%; min-width: 0; }
    #email-auth-form { display: grid; gap: 10px; max-width: 480px; }
    #email-auth-form label, #change-password-form label { display: block; margin-bottom: 5px; font-size: var(--ps-text-sm); font-weight: 500; color: #615d59; }
    #email-auth-form input, #change-password-form input[type="password"] { width: 100%; }
    #change-password-form { display: grid; gap: 12px; max-width: 480px; margin-top: 10px; }
    .pw-check-row { display: flex !important; align-items: center; gap: 8px; margin: 2px 0 0 !important; color: #111 !important; font-weight: 400 !important; cursor: pointer; user-select: none; }
    .pw-check-row input[type="checkbox"] { width: 16px; height: 16px; margin: 0; padding: 0; flex: none; accent-color: #0075de; cursor: pointer; }
    #change-password-msg { min-height: 20px; margin: 10px 0 0; color: #f64932; font-size: var(--ps-text-sm); }
    #change-password-msg.ok { color: #18864b; }
    .google-login-row { margin: 16px 0 0; }
    #google-login {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-width: 114px;
      min-height: 40px;
      padding: 0 16px;
      border: 1px solid #e2e2e2;
      border-radius: 10px;
      background: #f7f7f7;
      color: #1f1f1f;
      font-size: var(--ps-text-btn);
      font-weight: 500;
      line-height: 20px;
    }
    #google-login:hover:not(:disabled) { border-color: #d5d5d5; background: #f1f1f1; }
    .google-login-icon { display: block; width: 18px; height: 18px; flex: none; }
    a { color: #0075de; text-decoration: none; }
    #message { min-height: 20px; color: #f64932; font-size: var(--ps-text-sm); }
    @media (max-width: 960px) { main { padding: 12px 16px 40px; } }
    @media (max-width: 720px) {
      input, select { min-width: 0; width: 100%; }
      #create-key { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      main { padding: 10px 14px 36px; }
      h1 { margin: 8px 0 14px; }
      .card { padding: 16px; }
      .row { align-items: stretch; }
      .row > button { min-height: 42px; }
      #buy-monthly, #buy-yearly, #manage-billing, .admin-entry-link { flex: 1 1 100%; }
      #message { overflow-wrap: anywhere; }
    }
  </style>
</head>
<body>
  ${renderSharedTopbar({ active: "account", saasMode: true, showAdminLink: false, showSystemMenu: true, showLogout: true })}
  <main>
    <h1 id="account-title">Account &amp; Subscription</h1>
    <div id="message" role="status"></div>
    <div id="opcpay-qr-panel" class="hidden" role="dialog" aria-modal="true" aria-labelledby="opcpay-qr-title">
      <div id="opcpay-qr-card" class="card">
        <h2 id="opcpay-qr-title">支付宝扫码支付</h2>
        <p id="opcpay-qr-help" class="muted">请使用支付宝扫描二维码完成支付。</p>
        <img id="opcpay-qr-image" alt="支付宝支付二维码" />
        <div id="opcpay-qr-actions"><button id="opcpay-open-alipay" type="button">打开支付宝</button><button id="opcpay-qr-close" type="button">关闭</button></div>
      </div>
    </div>
    <section id="signed-out" class="card hidden">
      <h2 id="auth-title">Sign in or create an account</h2>
      <p id="auth-help" class="muted">Sign in to manage your files, API keys, and subscription.</p>
      <form id="email-auth-form">
        <div id="email-name-field" class="hidden"><label id="email-name-label" for="email-name">Name</label><input id="email-name" name="name" maxlength="80" autocomplete="name" /></div>
        <div><label id="email-address-label" for="email-address">Email</label><input id="email-address" name="email" type="email" required maxlength="254" autocomplete="email" /></div>
        <div><label id="email-password-label" for="email-password">Password</label><input id="email-password" name="password" type="password" required minlength="8" maxlength="128" autocomplete="current-password" /></div>
        <div class="row"><button id="email-submit" type="submit">Sign in with email</button><button id="email-mode-toggle" type="button">Create an account</button></div>
        <p id="email-auth-note" class="muted">Password must be at least 8 characters. Forgot your password? Contact an administrator to reset it.</p>
      </form>
      ${googleLoginEnabled ? '<p class="google-login-row"><button id="google-login" type="button" aria-label="Continue with Google"><svg class="google-login-icon" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.42 37.85 46.98 31.7 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.9 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Google</span></button></p>' : ''}
    </section>
    <div id="signed-in" class="hidden">
      <section class="card"><div class="row" style="justify-content:space-between"><div><strong id="user-name"></strong><div id="user-email" class="muted"></div></div><button id="logout" type="button">Sign out</button></div></section>
      <section class="card">
        <h2 id="plan-title">Plan &amp; Usage</h2>
        <p><span id="current-plan-label">Current plan:</span> <strong id="plan"></strong> (<span id="subscription-status"></span>)</p>
        <p><span id="storage-label">Storage:</span> <span id="storage"></span> · <span id="requests-label">API requests this month:</span> <span id="requests"></span></p>
        <p id="plan-limit-summary" class="muted"></p>
        <p id="period-end" class="muted"></p>
        <div id="waffo-checkout-row" class="row"><button id="buy-monthly" type="button">Subscribe to Pro · $5/month</button><button id="buy-yearly" type="button">Subscribe to Pro · $50/year</button><button id="manage-billing" type="button">Manage subscription</button></div>
        <div id="opcpay-checkout-row" class="row hidden"></div>
        <p id="billing-config-note" class="muted hidden"></p>
      </section>
      <section id="admin-console-panel" class="card hidden">
        <div class="admin-console-row">
          <div>
            <h2 id="admin-console-title" style="margin-bottom:6px">User management</h2>
            <p id="admin-console-help" class="muted" style="margin:0">Search registered users, grant or revoke Pro access, inspect files, and manage accounts on the dedicated admin page.</p>
          </div>
          <a id="admin-console-link" class="admin-entry-link" href="/admin/users">Open User Management →</a>
        </div>
      </section>
      <section class="card">
        <h2 id="api-key-title">API Keys</h2>
        <p id="api-key-note" class="muted">A key is shown in full only once when it is created. Do not put it in a public repository or web page.</p>
        <p class="muted"><span id="api-key-auth-hint">Call APIs with this request header:</span> <code>X-API-Key: YOUR_API_KEY</code> · <a id="api-docs-link" href="/api-docs">API call manual</a></p>
        <form id="create-key">
          <div><label id="key-name-label" for="key-name">Key name</label><input id="key-name" maxlength="32" placeholder="Name, e.g. browser-extension" required /></div>
          <div><label id="key-expiration-label" for="key-expiration">Expiration</label><select id="key-expiration">
            <option id="key-expiration-7" value="604800">7 days</option>
            <option id="key-expiration-30" value="2592000">30 days</option>
            <option id="key-expiration-90" value="7776000" selected>90 days</option>
            <option id="key-expiration-180" value="15552000">180 days</option>
            <option id="key-expiration-365" value="31536000">365 days</option>
            <option id="key-expiration-never" value="">Never expires</option>
          </select></div>
          <button id="create-key-submit" type="submit">Create API key</button>
        </form>
        <div id="new-key" class="key hidden" aria-live="polite">
          <p id="new-key-instructions"></p>
          <div class="key-output"><code id="new-key-value"></code><button id="copy-new-key" type="button">Copy API key</button></div>
          <p id="new-key-expiration" class="muted"></p>
          <p id="new-key-copy-status" class="muted" role="status"></p>
        </div>
        <div id="key-list"></div>
      </section>
      <section id="password-card" class="card">
        <h2 id="password-card-title">Change Password</h2>
        <p id="password-card-note" class="muted">Update your account password. Use 8–128 characters.</p>
        <p id="no-password-note" class="muted hidden">This account currently signs in with Google and has no local password set. Contact an administrator if you need a password configured.</p>
        <form id="change-password-form">
          <div><label id="current-password-label" for="current-password">Current password</label><input id="current-password" type="password" required maxlength="128" autocomplete="current-password" /></div>
          <div><label id="new-password-label" for="new-password">New password</label><input id="new-password" type="password" required minlength="8" maxlength="128" autocomplete="new-password" /></div>
          <div><label id="confirm-password-label" for="confirm-password">Confirm new password</label><input id="confirm-password" type="password" required minlength="8" maxlength="128" autocomplete="new-password" /></div>
          <label class="pw-check-row" for="revoke-other-sessions"><input id="revoke-other-sessions" type="checkbox" checked /><span id="revoke-other-sessions-label">Sign out other devices</span></label>
          <div class="row"><button id="change-password-submit" type="submit">Update password</button></div>
        </form>
        <p id="change-password-msg" role="status" aria-live="polite"></p>
      </section>
    </div>
  </main>
  <script>
    ${SHARED_TOPBAR_SCRIPT}
    (function() {
      var googleEnabled = ${googleLoginEnabled ? "true" : "false"};
      var state = { lang: window.PicoShareNav.getLang() };
      var I18N = {
        en: {
          page_title: "PicoShare Account", account_title: "Account & Subscription",
          auth_title: "Sign in or create an account", auth_help: "Sign in to manage your files, API keys, and subscription.",
          name: "Name", email: "Email", password: "Password", email_sign_in: "Sign in with email", email_sign_up: "Create account",
          switch_to_sign_up: "Create an account", switch_to_sign_in: "Already have an account? Sign in",
          email_auth_note: "Password must be at least 8 characters. Forgot your password? Contact an administrator to reset it.",
          google_continue: "Continue with Google", logout: "Sign out", plan_title: "Plan & Usage", current_plan: "Current plan:",
          plan_free: "FREE", plan_pro: "PRO", opcpay_month: "Pay with Alipay · 1 month · ¥{price}", opcpay_year: "Pay with Alipay · 1 year · ¥{price}", opcpay_unavailable: "Alipay Pro plans are currently unavailable.", opcpay_use_alipay_app: "This Alipay link must be opened on a device with Alipay installed.", opcpay_qr_title: "Pay with Alipay QR code", opcpay_qr_help: "Scan this QR code with Alipay to complete your payment.", opcpay_open_alipay: "Open Alipay", opcpay_qr_close: "Close", opcpay_qr_alt: "Alipay payment QR code", status_active: "Active", status_trialing: "Trialing", status_past_due: "Payment past due",
          status_cancelled: "Cancelled", status_canceled: "Canceled", status_canceling: "Cancels at period end", status_inactive: "Inactive", status_pending: "Pending", status_expired: "Expired", status_free: "Free", status_admin_granted: "Admin granted",
          storage: "Storage:", monthly_requests: "API requests this month:", current_period_end: "Current period ends:",
          limit_summary: "Per file: {file} · retention: {retention} days · Pro file storage: permanent option · notes: {clips} up to {clip_bytes} each · API keys: {keys} · guest links: {guest_links} · API rate: {rate}/min",
          subscribe_monthly: "Subscribe to Pro · $5/month", subscribe_yearly: "Subscribe to Pro · $50/year", manage_subscription: "Manage subscription",
          checkout_unavailable: "Pro checkout is not configured yet. Configure Waffo merchant credentials and Pro subscription product IDs to enable it.", checkout_partial: "Some Pro billing options are not configured yet.", portal_unavailable: "Subscription management is not configured yet.", production_store_not_approved: "This Waffo store has not been approved to accept production payments yet. Complete production payment approval in Waffo, then retry. No payment was created.",
          payment_activating: "Payment returned successfully. Waiting for subscription activation…", subscription_active_message: "Pro is active. Your account limits have been updated.", payment_still_processing: "Payment was received. Pro activation is still processing; refresh this page in a moment.", payment_cancelled: "Checkout was cancelled.", payment_failed_status: "The subscription was not activated. Please try again or contact support.",
          admin_console_title: "User management", admin_console_help: "Search registered users, grant or revoke Pro access, inspect files, and manage accounts on the dedicated admin page.", admin_console_link: "Open User Management →",
          api_key_title: "API Keys", api_key_note: "A key is shown in full only once when it is created. Do not put it in a public repository or web page.",
          api_key_auth_hint: "Call APIs with this request header:", api_docs_link: "API call manual",
          key_name_label: "Key name", key_expiration_label: "Expiration", expires_7: "7 days", expires_30: "30 days", expires_90: "90 days", expires_180: "180 days", expires_365: "365 days", never_expires: "Never expires", expires_on: "Expires", expired: "Expired",
          key_expiration_invalid: "Choose a supported API Key expiration.",
          key_name_placeholder: "Name, e.g. browser-extension", create_api_key: "Create API key", copy_save_key: "Copy and save this key now; it cannot be viewed again:",
          copy_api_key: "Copy API key", api_key_copied: "API key copied.", api_key_copy_failed: "Could not copy automatically. Select the key and copy it manually.",
          unnamed: "Unnamed", revoke: "Revoke", revoke_confirm: "Revoke this API key? Clients using it will stop working immediately.",
          no_api_keys: "No API keys yet.", default_user: "PicoShare user", request_failed: "Request failed",
          email_auth_failed: "Email authentication failed.", google_no_url: "Google sign-in did not return a redirect URL.",
          key_name_required: "An API key name is required.", key_limit_reached: "You have reached the API key limit for this plan.",
          key_id_required: "The API key ID is missing.", checkout_not_configured: "Checkout is not configured for this plan.",
          portal_not_configured: "The billing portal is not configured.", checkout_failed: "Could not create a checkout session.",
          portal_failed: "Could not open the billing portal.", invalid_credentials: "The email or password is incorrect.",
          email_exists: "An account already exists for this email.", invalid_email: "Enter a valid email address.",
          password_card_title: "Change Password", password_card_note: "Update your account password. Use 8–128 characters.",
          no_password_note: "This account currently signs in with Google and has no local password set. Contact an administrator if you need a password configured.",
          current_password_label: "Current password", new_password_label: "New password", confirm_password_label: "Confirm new password",
          revoke_other_sessions_label: "Sign out other devices", update_password: "Update password", updating_password: "Updating…",
          password_updated: "Password updated.", password_updated_revoked: "Password updated. Signed out {count} other session(s).",
          password_mismatch: "The new passwords do not match.", password_length_invalid: "New password must be between 8 and 128 characters.",
          password_same_as_current: "New password must be different from your current password.",
          current_password_required: "Current password is required.", current_password_incorrect: "Current password is incorrect.",
          no_password_set_err: "No password is set for this account. Contact an administrator to set one.",
          origin_not_allowed: "Request origin is not allowed."
        },
        zh: {
          page_title: "PicoShare 账户", account_title: "账户与订阅",
          auth_title: "登录或注册", auth_help: "登录后管理个人文件、API Key 和订阅。", name: "姓名", email: "邮箱", password: "密码",
          email_sign_in: "邮箱登录", email_sign_up: "创建账号", switch_to_sign_up: "注册新账号", switch_to_sign_in: "已有账号？去登录",
          email_auth_note: "密码至少 8 位。注册后自动登录；如忘记密码，请联系管理员为您重置密码。", google_continue: "使用 Google 继续",
          logout: "退出登录", plan_title: "套餐与用量", current_plan: "当前套餐：", plan_free: "免费版", plan_pro: "专业版",
          status_active: "有效", status_trialing: "试用中", status_past_due: "待付款", status_cancelled: "已取消", status_canceled: "已取消",
          status_canceling: "到期后取消", status_inactive: "未启用", status_pending: "待处理", status_expired: "已过期", status_free: "免费", status_admin_granted: "超管开通", storage: "存储：", monthly_requests: "本月 API 请求：",
          current_period_end: "当前周期结束：", limit_summary: "单文件：{file} · 默认保留：{retention} 天，Pro 可选永久保存 · 便签：{clips} 条，每条最多 {clip_bytes} · API Key：{keys} 个 · 访客链接：{guest_links} 个 · API 频率：{rate}/分钟", subscribe_monthly: "订阅 Pro（月付 $5）", subscribe_yearly: "订阅 Pro（年付 $50）", opcpay_month: "支付宝购买 · 1个月 · ¥{price}", opcpay_year: "支付宝购买 · 1年 · ¥{price}", opcpay_unavailable: "支付宝 Pro 套餐暂不可用。", opcpay_use_alipay_app: "该支付宝链接需要在安装了支付宝的设备上打开。", opcpay_qr_title: "支付宝扫码支付", opcpay_qr_help: "请使用支付宝扫描二维码完成支付。", opcpay_open_alipay: "打开支付宝", opcpay_qr_close: "关闭", opcpay_qr_alt: "支付宝支付二维码", manage_subscription: "管理订阅",
          checkout_unavailable: "Pro 结账尚未配置。请配置 Waffo 商户凭据和 Pro 订阅商品 ID 后启用。", checkout_partial: "部分 Pro 订阅周期尚未配置。", portal_unavailable: "订阅管理入口尚未配置。", production_store_not_approved: "当前 Waffo 店铺尚未获准接收生产环境付款。请先在 Waffo 完成生产付款审批，再重试订阅；本次没有创建付款。",
          payment_activating: "支付已返回，正在等待订阅激活……", subscription_active_message: "Pro 已生效，账户额度已更新。", payment_still_processing: "已收到支付结果，Pro 权限仍在处理中，请稍后刷新页面。", payment_cancelled: "已取消结账。", payment_failed_status: "订阅未能激活，请重试或联系支持。",
          admin_console_title: "用户管理", admin_console_help: "前往独立管理页面，搜索注册用户、开通或撤销 Pro 权限、查看用户文件并管理账号。", admin_console_link: "进入用户管理 →",
          api_key_title: "API Key", api_key_note: "Key 仅在创建时完整显示一次。不要把它放在公开仓库或网页代码中。",
          api_key_auth_hint: "调用 API 时请在请求头中传入：", api_docs_link: "查看 API 调用手册",
          key_name_label: "Key 名称", key_expiration_label: "有效期", expires_7: "7 天", expires_30: "30 天", expires_90: "90 天", expires_180: "180 天", expires_365: "365 天", never_expires: "永不过期", expires_on: "到期时间", expired: "已过期",
          key_expiration_invalid: "请选择支持的 API Key 有效期。",
          key_name_placeholder: "名称，例如 browser-extension", create_api_key: "创建 API Key", copy_save_key: "请立即复制并保存，此后无法再次查看：",
          copy_api_key: "复制 API Key", api_key_copied: "API Key 已复制。", api_key_copy_failed: "无法自动复制，请手动选择并复制。",
          unnamed: "未命名", revoke: "撤销", revoke_confirm: "撤销这个 API Key？使用它的客户端会立即失效。",
          no_api_keys: "还没有 API Key。", default_user: "PicoShare 用户", request_failed: "请求失败",
          email_auth_failed: "邮箱登录失败。", google_no_url: "Google 登录没有返回跳转链接。",
          key_name_required: "请填写 API Key 名称。", key_limit_reached: "当前套餐的 API Key 数量已达上限。",
          key_id_required: "缺少 API Key ID。", checkout_not_configured: "当前套餐尚未配置结账。",
          portal_not_configured: "订阅管理入口尚未配置。", checkout_failed: "无法创建订阅结账会话。",
          portal_failed: "无法打开订阅管理页面。", invalid_credentials: "邮箱或密码错误。",
          email_exists: "该邮箱已经注册。", invalid_email: "请输入有效的邮箱地址。",
          password_card_title: "修改密码", password_card_note: "更新当前账号的登录密码，长度须为 8–128 位。",
          no_password_note: "当前账号仅使用 Google 登录，尚未设置本地密码。如需设置密码，请联系管理员为您重置。",
          current_password_label: "当前密码", new_password_label: "新密码", confirm_password_label: "确认新密码",
          revoke_other_sessions_label: "同时退出其他设备的登录会话", update_password: "更新密码", updating_password: "正在更新…",
          password_updated: "密码已更新。", password_updated_revoked: "密码已更新，并已退出其他 {count} 个登录会话。",
          password_mismatch: "两次输入的新密码不一致。", password_length_invalid: "新密码长度须为 8–128 位。",
          password_same_as_current: "新密码不能与当前密码相同。",
          current_password_required: "请输入当前密码。", current_password_incorrect: "当前密码不正确。",
          no_password_set_err: "该账号尚未设置密码，请联系管理员重置。",
          origin_not_allowed: "请求来源不被允许。"
        }
      };
      var $ = function(id) { return document.getElementById(id); };
      var messageEl = $("message"), signedOutEl = $("signed-out"), signedInEl = $("signed-in"), keyListEl = $("key-list");
      var emailMode = "sign-in", currentAccount = null, currentKeys = [], newApiKey = "", newApiKeyExpiresAt = null, newApiKeyCopyStatus = "", currentMessage = "", currentPasswordMsg = "", currentPasswordOk = false;
      function t(key) { var pack = I18N[state.lang] || I18N.en; return pack[key] || I18N.en[key] || key; }
      function localizedError(text) {
        var raw = String(text || "");
        var errors = {
          "API Key name is required": "key_name_required",
          "API Key limit reached for this plan": "key_limit_reached",
          "API Key id is required": "key_id_required",
          "Invalid API Key expiration": "key_expiration_invalid",
          "Waffo checkout is not configured for this plan": "checkout_not_configured",
          "Waffo customer portal is not configured": "portal_not_configured",
          "Invalid email or password": "invalid_credentials",
          "User already exists. Use another email.": "email_exists",
          "Invalid email": "invalid_email",
          "Current password is required": "current_password_required",
          "Current password is incorrect": "current_password_incorrect",
          "New password must be between 8 and 128 characters": "password_length_invalid",
          "No password is set for this account": "no_password_set_err",
          "Request origin is not allowed": "origin_not_allowed",
          "Email authentication failed.": "email_auth_failed",
          "邮箱登录失败。": "email_auth_failed",
          "Google sign-in did not return a redirect URL.": "google_no_url",
          "Google 登录没有返回跳转链接。": "google_no_url"
        };
        if (errors[raw]) return t(errors[raw]);
        if (/store is not approved for production payments/i.test(raw)) return t("production_store_not_approved");
        if (raw.indexOf("Could not create checkout:") === 0) return raw.slice("Could not create checkout:".length).trim() || t("checkout_failed");
        if (raw.indexOf("Could not create billing portal link:") === 0) return t("portal_failed");
        if (/^Request failed \\(\\d+\\)$/.test(raw)) return t("request_failed") + raw.match(/\\(\\d+\\)/)[0];
        return raw;
      }
      function message(text) { currentMessage = String(text || ""); messageEl.textContent = localizedError(currentMessage); }
      function passwordMessage(text, ok) {
        currentPasswordMsg = String(text || "");
        currentPasswordOk = Boolean(ok);
        var el = $("change-password-msg");
        el.textContent = currentPasswordMsg ? localizedError(currentPasswordMsg) : "";
        el.classList.toggle("ok", currentPasswordOk);
      }
      function renderNewKey() {
        var element = $("new-key");
        if (!newApiKey) { element.classList.add("hidden"); return; }
        var expiration = newApiKeyExpiresAt ? t("expires_on") + ": " + dateText(newApiKeyExpiresAt, true) : t("never_expires");
        $("new-key-instructions").textContent = t("copy_save_key");
        $("new-key-value").textContent = newApiKey;
        $("copy-new-key").textContent = t("copy_api_key");
        $("new-key-expiration").textContent = expiration;
        $("new-key-copy-status").textContent = newApiKeyCopyStatus ? t(newApiKeyCopyStatus) : "";
        element.classList.remove("hidden");
      }
      async function copyNewApiKey() {
        var copied = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(newApiKey);
            copied = true;
          }
        } catch (_) {}
        if (!copied) {
          var temporary = document.createElement("textarea");
          temporary.value = newApiKey;
          temporary.setAttribute("readonly", "");
          temporary.style.position = "fixed";
          temporary.style.opacity = "0";
          document.body.appendChild(temporary);
          temporary.select();
          try { copied = document.execCommand("copy"); } catch (_) {}
          temporary.remove();
        }
        newApiKeyCopyStatus = copied ? "api_key_copied" : "api_key_copy_failed";
        renderNewKey();
      }
      function locale() { return state.lang === "zh" ? "zh-CN" : "en-US"; }
      function dateText(value, dateOnly) {
        var date = new Date(value);
        if (Number.isNaN(date.getTime())) return String(value || "");
        return date.toLocaleString(locale(), dateOnly ? { year: "numeric", month: "short", day: "numeric" } : undefined);
      }
      function planText(plan) {
        var value = String(plan || "").toLowerCase();
        return value === "free" ? t("plan_free") : value === "pro" ? t("plan_pro") : String(plan || "").toUpperCase();
      }
      function statusText(status) {
        var keys = { active: "status_active", admin_granted: "status_admin_granted", trialing: "status_trialing", past_due: "status_past_due", cancelled: "status_cancelled", canceled: "status_canceled", canceling: "status_canceling", inactive: "status_inactive", pending: "status_pending", expired: "status_expired", free: "status_free" };
        var value = String(status || "").toLowerCase();
        return keys[value] ? t(keys[value]) : String(status || "");
      }
      async function request(path, options) {
        var response = await fetch(path, Object.assign({ credentials: "same-origin" }, options || {}));
        var data = await response.json().catch(function() { return {}; });
        if (!response.ok) throw new Error(data.message || data.error || (t("request_failed") + " (" + response.status + ")"));
        return data;
      }
      function renderEmailMode() {
        var registering = emailMode === "sign-up";
        $("email-name-field").classList.toggle("hidden", !registering);
        $("email-name").required = registering;
        $("email-password").autocomplete = registering ? "new-password" : "current-password";
        $("email-submit").textContent = t(registering ? "email_sign_up" : "email_sign_in");
        $("email-mode-toggle").textContent = t(registering ? "switch_to_sign_in" : "switch_to_sign_up");
      }
      function renderKeys(keys) {
        keyListEl.replaceChildren();
        (keys || []).forEach(function(key) {
          var row = document.createElement("div"), label = document.createElement("span"), revoke = document.createElement("button");
          var expiry = key.expiresAt
            ? ((new Date(key.expiresAt).getTime() <= Date.now() ? t("expired") : t("expires_on")) + ": " + dateText(key.expiresAt, true))
            : t("never_expires");
          row.className = "key row"; label.textContent = (key.name || t("unnamed")) + " · " + (key.start || key.prefix || "ps_live_…") + " · " + dateText(key.createdAt, true) + " · " + expiry;
          revoke.className = "danger"; revoke.type = "button"; revoke.textContent = t("revoke");
          revoke.addEventListener("click", async function() {
            if (!confirm(t("revoke_confirm"))) return;
            try { await request("/api/api-keys/" + encodeURIComponent(key.id), { method: "DELETE" }); await loadKeys(); }
            catch (error) { message(error.message || t("request_failed")); }
          });
          row.append(label, revoke); keyListEl.appendChild(row);
        });
        if (!keys || !keys.length) keyListEl.textContent = t("no_api_keys");
      }
      function renderAccount(account) {
        $("opcpay-checkout-row").replaceChildren();
        $("opcpay-checkout-row").dataset.loaded = "";
        $("user-name").textContent = account.user.name || t("default_user");
        $("user-email").textContent = account.user.email || "";
        $("plan").textContent = planText(account.plan);
        $("subscription-status").textContent = statusText(account.status);
        $("storage").textContent = formatBytes(account.storageUsed) + " / " + formatBytes(account.limits.storageBytes);
        $("requests").textContent = Number(account.apiRequestsUsed || 0).toLocaleString(locale()) + " / " + Number(account.limits.monthlyApiRequests).toLocaleString(locale());
        $("plan-limit-summary").textContent = t("limit_summary")
          .replace("{file}", formatBytes(account.limits.maxFileBytes))
          .replace("{retention}", String(account.limits.maxFileLifetimeDays))
          .replace("{clips}", String(account.limits.maxClipboards))
          .replace("{clip_bytes}", formatBytes(account.limits.maxClipboardBytes))
          .replace("{keys}", String(account.limits.maxApiKeys))
          .replace("{guest_links}", String(account.limits.maxGuestLinks))
          .replace("{rate}", String(account.limits.apiRequestsPerMinute));
        $("period-end").textContent = account.currentPeriodEnd ? t("current_period_end") + " " + dateText(account.currentPeriodEnd, false) : "";
        var chineseLocale = state.lang === "zh";
        var chinesePayments = chineseLocale && Boolean(account.opcpayAvailable);
        $("waffo-checkout-row").classList.toggle("hidden", chineseLocale);
        $("buy-monthly").classList.toggle("hidden", account.plan === "pro");
        $("buy-yearly").classList.toggle("hidden", account.plan === "pro");
        $("buy-monthly").disabled = !account.checkout.monthly;
        $("buy-yearly").disabled = !account.checkout.yearly;
        $("manage-billing").classList.toggle("hidden", !account.portalAvailable || chineseLocale);
        var opcRow = $("opcpay-checkout-row");
        opcRow.classList.toggle("hidden", !chinesePayments || account.plan === "pro");
        if (chinesePayments && account.plan !== "pro" && !opcRow.dataset.loaded) loadOpcPayPlans();
        $("admin-console-panel").classList.toggle("hidden", !account.isSuperadmin);
        window.PicoShareNav.setAdmin(Boolean(account.isSuperadmin));
        var hasPw = account.hasPassword !== false;
        $("change-password-form").classList.toggle("hidden", !hasPw);
        $("no-password-note").classList.toggle("hidden", hasPw);
        var billingNote = $("billing-config-note");
        var hasMonthlyCheckout = Boolean(account.checkout.monthly), hasYearlyCheckout = Boolean(account.checkout.yearly);
        billingNote.textContent = chinesePayments ? t("opcpay_unavailable") : account.plan === "pro"
          ? t("portal_unavailable")
          : (hasMonthlyCheckout || hasYearlyCheckout)
            ? t("checkout_partial")
            : t("checkout_unavailable");
        var hideBillingNote = account.plan === "pro"
          ? (chineseLocale ? true : Boolean(account.portalAvailable))
          : (chinesePayments ? false : (hasMonthlyCheckout && hasYearlyCheckout));
        billingNote.classList.toggle("hidden", hideBillingNote);
      }
      function applyTranslations() {
        document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
        document.title = t("page_title"); $("page-title").textContent = t("page_title");
        window.PicoShareNav.apply(state.lang);
        $("account-title").textContent = t("account_title"); $("auth-title").textContent = t("auth_title");
        $("opcpay-qr-title").textContent = t("opcpay_qr_title"); $("opcpay-qr-help").textContent = t("opcpay_qr_help");
        $("opcpay-open-alipay").textContent = t("opcpay_open_alipay"); $("opcpay-qr-close").textContent = t("opcpay_qr_close"); $("opcpay-qr-image").alt = t("opcpay_qr_alt");
        $("auth-help").textContent = t("auth_help"); $("email-name-label").textContent = t("name"); $("email-address-label").textContent = t("email");
        $("email-password-label").textContent = t("password"); $("email-auth-note").textContent = t("email_auth_note");
        $("plan-title").textContent = t("plan_title"); $("current-plan-label").textContent = t("current_plan"); $("storage-label").textContent = t("storage");
        $("requests-label").textContent = t("monthly_requests"); $("buy-monthly").textContent = t("subscribe_monthly"); $("buy-yearly").textContent = t("subscribe_yearly");
        $("manage-billing").textContent = t("manage_subscription"); $("api-key-title").textContent = t("api_key_title"); $("api-key-note").textContent = t("api_key_note");
        $("api-key-auth-hint").textContent = t("api_key_auth_hint"); $("api-docs-link").textContent = t("api_docs_link");
        $("key-name-label").textContent = t("key_name_label"); $("key-expiration-label").textContent = t("key_expiration_label");
        $("key-expiration-7").textContent = t("expires_7"); $("key-expiration-30").textContent = t("expires_30"); $("key-expiration-90").textContent = t("expires_90");
        $("key-expiration-180").textContent = t("expires_180"); $("key-expiration-365").textContent = t("expires_365"); $("key-expiration-never").textContent = t("never_expires");
        $("key-name").placeholder = t("key_name_placeholder"); $("create-key-submit").textContent = t("create_api_key"); $("logout").textContent = t("logout");
        $("admin-console-title").textContent = t("admin_console_title");
        $("admin-console-help").textContent = t("admin_console_help");
        $("admin-console-link").textContent = t("admin_console_link");
        $("password-card-title").textContent = t("password_card_title");
        $("password-card-note").textContent = t("password_card_note");
        $("no-password-note").textContent = t("no_password_note");
        $("current-password-label").textContent = t("current_password_label");
        $("new-password-label").textContent = t("new_password_label");
        $("confirm-password-label").textContent = t("confirm_password_label");
        $("revoke-other-sessions-label").textContent = t("revoke_other_sessions_label");
        $("change-password-submit").textContent = t("update_password");
        var googleButton = $("google-login"); if (googleButton) googleButton.setAttribute("aria-label", t("google_continue"));
        renderEmailMode(); if (currentAccount) renderAccount(currentAccount); renderKeys(currentKeys); renderNewKey();
        messageEl.textContent = localizedError(currentMessage);
        var pwMsgEl = $("change-password-msg");
        pwMsgEl.textContent = currentPasswordMsg ? localizedError(currentPasswordMsg) : "";
        pwMsgEl.classList.toggle("ok", currentPasswordOk);
      }
      function switchLang() {
        state.lang = state.lang === "en" ? "zh" : "en";
        localStorage.setItem("ps_lang", state.lang); applyTranslations();
      }
      function formatBytes(bytes) {
        var value = Number(bytes || 0), units = ["B", "KiB", "MiB", "GiB", "TiB"], i = 0;
        while (value >= 1024 && i < units.length - 1) { value /= 1024; i += 1; }
        return value.toFixed(i ? 1 : 0) + " " + units[i];
      }
      async function loadKeys() {
        var result = await request("/api/api-keys"); currentKeys = result.apiKeys || []; renderKeys(currentKeys);
      }
      var opcPayPollTimer = null;
      function stopOpcPayPolling() {
        if (opcPayPollTimer) clearInterval(opcPayPollTimer);
        opcPayPollTimer = null;
      }
      function showOpcPayQr(qrCode, purchaseUrl, reference) {
        var panel = $("opcpay-qr-panel"), image = $("opcpay-qr-image");
        stopOpcPayPolling();
        image.src = qrCode;
        image.onerror = function() { image.removeAttribute("src"); };
        $("opcpay-open-alipay").onclick = function() {
          location.href = purchaseUrl;
        };
        panel.classList.remove("hidden");
        var checks = 0;
        opcPayPollTimer = setInterval(async function() {
          checks += 1;
          try {
            var status = await request("/api/billing/checkout-status?reference=" + encodeURIComponent(reference));
            if (status.status === "paid") {
              stopOpcPayPolling(); panel.classList.add("hidden");
              await loadAccount(); message(t("subscription_active_message"));
            } else if (checks >= 100) {
              stopOpcPayPolling();
              $("opcpay-qr-help").textContent = t("payment_still_processing");
            }
          } catch (_) {
            if (checks >= 100) { stopOpcPayPolling(); $("opcpay-qr-help").textContent = t("payment_still_processing"); }
          }
        }, 3000);
      }
      async function loadOpcPayPlans() {
        var row = $("opcpay-checkout-row");
        try {
          var result = await request("/api/billing/opcpay/product");
          if (result.capabilityStatus !== "ENABLED") throw new Error(t("opcpay_unavailable"));
          row.replaceChildren();
          (result.options || []).forEach(function(option) {
            var durationKey = option.durationPeriod === "YEAR" ? "opcpay_year" : option.durationPeriod === "MONTH" ? "opcpay_month" : null;
            if (!durationKey || !option.skuId) return;
            var button = document.createElement("button"); button.type = "button";
            var price = Number(option.price).toLocaleString("zh-CN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
            button.textContent = t(durationKey).replace("{price}", price);
            button.addEventListener("click", async function() {
              button.disabled = true; message("");
              try {
                var purchase = await request("/api/billing/opcpay/checkout", {
                  method: "POST", headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ skuId: option.skuId, language: state.lang })
                });
                if (!purchase.checkoutUrl) throw new Error(t("payment_still_processing"));
                if (purchase.checkoutUrl.indexOf("alipays:") === 0) {
                  if (purchase.qrCode) showOpcPayQr(purchase.qrCode, purchase.checkoutUrl, purchase.reference);
                  else message(t("opcpay_use_alipay_app"));
                } else {
                  location.href = purchase.checkoutUrl;
                }
              } catch (error) { message(error.message || t("request_failed")); button.disabled = false; }
            });
            row.appendChild(button);
          });
          row.dataset.loaded = "1";
          if (!row.childElementCount) throw new Error(t("opcpay_unavailable"));
          $("billing-config-note").classList.add("hidden");
        } catch (_) {
          row.replaceChildren(); row.dataset.loaded = "1";
          $("billing-config-note").textContent = t("opcpay_unavailable");
          $("billing-config-note").classList.remove("hidden");
        }
      }
      async function loadAccount() {
        try {
          var account = await request("/api/account"); currentAccount = account; signedOutEl.classList.add("hidden"); signedInEl.classList.remove("hidden");
          renderAccount(account); await loadKeys();
        } catch (_) {
          currentAccount = null; currentKeys = []; window.PicoShareNav.setAdmin(false); signedInEl.classList.add("hidden"); signedOutEl.classList.remove("hidden");
        }
      }
      async function handleCheckoutReturn() {
        var params = new URLSearchParams(location.search);
        var checkoutState = params.get("checkout");
        if (checkoutState === "cancelled") { message(t("payment_cancelled")); return; }
        if (checkoutState !== "success" && checkoutState !== "opcpay") return;
        var reference = params.get("reference");
        if (!reference) { message(t("payment_still_processing")); return; }
        message(t("payment_activating"));
        try {
          for (var attempt = 0; attempt < 15; attempt += 1) {
            var result = await request("/api/billing/checkout-status?reference=" + encodeURIComponent(reference));
            if (result.status === "paid") {
              await loadAccount();
              if (currentAccount && currentAccount.plan === "pro") {
                message(t("subscription_active_message"));
                history.replaceState(null, "", "/account");
                return;
              }
            }
            if (result.status === "failed") {
              message(t("payment_failed_status"));
              history.replaceState(null, "", "/account");
              return;
            }
            await new Promise(function(resolve) { setTimeout(resolve, 2000); });
          }
          message(t("payment_still_processing"));
        } catch (error) { message(error.message || t("payment_still_processing")); }
      }
      async function submitEmailAuth(event) {
        event.preventDefault(); message(""); var registering = emailMode === "sign-up";
        var payload = { email: $("email-address").value.trim(), password: $("email-password").value, callbackURL: "/app" };
        if (registering) payload.name = $("email-name").value.trim();
        try {
          await request(registering ? "/api/auth/sign-up/email" : "/api/auth/sign-in/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
          location.href = "/app";
        } catch (error) { message(error.message || t("email_auth_failed")); }
      }
      async function signIn() {
        if (!googleEnabled) return; message("");
        var result = await request("/api/auth/sign-in/social", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider: "google", callbackURL: "/app" }) });
        if (!result.url) throw new Error(t("google_no_url")); location.href = result.url;
      }
      $("opcpay-qr-close").addEventListener("click", function() { $("opcpay-qr-panel").classList.add("hidden"); stopOpcPayPolling(); });
      $("opcpay-qr-panel").addEventListener("click", function(event) { if (event.target === this) { this.classList.add("hidden"); stopOpcPayPolling(); } });
      $("lang-toggle").addEventListener("click", switchLang);
      $("email-auth-form").addEventListener("submit", submitEmailAuth);
      $("email-mode-toggle").addEventListener("click", function() { emailMode = emailMode === "sign-in" ? "sign-up" : "sign-in"; message(""); renderEmailMode(); });
      var googleButton = $("google-login");
      if (googleButton) googleButton.addEventListener("click", function() { signIn().catch(function(error) { message(error.message || t("request_failed")); }); });
      $("logout").addEventListener("click", async function() {
        try { await request("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) }); } catch (_) {}
        location.href = "/account";
      });
      $("create-key").addEventListener("submit", async function(event) {
        event.preventDefault(); message("");
        try {
          var selectedExpiration = $("key-expiration").value;
          var result = await request("/api/api-keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: $("key-name").value, expiresIn: selectedExpiration === "" ? null : Number(selectedExpiration) }) });
          newApiKey = result.key; newApiKeyExpiresAt = result.expiresAt || null; newApiKeyCopyStatus = ""; renderNewKey(); $("key-name").value = ""; await loadKeys();
        } catch (error) { message(error.message || t("request_failed")); }
      });
      $("copy-new-key").addEventListener("click", copyNewApiKey);
      $("change-password-form").addEventListener("submit", async function(event) {
        event.preventDefault();
        passwordMessage("", false);
        var currentPassword = $("current-password").value;
        var nextPassword = $("new-password").value;
        var confirmPassword = $("confirm-password").value;
        if (!currentPassword) { passwordMessage(t("current_password_required"), false); return; }
        if (nextPassword.length < 8 || nextPassword.length > 128) { passwordMessage(t("password_length_invalid"), false); return; }
        if (nextPassword !== confirmPassword) { passwordMessage(t("password_mismatch"), false); return; }
        if (nextPassword === currentPassword) { passwordMessage(t("password_same_as_current"), false); return; }
        var btn = $("change-password-submit");
        btn.disabled = true;
        btn.textContent = t("updating_password");
        try {
          var result = await request("/api/account/change-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              currentPassword: currentPassword,
              newPassword: nextPassword,
              revokeOtherSessions: $("revoke-other-sessions").checked
            })
          });
          $("current-password").value = "";
          $("new-password").value = "";
          $("confirm-password").value = "";
          var okText = result.sessionsRevoked > 0
            ? t("password_updated_revoked").replace("{count}", String(result.sessionsRevoked))
            : t("password_updated");
          passwordMessage(okText, true);
        } catch (error) {
          passwordMessage(error.message || t("request_failed"), false);
        } finally {
          btn.disabled = false;
          btn.textContent = t("update_password");
        }
      });
      ["monthly", "yearly"].forEach(function(period) {
        $("buy-" + period).addEventListener("click", async function() {
          try {
            var result = await request("/api/billing/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ period: period }) });
            location.href = result.checkoutUrl;
          } catch (error) { message(error.message || t("request_failed")); }
        });
      });
      $("manage-billing").addEventListener("click", async function() {
        try { var result = await request("/api/billing/portal", { method: "POST" }); location.href = result.portalUrl; }
        catch (error) { message(error.message || t("request_failed")); }
      });
      window.PicoShareNav.bind({
        getLang: function() { return state.lang; },
        onExternalLang: function(next) { state.lang = next; applyTranslations(); }
      });
      applyTranslations(); loadAccount().then(handleCheckoutReturn);
    })();
  </script>
</body>
</html>`;
}
