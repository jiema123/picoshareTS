import { renderSharedTopbar, SHARED_TOPBAR_CSS, SHARED_TOPBAR_SCRIPT } from "./shared-shell";

export function adminUserFilesPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <title>PicoShare · User files</title>
  <style>
    * { box-sizing: border-box; }
    ${SHARED_TOPBAR_CSS}
    :root { --ink:var(--ps-ink); --muted:var(--ps-muted); --line:var(--ps-border); --blue:var(--ps-blue); --blue-soft:var(--ps-blue-soft); --paper:var(--ps-bg); --danger:var(--ps-danger); }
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
    button, input { font-family:var(--ps-font-sans); font-size:var(--ps-text-btn); }
    .button { display:inline-flex; min-height:38px; align-items:center; justify-content:center; gap:8px; padding:8px 14px; border:1px solid transparent; border-radius:var(--ps-radius-sm); color:var(--ps-blue); background:var(--ps-blue-soft); font-size:var(--ps-text-btn); font-weight:600; text-decoration:none; cursor:pointer; transition:background-color .18s ease, color .18s ease; }
    .button:hover { color:var(--ps-blue-text-hover); background:var(--ps-blue-soft-hover); }
    .button:disabled { opacity:.5; cursor:not-allowed; }
    .button.danger { color:var(--ps-danger-text); background:var(--ps-danger-soft); }
    .button.danger:hover { color:var(--ps-danger-text); background:var(--ps-danger-soft-hover); }
    .button svg { width:16px; height:16px; }
    .user-card { display:flex; align-items:center; gap:14px; margin-bottom:14px; padding:18px 22px; border:1px solid var(--ps-border); border-radius:var(--ps-radius-card); background:var(--ps-surface); }
    .avatar { display:grid; width:40px; height:40px; flex:none; place-items:center; border-radius:10px; color:#075da8; background:var(--ps-blue-soft); font-size:var(--ps-text-sub); font-weight:650; }
    .user-copy { min-width:0; }
    .user-name { overflow:hidden; font-size:var(--ps-text-sub); font-weight:600; text-overflow:ellipsis; white-space:nowrap; color:var(--ps-ink); }
    .user-email { overflow:hidden; color:var(--ps-muted); font-size:var(--ps-text-sm); text-overflow:ellipsis; white-space:nowrap; }
    .user-id { margin-left:auto; color:var(--ps-muted-light); font-family:var(--ps-font-mono); font-size:var(--ps-text-xs); line-height:1.4; }
    .stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-bottom:14px; }
    .stat { min-height:84px; padding:16px 18px; border:1px solid var(--ps-border); border-radius:var(--ps-radius-card); background:var(--ps-surface); }
    .stat-label { color:var(--ps-muted); font-size:var(--ps-text-sm); }
    .stat-value { margin-top:4px; font-size:var(--ps-text-kpi); font-weight:650; line-height:1.15; letter-spacing:-.03em; color:var(--ps-ink); }
    .panel { overflow:hidden; border:1px solid var(--ps-border); border-radius:var(--ps-radius-card); background:var(--ps-surface); }
    .panel-head { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:16px 22px; border-bottom:1px solid var(--ps-border); }
    .panel-title { margin:0; font-size:var(--ps-text-section); font-weight:620; line-height:1.3; letter-spacing:-.025em; color:var(--ps-ink); }
    .panel-tools { display:flex; align-items:center; gap:10px; }
    .search { display:flex; width:min(300px,42vw); height:38px; align-items:center; gap:8px; padding:0 12px; border:1px solid var(--ps-border-input); border-radius:var(--ps-radius-sm); background:var(--ps-surface); }
    .search:focus-within { border-color:var(--ps-blue); box-shadow:var(--ps-focus-ring); }
    .search svg { width:16px; height:16px; flex:none; color:var(--ps-muted-light); }
    .search input { width:100%; min-width:0; border:0; outline:0; color:var(--ps-ink); background:transparent; font-size:var(--ps-text-btn); }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; text-align:left; }
    th { height:42px; padding:0 16px; color:#817b75; background:#fbfaf9; font-size:var(--ps-text-xs); font-weight:600; white-space:nowrap; }
    td { height:64px; padding:10px 16px; border-top:1px solid rgba(0,0,0,.055); color:#333; font-size:var(--ps-text-base); vertical-align:middle; }
    tbody tr { transition:background-color .15s ease; }
    tbody tr:hover { background:#fcfbfa; }
    th:first-child, td:first-child { padding-left:20px; }
    .file-cell { display:flex; min-width:230px; align-items:center; gap:11px; }
    .file-icon { display:grid; width:38px; height:38px; flex:none; place-items:center; overflow:hidden; border:1px solid rgba(0,0,0,.06); border-radius:9px; color:#687790; background:#f7f6f5; }
    .file-icon svg { width:19px; height:19px; }
    .file-thumb { width:100%; height:100%; object-fit:cover; }
    .file-info { min-width:0; }
    .file-name { display:block; max-width:370px; overflow:hidden; color:#222; font-size:var(--ps-text-base); font-weight:550; text-overflow:ellipsis; white-space:nowrap; }
    .file-note { max-width:370px; overflow:hidden; color:#8a8580; font-size:var(--ps-text-xs); text-overflow:ellipsis; white-space:nowrap; }
    .muted { color:var(--muted); }
    .expiry { display:inline-flex; align-items:center; gap:6px; color:#615d59; white-space:nowrap; }
    .expiry.permanent { color:#18864b; }
    .row-actions { display:flex; justify-content:flex-end; gap:6px; white-space:nowrap; }
    .icon-button { display:inline-grid; width:34px; height:34px; place-items:center; padding:0; border:0; border-radius:7px; color:#615d59; background:transparent; cursor:pointer; }
    .icon-button:hover { color:var(--blue); background:var(--blue-soft); }
    .icon-button.delete:hover { color:#d83a2b; background:#fff0ed; }
    .icon-button svg { width:17px; height:17px; }
    .empty { padding:56px 20px; color:var(--muted); font-size:var(--ps-text-base); text-align:center; }
    .empty-mark { display:grid; width:48px; height:48px; margin:0 auto 12px; place-items:center; border-radius:14px; color:#77716c; background:#f2f0ee; }
    .empty-mark svg { width:23px; height:23px; }
    .table-foot { display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:54px; padding:10px 16px 10px 20px; border-top:1px solid var(--line); }
    #page { color:var(--muted); font-size:var(--ps-text-sm); }
    #message { min-height:20px; margin:10px 2px 0; color:#bd3b2d; font-size:var(--ps-text-sm); }
    #preview { position:fixed; z-index:20; display:none; width:min(360px,45vw); height:min(300px,50vh); padding:5px; border:1px solid rgba(0,0,0,.1); border-radius:10px; background:#fff; box-shadow:0 12px 36px rgba(0,0,0,.18); object-fit:contain; pointer-events:none; }
    @media (max-width:900px) { .file-name,.file-note { max-width:230px; } }
    @media (max-width:640px) { main { padding:14px 14px 36px; } .heading { align-items:flex-start; flex-direction:column; gap:12px; } .heading-actions { width:100%; } .user-card { padding:13px; } .user-id { display:none; } .stats { grid-template-columns:1fr 1fr; gap:8px; } .stat:last-child { grid-column:span 2; } .stat { min-height:76px; padding:12px; } .panel-head { align-items:flex-start; flex-direction:column; padding:14px; } .panel-tools,.search { width:100%; } .table-wrap { overflow:visible; } table,tbody,tr,td { display:block; width:100%; } thead { display:none; } tbody { display:grid; gap:0; } tbody tr { position:relative; padding:12px 13px; border-top:1px solid rgba(0,0,0,.055); } td { display:inline-flex; width:auto; height:auto; min-height:24px; padding:5px 0; border:0; font-size:var(--ps-text-sm); } td:first-child { display:flex; width:100%; padding:0 0 8px; } td[data-label]::before { content:attr(data-label) ": "; margin-right:4px; color:#8a8580; font-size:var(--ps-text-xs); } td:last-child { position:absolute; top:10px; right:10px; } .file-cell { min-width:0; max-width:calc(100% - 82px); } .file-name,.file-note { max-width:100%; } .row-actions { gap:2px; } .table-foot { padding-left:13px; } }
  </style>
</head>
<body>
  <div class="shell">
    ${renderSharedTopbar({ active: "adminUserFiles", saasMode: true, showAdminLink: true, showSystemMenu: true, showLogout: true })}
    <main>
      <div class="breadcrumb"><a href="/admin/users" data-i18n="admin">User management</a><span>›</span><span data-i18n="crumb">User files</span></div>
      <section class="heading">
        <div><h1 data-i18n="title">User files</h1><p class="subtitle" data-i18n="subtitle">Review and maintain this account’s uploads.</p></div>
        <div class="heading-actions"><a class="button" href="/admin/users" data-i18n="back">← Back to user management</a></div>
      </section>
      <section class="user-card" aria-label="Selected account">
        <div id="avatar" class="avatar">U</div>
        <div class="user-copy"><div id="user-name" class="user-name">—</div><div id="user-email" class="user-email"></div></div>
        <code id="user-id" class="user-id"></code>
      </section>
      <section class="stats" aria-label="File summary">
        <div class="stat"><div class="stat-label" data-i18n="totalFiles">Files</div><div id="stat-count" class="stat-value">—</div></div>
        <div class="stat"><div class="stat-label" data-i18n="totalStorage">Storage used</div><div id="stat-size" class="stat-value">—</div></div>
        <div class="stat"><div class="stat-label" data-i18n="pageContents">Current page</div><div id="stat-page" class="stat-value">—</div></div>
      </section>
      <section class="panel">
        <div class="panel-head">
          <h2 class="panel-title" data-i18n="listTitle">File library</h2>
          <div class="panel-tools"><label class="search"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><input id="search" type="search" data-placeholder-en="Search files by name or note" data-placeholder-zh="按文件名或备注搜索" /></label></div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th data-i18n="colFile">File</th><th data-i18n="colSize">Size</th><th data-i18n="colUploaded">Uploaded</th><th data-i18n="colExpiry">Expiration</th><th data-i18n="colDownloads">Downloads</th><th></th></tr></thead>
            <tbody id="files"></tbody>
          </table>
          <div id="empty" class="empty" hidden><div class="empty-mark"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 3.8h8l4 4V20a.8.8 0 0 1-.8.8H6.8A.8.8 0 0 1 6 20V3.8Z" stroke="currentColor" stroke-width="1.6"/><path d="M14 4v4h4M9 13h6M9 16.5h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></div><div id="empty-title" data-i18n="empty">No files found</div><div id="empty-hint" class="muted" data-i18n="emptyHint">This account has no uploaded files yet.</div></div>
        </div>
        <div class="table-foot"><span id="page">—</span><div class="row-actions"><button id="prev" class="button" type="button" data-i18n="previous">Previous</button><button id="next" class="button" type="button" data-i18n="next">Next</button></div></div>
      </section>
      <p id="message" role="status" aria-live="polite"></p>
    </main>
  </div>
  <img id="preview" alt="" />
  <script>
    ${SHARED_TOPBAR_SCRIPT}
    (function() {
      var params = new URLSearchParams(location.search);
      var userId = params.get("user") || params.get("userId");
      var state = { lang: window.PicoShareNav.getLang(), offset: 0, limit: 20, total: 0, totalStorageBytes: null, files: [], user: null, filtered: [] };
      var words = {
        en: { admin:"User management", crumb:"User files", title:"User files", subtitle:"Review and maintain this account’s uploads.", back:"← Back to user management", totalFiles:"Total files", totalStorage:"Total storage", pageContents:"Current page", listTitle:"File library", colFile:"File", colSize:"Size", colUploaded:"Uploaded", colExpiry:"Expiration", colDownloads:"Downloads", empty:"No files found", emptyHint:"This account has no uploaded files yet.", searchEmpty:"No files match your search.", loading:"Loading files…", previous:"Previous", next:"Next", download:"Download", delete:"Delete", confirm:"Delete file {name}? This action cannot be undone.", deleted:"File deleted.", error:"Request failed", missing:"User ID is missing.", totalLine:"{start}–{end} of {total}", pageLine:"{start}–{end}", permanent:"Never expires", expires:"Expires {date}", expired:"Expired", noExpiry:"—", downloads:"downloads" },
        zh: { admin:"用户管理", crumb:"用户文件", title:"用户文件", subtitle:"查看并维护该账号上传的文件。", back:"← 返回用户管理", totalFiles:"文件总数", totalStorage:"占用空间", pageContents:"当前页文件", listTitle:"文件库", colFile:"文件", colSize:"大小", colUploaded:"上传时间", colExpiry:"有效期", colDownloads:"下载次数", empty:"没有找到文件", emptyHint:"该账号还没有上传文件。", searchEmpty:"没有匹配的文件。", loading:"正在加载文件…", previous:"上一页", next:"下一页", download:"下载", delete:"删除", confirm:"确定删除文件“{name}”？此操作不可恢复。", deleted:"文件已删除。", error:"请求失败", missing:"缺少用户 ID。", totalLine:"第 {start}–{end} 条，共 {total} 条", pageLine:"{start}–{end} 条", permanent:"永久保存", expires:"{date} 到期", expired:"已过期", noExpiry:"—", downloads:"次下载" }
      };
      var IMAGE_MIME_RE = new RegExp("^image/(?:png|jpeg|gif|webp|avif|bmp|x-icon)$", "i");
      var $ = function(id) { return document.getElementById(id); };
      var icon = {
        file:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 3.8h8l4 4V20a.8.8 0 0 1-.8.8H6.8A.8.8 0 0 1 6 20V3.8Z" stroke="currentColor" stroke-width="1.6"/><path d="M14 4v4h4" stroke="currentColor" stroke-width="1.6"/></svg>',
        download:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.8v11m0 0 4.2-4.2M12 14.8l-4.2-4.2M4.5 17.2v2.3h15v-2.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        delete:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 7h15M9 7V4.8h6V7m-8.5 0 .8 12.2h9.4L17.5 7M10 10.5v5.5m4-5.5v5.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      };
      function t(key) { return words[state.lang][key] || words.en[key] || key; }
      function bytes(n) { var v=Number(n||0), units=["B","KiB","MiB","GiB","TiB"], i=0; while(v>=1024&&i<units.length-1){v/=1024;i++;} return v.toFixed(i?1:0)+" "+units[i]; }
      function date(v) { var d=new Date(v); return Number.isNaN(d.getTime())?String(v||""):d.toLocaleString(state.lang==="zh"?"zh-CN":"en-US",{year:"numeric",month:"short",day:"numeric"}); }
      function request(url, options) { return fetch(url,Object.assign({credentials:"same-origin"},options||{})).then(function(r){return r.json().catch(function(){return {};}).then(function(data){if(!r.ok)throw new Error(data.message||data.error||(t("error")+" ("+r.status+")"));return data;});}); }
      function format(template, values) { return Object.keys(values).reduce(function(result,key){return result.replace("{"+key+"}",values[key]);},template); }
      function contentUrl(file, disposition) { return "/api/admin/users/"+encodeURIComponent(userId)+"/files/"+encodeURIComponent(file.id)+"/content?disposition="+disposition; }
      function isImage(file) { return IMAGE_MIME_RE.test(String(file.contentType||"").split(";")[0].trim()); }
      function setMessage(text) { $("message").textContent=text||""; }
      function showPreview(file,event) { if(!isImage(file))return; var image=$("preview"); image.src=contentUrl(file,"inline"); image.style.display="block"; movePreview(event); }
      function movePreview(event) { var image=$("preview"), pad=14; image.style.left=Math.max(pad,Math.min(event.clientX+18,window.innerWidth-image.offsetWidth-pad))+"px"; image.style.top=Math.max(pad,Math.min(event.clientY+18,window.innerHeight-image.offsetHeight-pad))+"px"; }
      function hidePreview() { var image=$("preview"); image.style.display="none"; image.removeAttribute("src"); }
      function render() {
        document.documentElement.lang=state.lang==="zh"?"zh-CN":"en"; document.title="PicoShare · "+t("title");
        window.PicoShareNav.apply(state.lang);
        document.querySelectorAll("[data-i18n]").forEach(function(el){el.textContent=t(el.getAttribute("data-i18n"));});
        $("search").placeholder=state.lang==="zh"?$("search").dataset.placeholderZh:$("search").dataset.placeholderEn;
        var user=state.user||{}; $("user-name").textContent=user.name||user.email||"—"; $("user-email").textContent=user.email||""; $("user-id").textContent=user.id||""; $("avatar").textContent=(user.name||user.email||"U").trim().charAt(0).toUpperCase();
        var q=$("search").value.trim().toLocaleLowerCase(); state.filtered=state.files.filter(function(file){return !q||(file.filename||"").toLocaleLowerCase().includes(q)||(file.note||"").toLocaleLowerCase().includes(q);});
        var tbody=$("files"); tbody.replaceChildren();
        state.filtered.forEach(function(file){
          var tr=document.createElement("tr");
          var fileTd=document.createElement("td"); fileTd.dataset.label=t("colFile");
          var fileCell=document.createElement("div"); fileCell.className="file-cell";
          var fileIcon=document.createElement("div"); fileIcon.className="file-icon";
          if(isImage(file)){var thumb=document.createElement("img");thumb.className="file-thumb";thumb.src=contentUrl(file,"inline");thumb.alt="";thumb.loading="lazy";thumb.addEventListener("error",function(){fileIcon.innerHTML=icon.file;});fileIcon.appendChild(thumb);fileCell.addEventListener("mouseenter",function(e){showPreview(file,e);});fileCell.addEventListener("mousemove",movePreview);fileCell.addEventListener("mouseleave",hidePreview);}else{fileIcon.innerHTML=icon.file;}
          var info=document.createElement("div"); info.className="file-info"; var name=document.createElement("div");name.className="file-name";name.title=file.filename||file.id;name.textContent=file.filename||file.id;var note=document.createElement("div");note.className="file-note";note.textContent=file.note||file.contentType||"";info.append(name,note);fileCell.append(fileIcon,info);fileTd.appendChild(fileCell);
          var sizeTd=document.createElement("td");sizeTd.dataset.label=t("colSize");sizeTd.className="muted";sizeTd.textContent=bytes(file.size);
          var uploadedTd=document.createElement("td");uploadedTd.dataset.label=t("colUploaded");uploadedTd.className="muted";uploadedTd.textContent=date(file.uploadTime);
          var expiryTd=document.createElement("td");expiryTd.dataset.label=t("colExpiry");var expiry=document.createElement("span");expiry.className="expiry";if(!file.expirationTime){expiry.classList.add("permanent");expiry.textContent=t("permanent");}else if(new Date(file.expirationTime).getTime()<Date.now()){expiry.textContent=t("expired");}else{expiry.textContent=t("expires").replace("{date}",date(file.expirationTime));}expiryTd.appendChild(expiry);
          var countTd=document.createElement("td");countTd.dataset.label=t("colDownloads");countTd.className="muted";countTd.textContent=Number(file.downloadCount||0).toLocaleString(state.lang==="zh"?"zh-CN":"en-US");
          var actionTd=document.createElement("td");var actions=document.createElement("div");actions.className="row-actions";
          var download=document.createElement("a");download.className="icon-button";download.href=contentUrl(file,"attachment");download.setAttribute("download","");download.title=t("download");download.setAttribute("aria-label",t("download"));download.innerHTML=icon.download;
          var remove=document.createElement("button");remove.type="button";remove.className="icon-button delete";remove.title=t("delete");remove.setAttribute("aria-label",t("delete"));remove.innerHTML=icon.delete;remove.addEventListener("click",function(){deleteFile(file);});actions.append(download,remove);actionTd.appendChild(actions);tr.append(fileTd,sizeTd,uploadedTd,expiryTd,countTd,actionTd);tbody.appendChild(tr);
        });
        var noResults=state.filtered.length===0;$("empty").hidden=!noResults;$("empty-title").textContent=q?t("searchEmpty"):t("empty");$("empty-hint").hidden=Boolean(q);tbody.hidden=noResults;
        var start=state.total?state.offset+1:0,end=Math.min(state.offset+state.limit,state.total);$("page").textContent=state.total?format(t("totalLine"),{start:start,end:end,total:state.total}):t("empty");
        var totalBytes=typeof state.totalStorageBytes==="number"?state.totalStorageBytes:state.files.reduce(function(sum,file){return sum+Number(file.size||0);},0);
        $("stat-count").textContent=Number(state.total).toLocaleString(state.lang==="zh"?"zh-CN":"en-US");$("stat-size").textContent=bytes(totalBytes);$("stat-page").textContent=format(t("pageLine"),{start:state.files.length?state.offset+1:0,end:Math.min(state.offset+state.limit,state.total)});
        $("prev").disabled=state.offset<=0;$("next").disabled=state.offset+state.limit>=state.total;
      }
      async function load() { if(!userId){setMessage(t("missing"));return;}setMessage(t("loading"));try{var result=await request("/api/admin/users/"+encodeURIComponent(userId)+"/files?limit="+state.limit+"&offset="+state.offset);state.user=result.user||null;state.files=result.files||[];state.total=Number(result.total||0);state.totalStorageBytes=typeof result.totalStorageBytes==="number"?result.totalStorageBytes:null;state.limit=Number(result.limit||state.limit);state.offset=Number(result.offset||0);state.files.forEach(function(file){file.contentType=file.contentType||file.content_type||"";});setMessage("");render();}catch(error){setMessage(error.message||t("error"));$("files").replaceChildren();$("empty").hidden=false;$("empty-title").textContent=error.message||t("error");$("empty-hint").hidden=true;}}
      async function deleteFile(file) { if(!confirm(t("confirm").replace("{name}",file.filename||file.id)))return;try{await request("/api/admin/users/"+encodeURIComponent(userId)+"/files/"+encodeURIComponent(file.id),{method:"DELETE"});setMessage(t("deleted"));await load();}catch(error){setMessage(error.message||t("error"));} }
      $("lang-toggle").addEventListener("click",function(){state.lang=state.lang==="en"?"zh":"en";localStorage.setItem("ps_lang",state.lang);render();});
      $("prev").addEventListener("click",function(){state.offset=Math.max(0,state.offset-state.limit);load();});
      $("next").addEventListener("click",function(){if(state.offset+state.limit<state.total){state.offset+=state.limit;load();}});
      $("search").addEventListener("input",render);
      document.addEventListener("keydown",function(event){if(event.key==="Escape")hidePreview();});
      window.PicoShareNav.bind({ getLang: function(){ return state.lang; }, onExternalLang: function(next){ state.lang=next; render(); } });
      render();load();
    })();
  </script>
</body>
</html>`;
}
