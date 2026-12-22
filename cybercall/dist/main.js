var Ls = Object.defineProperty;
var Ds = (e, t, n) => t in e ? Ls(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Oe = (e, t, n) => Ds(e, typeof t != "symbol" ? t + "" : t, n);
function ks(e, t) {
  return e.image ? `<img src="${t(e.image)}" alt="${t(e.callerName)}">` : `<div class="cybercall-initials" aria-hidden="true">${t(e.initials)}</div>`;
}
function hr(e, t) {
  const n = `--cybercall-signal: ${e.signal}%; --cybercall-glitch-shift: ${e.glitchShift}px; --cybercall-glitch-interval: ${e.glitchInterval}s;`, a = e.fullscreen ? "cybercall-broadcast" : "", s = e.ringing ? "cybercall-ringing-panel" : "", u = e.accepted ? "cybercall-connected-panel" : "", o = e.showBroadcast ? '<button type="button" data-cybercall-action="broadcast">Broadcast</button>' : "", f = `
      <div class="cybercall-call-brand"><strong>CyberCall</strong><span class="cybercall-display-mark" aria-hidden="true">COMMLINK</span><span data-cybercall-window-controls></span></div>
      <header class="cybercall-header">
        <div class="cybercall-transmission-state">
          <div class="cybercall-kicker">${t(e.accepted ? "Connected" : e.kicker)}</div>
          <div class="cybercall-signal">
            <span>${e.signal}%</span>
            <div class="cybercall-signal-bar" aria-hidden="true"><i></i></div>
          </div>
        </div>
        <div class="cybercall-caller-identity">
          <h2>${t(e.callerName)}</h2>
          ${e.contactNumber ? `<small class="cybercall-call-channel">Channel ${t(e.contactNumber)}</small>` : `<p>${t(e.subtitle)}</p>`}
        </div>
      </header>
    `, m = e.accepted ? "" : `<blockquote>${t(e.message)}</blockquote>`, g = e.accepted || e.outgoing ? '<button type="button" data-cybercall-action="end">End Call</button>' : `
        ${e.canAccept ? '<button type="button" data-cybercall-action="accept">Accept</button>' : ""}
        <button type="button" data-cybercall-action="decline">Decline</button>
        ${o}
      `;
  return `
    <div data-cybercall-signal-quality="${e.signalQuality}" class="cybercall-panel cybercall-${e.variant} ${a} ${s} ${u}" style="${n}">
      <div class="cybercall-static" aria-hidden="true"></div>
      <div class="cybercall-reticle" aria-hidden="true"></div>
      ${f}
      <main class="cybercall-body">
        <div class="cybercall-portrait">${ks(e, t)}</div>
        <div class="cybercall-waveform" aria-hidden="true"></div>
        ${m}
      </main>
      <footer class="cybercall-actions">
        ${g}
      </footer>
    </div>
  `;
}
function aa(e, t) {
  const n = e.call;
  return `
    <form class="cybercall-composer" data-cybercall-composer>
      <nav class="cybercall-mode-tabs">
        <button type="button" data-cybercall-console-tab="transmission" aria-selected="true">Transmission</button>
        <button type="button" data-cybercall-compose-action="open-messages" data-cybercall-mode-tab="messages">Messages</button>
        <button type="button" data-cybercall-console-tab="configuration" aria-selected="false">Configuration</button>
        <span data-cybercall-window-controls></span>
      </nav>
      <section data-cybercall-console-panel="transmission">
      <label>Actor Portrait
        <select name="actorId">
          <option value="">Manual / no actor</option>
          ${e.actors.map((s) => `<option value="${t(s.id)}">${t(s.name)}</option>`).join("")}
        </select>
      </label>
      <label>Caller Name <input type="text" name="callerName" value="${t(n.callerName)}"></label>
      <label>Subtitle / Faction <input type="text" name="subtitle" value="${t(n.subtitle)}"></label>
      <label>Portrait Image Path <span class="cybercall-composer-path-row"><input type="text" name="image" value="${t(n.image)}"><button type="button" data-cybercall-compose-action="browse-image">Browse</button></span></label>
      <label>Message <textarea name="message" rows="5">${t(n.message)}</textarea></label>
      <label>Signal <input type="range" name="signal" min="0" max="100" value="${n.signal}"></label>
      <label>Variant
        <select name="variant">
          <option value="standard" ${n.variant === "standard" ? "selected" : ""}>Standard Blue</option>
          <option value="emergency" ${n.variant === "emergency" ? "selected" : ""}>Emergency Red</option>
          <option value="corrupted" ${n.variant === "corrupted" ? "selected" : ""}>Corrupted Green</option>
        </select>
      </label>
      <label><input type="checkbox" name="fullscreen" ${n.fullscreen ? "checked" : ""}> Fullscreen Broadcast</label>
      <label><input type="checkbox" name="ringing" ${n.ringing ? "checked" : ""}> Ringing Animation / Sound</label>
      <div class="cybercall-composer-ringtone">
        <label class="cybercall-ringtone-select">
          <span>Ringtone</span>
          <select data-cybercall-ringtone>
            ${(e.ringtoneChoices ?? []).map(
    (s) => `<option value="${t(s.value)}" ${s.selected ? "selected" : ""}>${t(s.label)}</option>`
  ).join("")}
          </select>
        </label>
      </div>
      <div class="cybercall-composer-actions">
        <button type="button" data-cybercall-compose-action="preview">Preview Locally</button>
        <button type="button" data-cybercall-compose-action="broadcast">Broadcast to Players</button>
        <button type="button" data-cybercall-compose-action="close-active">Close Active Call</button>
      </div>
      </section>
      <section class="cybercall-console-configuration" data-cybercall-console-panel="configuration" hidden>
        <h3>Configuration</h3>
        <label>Phone number format <input type="text" name="phoneNumberFormat" value="${t(e.phoneNumberFormat ?? "")}" placeholder="###-###-####" maxlength="64"></label>
        <p>Use # for a digit, A for a letter, or * for a letter or digit. Examples: AAA-#### or ***-###. Fixed text and separators are inserted automatically. Leave blank for unrestricted numbers.</p>
        <label>Device emblem <span class="cybercall-composer-path-row"><input type="text" name="deviceEmblem" value="${t(e.deviceEmblem ?? "")}" placeholder="Path to an emblem image"><button type="button" data-cybercall-emblem-browse>Browse</button></span></label>
        <p>HoloSuite Branding’s artwork takes priority when configured. Otherwise this image is used.</p>
        <button type="button" data-cybercall-save-configuration>Save configuration</button>
        <output data-cybercall-configuration-status role="status"></output>
      </section>
    </form>
  `;
}
function xr(e, t) {
  var m;
  const n = (g, p) => g.length ? g.map((x) => `
        <li>
          <div class="cybercall-contact-avatar">
            ${x.image ? `<img src="${t(x.image)}" alt="">` : `<span>${t(x.initials)}</span>`}
          </div>
          <div class="cybercall-contact-id">
            <strong>${t(x.name)}</strong>
            <span>${t(x.number)}</span>
          </div>
          <div class="cybercall-contact-actions">
            <button type="button" data-cybercall-contact-action="call" data-contact-scope="${p}" data-contact-id="${t(x.id)}">Call</button>
            <button type="button" data-cybercall-contact-action="message" data-contact-scope="${p}" data-contact-id="${t(x.id)}">Message</button>
            <button type="button" data-cybercall-contact-action="remove" data-contact-scope="${p}" data-contact-id="${t(x.id)}">Remove</button>
          </div>
        </li>
      `).join("") : '<li class="cybercall-contacts-empty">No contacts stored.</li>', a = e.activeTab !== "group", s = e.activeTab === "group", u = (e.actors ?? []).map((g) => `<option value="${t(g.id)}">${t(g.name)}</option>`).join(""), o = e.canEditContactImages ? `
        <label>Actor
          <select name="actorId">
            <option value="">No linked actor</option>
            ${u}
          </select>
        </label>
        <label>Picture <span class="cybercall-contact-picture-row"><input type="text" name="image" placeholder="icons/..."><button type="button" data-cybercall-contact-browse>Browse</button></span></label>
        <label class="cybercall-contact-toggle"><input type="checkbox" name="managedByGM"> <span>GM replies as contact</span></label>
      ` : "";
  return `
    <section class="cybercall-contacts">
      <header class="cybercall-contacts-header">
        <div>
          <div class="cybercall-contacts-kicker">Personal Comms Directory</div>
          <h2>CyberCall Contacts${e.hasUnreadMessages ? ` <span class="cybercall-unread-label">${t(e.unreadMessageCount)}</span>` : ""}</h2>
        </div>
      </header>
      <nav class="cybercall-mode-tabs">
        <button type="button" class="active" data-cybercall-mode-tab="calls">Calls</button>
        <button type="button" data-cybercall-open-messages data-cybercall-mode-tab="messages">Messages</button>
      </nav>
      <nav class="cybercall-contact-tabs">
        <button type="button" class="${a ? "active" : ""}" data-cybercall-contact-tab="personal">Personal</button>
        <button type="button" class="${s ? "active" : ""}" data-cybercall-contact-tab="group">Group</button>
      </nav>
      <section data-cybercall-contact-panel="personal" ${a ? "" : "hidden"}>
        <ul class="cybercall-contacts-list">${n(e.contacts, "personal")}</ul>
      </section>
      <section data-cybercall-contact-panel="group" ${s ? "" : "hidden"}>
        <ul class="cybercall-contacts-list">${n(e.groupContacts, "group")}</ul>
      </section>
      <form class="cybercall-contacts-form" data-cybercall-contacts-form>
        <input type="hidden" name="scope" value="${t(e.activeTab)}">
        <label>Name <input type="text" name="name" required></label>
        <label>Number <input type="text" name="number" required></label>
        ${o}
        <button type="submit">Add Contact</button>
      </form>
      <footer class="cybercall-contacts-footer">
        <label class="cybercall-ringtone-select">
          <span>Ringtone</span>
          <select data-cybercall-ringtone>
            ${(e.ringtoneChoices ?? []).map(
    (g) => `<option value="${t(g.value)}" ${g.selected ? "selected" : ""}>${t(g.label)}</option>`
  ).join("")}
          </select>
        </label>
        ${(m = e.messageSoundOptions) != null && m.length ? `
          <label class="cybercall-ringtone-select">
            <span>Notification sound</span>
            <select data-cybercall-message-sound>
              ${e.messageSoundOptions.map(
    (g) => `<option value="${t(g.value)}" ${g.selected ? "selected" : ""}>${t(g.label)}</option>`
  ).join("")}
            </select>
          </label>
        ` : ""}
      </footer>
    </section>
  `;
}
function vr(e, t) {
  var W;
  const n = e.threads ?? [], a = e.activeThread ?? null, s = e.allContacts ?? [], u = n.length ? n.map((S) => `
        <button type="button" class="cybercall-thread ${S.active ? "active" : ""} ${S.hasRouteLabel ? "routed" : ""} ${S.hasNpcBinding ? "npc-linked" : ""}" data-cybercall-thread-id="${t(S.id)}" ${S.canLinkNpc ? `data-cybercall-npc-link-drop data-cybercall-npc-thread-id="${t(S.id)}"` : ""}>
          <span class="cybercall-thread-avatar ${t(S.avatarTone)} ${S.isGroup ? "group" : ""}">
            ${S.image ? `<img src="${t(S.image)}" alt="">` : S.isGroup ? '<i class="fa-solid fa-user-group" aria-hidden="true"></i>' : t(S.initials)}
          </span>
          <span class="cybercall-thread-body">
            <strong>${t(S.title)}</strong>
            ${S.hasRouteLabel ? `
              <span class="cybercall-thread-route-row">
                <span class="cybercall-thread-route">${t(S.routeLabel)}</span>
                ${S.canLinkNpc ? `
                  <span class="cybercall-thread-npc-state ${S.hasNpcBinding ? "linked" : "unlinked"}" title="${t(S.npcBindingStatusLabel)}">
                    ${S.hasNpcBinding ? S.npcBindingImage ? `<img src="${t(S.npcBindingImage)}" alt="">` : '<i class="fa-solid fa-link" aria-hidden="true"></i>' : '<i class="fa-solid fa-link-slash" aria-hidden="true"></i>'}
                  </span>
                ` : ""}
              </span>
            ` : ""}
            <small>${t(S.lastPreview)}</small>
          </span>
          ${S.unread ? `<span class="cybercall-thread-unread">${S.unreadCount}</span>` : ""}
        </button>
      `).join("") : e.historyStatus ? `<p role="status" class="cybercall-messages-empty">${t(e.historyStatus)}</p>` : '<div class="cybercall-messages-empty">No messages yet.</div>', o = s.map((S) => `<option value="${t(S.id)}" ${e.selectedContactId === S.id ? "selected" : ""}>${t(S.name)} - ${t(S.number)}</option>`).join(""), f = e.canReplyAs ? `
      <label>
        <span>Reply As</span>
        <select name="replyAs">
          ${(e.replyAsChoices ?? []).map(
    (S) => `<option value="${t(S.id)}" ${S.selected ? "selected" : ""}>${t(S.label)}</option>`
  ).join("")}
        </select>
      </label>
    ` : "", m = e.canSendAs ? `
      <label>
        <span>Send As</span>
        <select name="sendAs">
          ${(e.sendAsChoices ?? []).map(
    (S) => `<option value="${t(S.id)}" ${S.selected ? "selected" : ""}>${t(S.label)}</option>`
  ).join("")}
        </select>
      </label>
    ` : "", g = e.isThreadReply ? `
      <div class="cybercall-thread-reply-target">
        <span>To</span>
        <strong>${t(e.threadReplyLabel ?? "")}</strong>
      </div>
    ` : `
      <label>
        <span>To</span>
        <select name="contactId" ${s.length ? "" : "disabled"}>
          ${o}
        </select>
      </label>
    `, p = (W = a == null ? void 0 : a.messages) != null && W.length ? a.messages.map((S) => `
        <article class="cybercall-message ${S.isMine ? "mine" : ""} ${S.isEvent ? "event" : ""}">
          <strong>${t(S.senderName)}</strong>
          <p>${t(S.body)}</p>
          ${e.showMessageTimestamps ? `<time>${t(S.createdAtLabel ?? S.createdAt)}</time>` : ""}
        </article>
      `).join("") : '<div class="cybercall-messages-empty">Select a thread or send a new message.</div>', x = (e.groupMemberChoices ?? []).length ? (e.groupMemberChoices ?? []).map((S) => `
        <label>
          <input type="checkbox" name="memberUserIds" value="${t(S.id)}">
          <span>${t(S.name)}${S.active ? "" : " (offline)"}</span>
        </label>
      `).join("") : "<p>No other player users are available.</p>", P = (e.groupNpcMemberChoices ?? []).map((S) => `
        <label>
          <input type="checkbox" name="memberActorIds" value="${t(S.actorId)}">
          <span>${t(S.name)}</span>
        </label>
      `).join(""), U = `
    <form class="cybercall-group-form" data-cybercall-group-form>
      <label class="cybercall-group-name">
        <span>Group Name</span>
        <input type="text" name="groupName" maxlength="80" autocomplete="off" placeholder="Night City Crew" required>
      </label>
      <fieldset>
        <legend>Players</legend>
        <div class="cybercall-group-members">${x}</div>
      </fieldset>
      ${P ? `<fieldset>
        <legend>NPCs</legend>
        <div class="cybercall-group-members">${P}</div>
      </fieldset>` : ""}
      <button type="submit" ${e.hasGroupMemberChoices ? "" : "disabled"}>Create Group</button>
    </form>
  `, B = a != null && a.showNpcLinkPanel ? `
    <section class="cybercall-npc-link-panel ${a.hasNpcBinding ? "linked" : "unlinked"}" data-cybercall-npc-link-drop data-cybercall-npc-thread-id="${t(a.id)}">
      <span class="cybercall-npc-link-avatar">
        ${a.npcBindingImage ? `<img src="${t(a.npcBindingImage)}" alt="">` : `<span>${t(a.npcBindingInitials)}</span>`}
      </span>
      <span class="cybercall-npc-link-copy">
        <small>NPC Identity</small>
        <strong>${t(a.npcBindingStatusLabel)}</strong>
        <em>${a.hasNpcBinding ? a.npcPortraitRevealed ? "Portrait shared with player" : "Portrait visible to GM only" : "Drop an Actor or Actor-backed Token here to link it."}</em>
      </span>
      ${a.hasNpcBinding ? `
        <span class="cybercall-npc-link-actions">
          <button type="button" data-cybercall-npc-action="toggle-reveal" data-cybercall-npc-thread-id="${t(a.id)}">${a.npcPortraitRevealed ? "Hide Portrait" : "Share Portrait"}</button>
          <button type="button" data-cybercall-npc-action="change" data-cybercall-npc-thread-id="${t(a.id)}">Change</button>
          <button type="button" data-cybercall-npc-action="unlink" data-cybercall-npc-thread-id="${t(a.id)}">Unlink</button>
        </span>
      ` : ""}
    </section>
  ` : "";
  return `
    <section class="cybercall-messages ${e.isFoundryV13Plus ? "cybercall-modern-messages" : ""}" data-cybercall-active-thread="${t(e.activeThreadId ?? "")}">
      <nav class="cybercall-mode-tabs">
        <button type="button" data-cybercall-message-action="open-calls" data-cybercall-mode-tab="calls">Calls</button>
        <button type="button" class="active" data-cybercall-mode-tab="messages">Messages</button>
      </nav>
      <aside class="cybercall-thread-list">
        <header>
          <h2>
            Messages
            ${e.gmViewPlayerMessagesEnabled ? `
              <span class="cybercall-gm-visibility" title="GM visibility is enabled: GMs can view player conversations." aria-label="GM visibility is enabled: GMs can view player conversations." tabindex="0">
                <i class="fa-solid fa-eye" aria-hidden="true"></i>
              </span>
            ` : ""}
          </h2>
          <div class="cybercall-message-header-actions">
            <button type="button" data-cybercall-message-action="new">New</button>
            <button type="button" data-cybercall-message-action="new-group">New Group</button>
            <button type="button" data-cybercall-message-action="refresh">Refresh</button>
          </div>
        </header>
        ${e.pendingCount ? `<p role="status">In outbox: ${Number(e.pendingCount)}</p>` : ""}
        ${u}
      </aside>
      <main class="cybercall-conversation ${a != null && a.showNpcLinkPanel ? "has-npc-link" : ""}">
        <header>
          <div class="cybercall-conversation-identity">
            ${a ? `
              <span class="cybercall-conversation-avatar ${t(a.avatarTone)} ${a.isGroup ? "group" : ""}">
                ${a.image ? `<img src="${t(a.image)}" alt="">` : a.isGroup ? '<i class="fa-solid fa-user-group" aria-hidden="true"></i>' : t(a.initials)}
              </span>
            ` : ""}
            <div>
              <div class="cybercall-contacts-kicker" ${a != null && a.isGroup ? `title="${t(a.groupRoster)}"` : ""}>${a ? t(a.subtitle) : e.isComposingNewGroup ? "Private Channel" : "Secure Channel"}</div>
              <h3>${a ? t(a.title) : e.isComposingNewGroup ? "Create Group Chat" : "New Message"}</h3>
            </div>
          </div>
          ${e.canDeleteThread ? '<button type="button" class="cybercall-delete-thread" data-cybercall-message-action="delete-thread">Delete Thread</button>' : ""}
        </header>
        ${B}
        ${e.isComposingNewGroup ? U : `
          <div class="cybercall-message-log">${p}</div>
          <form class="cybercall-message-form ${e.canReplyAs ? "has-reply-as" : ""} ${e.canSendAs ? "has-send-as" : ""}" data-cybercall-message-form>
            ${g}
            ${f}
            ${m}
            <textarea name="body" rows="3" placeholder="Type message..." required></textarea>
            <button type="submit" ${s.length ? "" : "disabled"}>Send</button>
          </form>
        `}
      </main>
    </section>
  `;
}
const Xe = {
  callerName: "UNKNOWN CALLER",
  subtitle: "Unidentified Signal",
  image: "",
  message: "Incoming transmission...",
  signal: 100,
  variant: "standard",
  fullscreen: !1,
  ringing: !0,
  accepted: !1,
  canAccept: !0,
  canDecline: !0,
  allowBroadcast: !0,
  outgoing: !1
}, Fs = /* @__PURE__ */ new Set(["standard", "emergency", "corrupted"]);
function ya(e) {
  const t = Number(e);
  return Number.isNaN(t) ? Xe.signal : Math.min(100, Math.max(0, Math.round(t)));
}
function qs(e) {
  const t = ya(e), n = (100 - t) / 100;
  return {
    signalQuality: t >= 90 ? "clear" : t >= 65 ? "weak" : t >= 35 ? "poor" : "critical",
    glitchShift: Math.round(n * 7 * 100) / 100,
    glitchInterval: Math.round((1.4 + 6.6 * (1 - n)) * 100) / 100
  };
}
function xt(e) {
  return String(e).split(/\s+/).filter(Boolean).slice(0, 2).map((t) => {
    var n;
    return (n = t[0]) == null ? void 0 : n.toUpperCase();
  }).join("") || "?";
}
function mn() {
  var e;
  return (e = foundry == null ? void 0 : foundry.utils) != null && e.randomID ? foundry.utils.randomID() : crypto != null && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function _t(e = {}) {
  var s;
  const t = Array.isArray(e.targetUserIds) ? e.targetUserIds.map((u) => String(u)).filter(Boolean) : [], n = Array.isArray(e.targetUserNames) ? e.targetUserNames.map((u) => String(u)).filter(Boolean) : [], a = {
    ...Xe,
    ...e,
    id: String(e.id ?? mn()),
    callerName: String(e.callerName ?? Xe.callerName),
    subtitle: String(e.subtitle ?? Xe.subtitle),
    image: String(e.image ?? Xe.image),
    message: String(e.message ?? Xe.message),
    signal: ya(e.signal ?? Xe.signal),
    variant: Fs.has(e.variant) ? e.variant : Xe.variant,
    fullscreen: !!(e.fullscreen ?? Xe.fullscreen),
    ringing: e.ringing !== !1 && e.accepted !== !0,
    accepted: e.accepted === !0,
    canAccept: e.canAccept !== !1,
    canDecline: e.canDecline !== !1,
    allowBroadcast: e.allowBroadcast !== !1,
    outgoing: e.outgoing === !0,
    callerUserId: String(e.callerUserId ?? ""),
    contactNumber: String(e.contactNumber ?? ""),
    targetUserIds: t,
    targetUserNames: n
  };
  return a.initials = xt(a.callerName), Object.assign(a, qs(a.signal)), a.showBroadcast = !!((s = game == null ? void 0 : game.user) != null && s.isGM && a.allowBroadcast), a.isStandard = a.variant === "standard", a.isEmergency = a.variant === "emergency", a.isCorrupted = a.variant === "corrupted", a.isIncoming = !a.accepted, a.hasTargets = a.targetUserIds.length > 0, a.recipientLabel = a.hasTargets ? a.targetUserNames.join(", ") : "All players", a.directionLabel = a.outgoing ? `Calling ${a.recipientLabel}` : `From ${a.callerName}`, a.kicker = a.outgoing ? "Calling" : a.isEmergency ? "Emergency transmission" : a.isCorrupted ? "Unstable transmission" : a.fullscreen ? "Incoming broadcast" : "Incoming transmission", a;
}
function Ve(e = {}) {
  const t = Array.isArray(e.userIds) ? e.userIds.map((n) => String(n)).filter(Boolean) : e.userId ? [String(e.userId)] : [];
  return {
    id: String(e.id ?? mn()),
    name: String(e.name ?? "").trim(),
    number: String(e.number ?? "").trim(),
    image: String(e.image ?? e.img ?? "").trim(),
    actorId: String(e.actorId ?? "").trim(),
    userId: String(e.userId ?? t[0] ?? "").trim(),
    userIds: t,
    managedByGM: e.managedByGM === !0,
    isNpc: e.isNpc === !0 || !!e.actorId || e.managedByGM === !0,
    initials: xt(e.name)
  };
}
function js(e) {
  var a, s, u;
  const t = (e == null ? void 0 : e.document) ?? e, n = String(
    ((a = t == null ? void 0 : t.getTextureSrc) == null ? void 0 : a.call(t)) || ((s = t == null ? void 0 : t.texture) == null ? void 0 : s.src) || (t == null ? void 0 : t.img) || ((u = e == null ? void 0 : e.texture) == null ? void 0 : u.src) || ""
  ).trim();
  return n.includes("*") ? "" : n;
}
function Fn(e) {
  return !e || /(?:^|\/)mystery-man(?:-[^/.]+)?\.svg(?:$|\?)/i.test(e);
}
function Rn(e) {
  var W, S, j, k, X, oe, pe, ne, $e, Se, De;
  if (!e) return "";
  const t = typeof game < "u" ? game : globalThis.game, n = typeof canvas < "u" ? canvas : globalThis.canvas, a = String(e.avatar ?? ((W = e._source) == null ? void 0 : W.avatar) ?? "").trim();
  if (e.isGM === !0) return Fn(a) ? "" : a;
  const s = ba(e), u = String((s == null ? void 0 : s.id) ?? (s == null ? void 0 : s._id) ?? ""), o = Array.isArray((S = n == null ? void 0 : n.tokens) == null ? void 0 : S.placeables) ? n.tokens.placeables : [], f = String(((j = t == null ? void 0 : t.user) == null ? void 0 : j.id) ?? "") === String(e.id ?? "") ? ((k = n == null ? void 0 : n.tokens) == null ? void 0 : k.controlled) ?? [] : [], m = ((X = s == null ? void 0 : s.getActiveTokens) == null ? void 0 : X.call(s, !0, !0)) ?? [], g = o.find((ce) => {
    var Ue, Ke;
    const Ie = String(((Ue = ce == null ? void 0 : ce.actor) == null ? void 0 : Ue.id) ?? ((Ke = ce == null ? void 0 : ce.document) == null ? void 0 : Ke.actorId) ?? (ce == null ? void 0 : ce.actorId) ?? "");
    return u && Ie === u;
  }), p = o.find((ce) => {
    var Ue, Ke;
    const Ie = (ce == null ? void 0 : ce.actor) ?? ((Ue = ce == null ? void 0 : ce.document) == null ? void 0 : Ue.actor);
    return Number(((Ke = Ie == null ? void 0 : Ie.ownership) == null ? void 0 : Ke[e.id]) ?? 0) >= 3;
  }), P = [...s ? f.filter(
    (ce) => {
      var Ie, Ue;
      return String(((Ie = ce == null ? void 0 : ce.actor) == null ? void 0 : Ie.id) ?? ((Ue = ce == null ? void 0 : ce.document) == null ? void 0 : Ue.actorId) ?? (ce == null ? void 0 : ce.actorId) ?? "") === u;
    }
  ) : f, ...m, g, ...s ? [] : [p]].filter(Boolean).map(js).find(Boolean) ?? "";
  if (P) return P;
  const U = String(
    ((pe = (oe = s == null ? void 0 : s.prototypeToken) == null ? void 0 : oe.texture) == null ? void 0 : pe.src) || ((Se = ($e = (ne = s == null ? void 0 : s._source) == null ? void 0 : ne.prototypeToken) == null ? void 0 : $e.texture) == null ? void 0 : Se.src) || ""
  ).trim();
  if (U && !U.includes("*") && !Fn(U))
    return U;
  const B = String((s == null ? void 0 : s.img) ?? ((De = s == null ? void 0 : s._source) == null ? void 0 : De.img) ?? "").trim();
  return Fn(B) ? Fn(a) ? "" : a : B;
}
function ba(e) {
  var a, s, u;
  if (!e) return null;
  const t = typeof game < "u" ? game : globalThis.game, n = [e.character, e.characterId, (a = e._source) == null ? void 0 : a.character];
  for (const o of n) {
    const f = typeof o == "string" ? o : (o == null ? void 0 : o.id) ?? (o == null ? void 0 : o._id), m = f ? (u = (s = t == null ? void 0 : t.actors) == null ? void 0 : s.get) == null ? void 0 : u.call(s, f) : null;
    if (m) return m;
    if (o && typeof o == "object" && o.name) return o;
  }
  return null;
}
function ut(e, t = "") {
  var a;
  const n = (e == null ? void 0 : e.isGM) === !0 ? "" : String(((a = ba(e)) == null ? void 0 : a.name) ?? "").trim();
  return n || String((e == null ? void 0 : e.name) ?? "").trim() || t;
}
function ha(e, t = "Player") {
  const n = ut(e, t), a = String((e == null ? void 0 : e.id) ?? "");
  return {
    id: `user-${a}`,
    name: n,
    number: `@${String((e == null ? void 0 : e.name) ?? "").trim() || n}`,
    image: Rn(e),
    userId: a,
    userIds: a ? [a] : [],
    isNpc: !1,
    managedByGM: !1
  };
}
function xa() {
  var e, t, n;
  return ((t = (e = globalThis.foundry) == null ? void 0 : e.applications) == null ? void 0 : t.api) ?? ((n = foundry == null ? void 0 : foundry.applications) == null ? void 0 : n.api) ?? null;
}
function va() {
  var e, t, n;
  return ((t = (e = globalThis.foundry) == null ? void 0 : e.appv1) == null ? void 0 : t.api) ?? ((n = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : n.api) ?? null;
}
function Vs(e = {}, t = {}) {
  var a, s, u;
  const n = ((s = (a = globalThis.foundry) == null ? void 0 : a.utils) == null ? void 0 : s.mergeObject) ?? ((u = foundry == null ? void 0 : foundry.utils) == null ? void 0 : u.mergeObject);
  return typeof n == "function" ? n(e, t, { inplace: !1 }) : { ...e, ...t };
}
function Ks() {
  var e, t, n, a, s;
  return ((n = (t = (e = globalThis.foundry) == null ? void 0 : e.utils) == null ? void 0 : t.randomID) == null ? void 0 : n.call(t, 8)) ?? ((s = (a = foundry == null ? void 0 : foundry.utils) == null ? void 0 : a.randomID) == null ? void 0 : s.call(a, 8)) ?? Math.random().toString(36).slice(2, 10);
}
function sa(e = {}) {
  return {
    id: String(e.id ?? `legacy-application-${Ks()}`),
    tag: e.tag ?? "section",
    classes: Array.isArray(e.classes) ? e.classes : [],
    window: {
      title: e.title ?? "",
      icon: e.icon,
      resizable: e.resizable === !0
    },
    position: {
      width: Number(e.width ?? 600),
      height: e.height === "auto" ? "auto" : Number(e.height ?? 600)
    }
  };
}
function zs() {
  var t, n, a;
  const e = Number(((n = (t = globalThis.game) == null ? void 0 : t.release) == null ? void 0 : n.generation) ?? ((a = game == null ? void 0 : game.release) == null ? void 0 : a.generation));
  return Number.isFinite(e) ? e : null;
}
function Ys() {
  const e = zs();
  return e === null || e >= 13;
}
function Ca(e) {
  return class extends e {
    constructor(a = {}) {
      const s = Vs(new.target.defaultOptions ?? {}, a);
      super(sa(s));
      Oe(this, "_v1Options");
      this._v1Options = s;
    }
    static get defaultOptions() {
      return {};
    }
    static get DEFAULT_OPTIONS() {
      return sa(this.defaultOptions ?? {});
    }
    activateListeners(a) {
    }
    async _renderHTML(a, s) {
      var g, p, x;
      const u = typeof this.getData == "function" ? await this.getData() : {}, o = ((g = this._v1Options) == null ? void 0 : g.template) ?? ((p = this.options) == null ? void 0 : p.template) ?? ((x = this.constructor.defaultOptions) == null ? void 0 : x.template);
      if (!o) return document.createDocumentFragment();
      const f = await globalThis.renderTemplate(o, u), m = document.createElement("template");
      return m.innerHTML = f.trim(), m.content;
    }
    _activateV1Form(a) {
      var u, o;
      if (typeof this._updateObject != "function") return;
      const s = (u = a.matches) != null && u.call(a, "form") ? a : (o = a.querySelector) == null ? void 0 : o.call(a, "form");
      s instanceof HTMLFormElement && s.addEventListener("submit", async (f) => {
        var g;
        f.preventDefault(), f.stopPropagation();
        const m = new FormData(s);
        await this._updateObject(f, m), ((g = this._v1Options) == null ? void 0 : g.closeOnSubmit) === !0 && await this.close();
      });
    }
    _replaceHTML(a, s, u) {
      var p, x, P, U;
      s.replaceChildren(a);
      const o = globalThis.jQuery ?? globalThis.$, f = ((p = s.closest) == null ? void 0 : p.call(s, ".window-app, .app, .application")) ?? s, m = o ? o(f) : f;
      try {
        Object.defineProperty(this, "element", {
          value: m,
          configurable: !0,
          writable: !0
        });
      } catch {
        try {
          this.element = m;
        } catch {
        }
      }
      const g = (x = this._v1Options) == null ? void 0 : x.classes;
      Array.isArray(g) && g.length && (s.classList.add(...g), (U = (P = s.closest) == null ? void 0 : P.call(s, ".window-app, .app, .application")) == null || U.classList.add(...g)), this._activateV1Form(s), typeof this.activateListeners == "function" && this.activateListeners(o ? o(s) : s);
    }
  };
}
function Hs() {
  const e = xa(), t = va(), n = globalThis.Application ?? (t == null ? void 0 : t.Application) ?? (e == null ? void 0 : e.ApplicationV1) ?? globalThis.FormApplication ?? (t == null ? void 0 : t.FormApplication) ?? (e == null ? void 0 : e.FormApplication);
  if (n) return n;
  const a = e == null ? void 0 : e.ApplicationV2;
  return a ? Ca(a) : null;
}
function Ws() {
  const e = xa(), t = va(), n = globalThis.FormApplication ?? (t == null ? void 0 : t.FormApplication) ?? (e == null ? void 0 : e.FormApplication) ?? globalThis.Application ?? (t == null ? void 0 : t.Application) ?? (e == null ? void 0 : e.ApplicationV1);
  if (n) return n;
  const a = e == null ? void 0 : e.ApplicationV2;
  return a ? Ca(a) : Hs();
}
function Js() {
  var n, a, s, u, o, f;
  const e = ((a = (n = globalThis.foundry) == null ? void 0 : n.appv1) == null ? void 0 : a.api) ?? ((s = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : s.api) ?? null, t = ((o = (u = globalThis.foundry) == null ? void 0 : u.applications) == null ? void 0 : o.api) ?? ((f = foundry == null ? void 0 : foundry.applications) == null ? void 0 : f.api) ?? null;
  return globalThis.Application ?? (e == null ? void 0 : e.Application) ?? (t == null ? void 0 : t.ApplicationV1) ?? globalThis.FormApplication ?? (e == null ? void 0 : e.FormApplication) ?? (t == null ? void 0 : t.FormApplication) ?? (t == null ? void 0 : t.ApplicationV2);
}
function Zs(e) {
  var ht, Nt, Mt, ot;
  const {
    moduleId: t,
    templatePath: n,
    composerTemplatePath: a,
    contactsTemplatePath: s,
    messagesTemplatePath: u,
    phoneTemplatePath: o,
    escapeHTML: f,
    getDefaultComposerData: m,
    getActorChoices: g,
    getPlayerChoices: p,
    getContacts: x,
    getGroupContacts: P,
    getMessageContext: U,
    getCallHistory: B,
    messageHistoryStatus: W,
    bindPhoneNavigation: S,
    getRingtoneChoices: j,
    getMessageSoundOptions: k,
    getSoundPath: X,
    getActiveContactsTab: oe,
    getContactsPlayerChoices: pe,
    getSelectedContactsPlayerId: ne,
    getPlayerContacts: $e,
    canEditContactImages: Se,
    bindCallControls: De,
    bindComposerControls: ce,
    bindContactsControls: Ie,
    bindMessagesControls: Ue,
    stopRinging: Ke,
    clearActiveCall: Ae,
    clearActiveComposer: st,
    clearActiveContacts: Fe,
    clearActiveMessages: St,
    clearActivePhone: Pe
  } = e, ke = (Nt = (ht = foundry == null ? void 0 : foundry.applications) == null ? void 0 : ht.api) == null ? void 0 : Nt.ApplicationV2, Ye = (ot = (Mt = foundry == null ? void 0 : foundry.applications) == null ? void 0 : Mt.api) == null ? void 0 : ot.HandlebarsApplicationMixin, tt = Js(), dt = Ys();
  function ze() {
    var Te;
    const F = x(), G = P(), E = oe(), R = ne(), { unreadCount: ee } = U();
    return {
      contacts: F,
      groupContacts: G,
      hasContacts: F.length > 0,
      hasGroupContacts: G.length > 0,
      activeTab: E,
      isPersonalTab: E === "personal",
      isPlayerTab: E === "player",
      players: pe(),
      playerContacts: (Te = game.user) != null && Te.isGM ? $e(R) : [],
      hideContactEditor: E === "player" && !R,
      isGroupTab: E === "group",
      canEditContactImages: Se(),
      canManageNpcContacts: Se(),
      actors: g(),
      unreadMessageCount: ee,
      hasUnreadMessages: ee > 0,
      ringtoneChoices: j(),
      messageSoundOptions: k(),
      currentRingtone: X()
    };
  }
  function He() {
    const F = m();
    return {
      call: F,
      previewCall: _t({ ...F, fullscreen: !1 }),
      actors: g(),
      players: p(),
      ringtoneChoices: j(),
      phoneNumberFormat: game.settings.get(t, "phoneNumberFormat"),
      deviceEmblem: game.settings.get(t, "deviceEmblem")
    };
  }
  function ge(F, G = null, E = null) {
    if (E) return { call: E, isCallScreen: !0 };
    const R = F === "messages", ee = F === "history", Te = F === "settings", xn = !R && !ee && !Te, nn = R ? U(G) : ze();
    return {
      ...nn,
      mode: F,
      inPhone: !0,
      isMessagesMode: R,
      isHistoryMode: ee,
      isSettingsMode: Te,
      isContactsMode: xn,
      history: ee ? B() : [],
      historyStatus: ee ? W() : nn.historyStatus
    };
  }
  let qe;
  async function yt() {
    var E, R;
    const F = (E = foundry == null ? void 0 : foundry.applications) == null ? void 0 : E.handlebars, G = ((R = F == null ? void 0 : F.loadTemplates) == null ? void 0 : R.bind(F)) ?? globalThis.loadTemplates;
    qe ?? (qe = Promise.resolve(G([
      n,
      s,
      u
    ])).catch((ee) => {
      throw qe = void 0, ee;
    })), await qe;
  }
  function Bt(F) {
    return F.isCallScreen ? hr(F.call, f) : F.isMessagesMode ? vr(F, f) : xr(F, f);
  }
  function nt(F) {
    const G = document.createElement("template");
    G.innerHTML = F.trim();
    const E = G.content.firstElementChild;
    return {
      main: E instanceof HTMLElement ? E : document.createElement("div")
    };
  }
  function bt(F, G = null) {
    if (F.callData) {
      De(F, G);
      return;
    }
    S(F, G), F.mode === "messages" ? Ue(F, G) : Ie(F, G);
  }
  class jt extends tt {
    constructor(E, R = {}) {
      super(R);
      Oe(this, "callData");
      this.callData = _t(E);
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "cybercall-overlay",
        title: "CyberCall",
        template: n,
        classes: ["cybercall-app"],
        popOut: !0,
        resizable: !0,
        width: Math.min(444, window.innerWidth - 16),
        height: Math.min(752, window.innerHeight - 24)
      });
    }
    getData() {
      return {
        call: this.callData
      };
    }
    async _renderInner(E) {
      try {
        return await super._renderInner(E);
      } catch (R) {
        return console.warn(`${t} | Template render failed, using inline fallback.`, R), $(hr(this.callData, f));
      }
    }
    activateListeners(E) {
      super.activateListeners(E), De(this, E);
    }
    async close(E) {
      return Ae(this), Ke(), super.close(E);
    }
  }
  class At extends tt {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "cybercall-composer",
        title: "CyberCall Composer",
        template: a,
        classes: ["cybercall-composer-app"],
        popOut: !0,
        resizable: !0,
        width: Math.min(1080, window.innerWidth - 24),
        height: Math.min(730, window.innerHeight - 24)
      });
    }
    getData() {
      return He();
    }
    async _renderInner(G) {
      try {
        return await yt(), await super._renderInner(G);
      } catch (E) {
        return console.warn(`${t} | Composer template render failed, using inline fallback.`, E), $(aa(G, f));
      }
    }
    activateListeners(G) {
      super.activateListeners(G), ce(this, G);
    }
    async close(G) {
      return st(this), super.close(G);
    }
  }
  class Vt extends tt {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "cybercall-contacts",
        title: "CyberCall Contacts",
        template: s,
        classes: ["cybercall-contacts-app"],
        popOut: !0,
        resizable: !0,
        width: 500,
        height: 620
      });
    }
    getData() {
      return ze();
    }
    async _renderInner(G) {
      try {
        return await super._renderInner(G);
      } catch (E) {
        return console.warn(`${t} | Contacts template render failed, using inline fallback.`, E), $(xr(G, f));
      }
    }
    activateListeners(G) {
      super.activateListeners(G), Ie(this, G);
    }
    async close(G) {
      return Fe(this), super.close(G);
    }
  }
  class Xt extends tt {
    constructor(E = "calls", R = null, ee = {}) {
      super(ee);
      Oe(this, "mode");
      Oe(this, "contact");
      Oe(this, "callData", null);
      this.mode = E, this.contact = R;
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "cybercall-phone",
        title: "CyberCall",
        template: o,
        classes: ["cybercall-phone-app"],
        popOut: !0,
        resizable: !0,
        width: Math.min(444, window.innerWidth - 16),
        height: Math.min(752, window.innerHeight - 24)
      });
    }
    getData() {
      return ge(this.mode, this.contact, this.callData);
    }
    async _renderInner(E) {
      try {
        return await yt(), await super._renderInner(E);
      } catch (R) {
        return console.warn(`${t} | Phone template render failed, using inline fallback.`, R), $(Bt(E));
      }
    }
    activateListeners(E) {
      super.activateListeners(E), bt(this, E);
    }
    async close(E) {
      return Pe(this), super.close(E);
    }
  }
  class en extends tt {
    constructor(E = null, R = {}) {
      super(R);
      Oe(this, "contact");
      this.contact = E;
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "cybercall-messages",
        title: "CyberCall Messages",
        template: u,
        classes: ["cybercall-messages-app"],
        popOut: !0,
        resizable: !0,
        width: 720,
        height: 640
      });
    }
    getData() {
      return U(this.contact);
    }
    async _renderInner(E) {
      try {
        return await super._renderInner(E);
      } catch (R) {
        return console.warn(`${t} | Messages template render failed, using inline fallback.`, R), $(vr(E, f));
      }
    }
    activateListeners(E) {
      super.activateListeners(E), Ue(this, E);
    }
    async close(E) {
      return St(this), super.close(E);
    }
  }
  function tn() {
    var F;
    return !dt || !ke || !Ye ? null : (F = class extends Ye(ke) {
      constructor(R, ee = {}) {
        super(ee);
        Oe(this, "callData");
        this.callData = _t(R);
      }
      async _prepareContext(R) {
        return {
          ...await super._prepareContext(R),
          call: this.callData
        };
      }
      async _renderHTML(R, ee) {
        try {
          return await super._renderHTML(R, ee);
        } catch (Te) {
          return console.warn(`${t} | Template render failed, using inline fallback.`, Te), nt(hr(this.callData, f));
        }
      }
      _onRender(R, ee) {
        var Te;
        (Te = super._onRender) == null || Te.call(this, R, ee), De(this);
      }
      async close(R) {
        return Ae(this), Ke(), super.close(R);
      }
    }, Oe(F, "DEFAULT_OPTIONS", {
      id: "cybercall-overlay",
      tag: "section",
      classes: ["cybercall-app"],
      window: {
        title: "CyberCall",
        resizable: !0
      },
      position: {
        width: Math.min(444, window.innerWidth - 16),
        height: Math.min(752, window.innerHeight - 24)
      }
    }), Oe(F, "PARTS", {
      main: {
        template: n
      }
    }), F);
  }
  function Kt() {
    var F;
    return !dt || !ke || !Ye ? null : (F = class extends Ye(ke) {
      async _prepareContext(E) {
        return {
          ...await super._prepareContext(E),
          ...He()
        };
      }
      async _renderHTML(E, R) {
        try {
          return await yt(), await super._renderHTML(E, R);
        } catch (ee) {
          return console.warn(`${t} | Composer template render failed, using inline fallback.`, ee), nt(aa(E, f));
        }
      }
      _onRender(E, R) {
        var ee;
        (ee = super._onRender) == null || ee.call(this, E, R), ce(this);
      }
      async close(E) {
        return st(this), super.close(E);
      }
    }, Oe(F, "DEFAULT_OPTIONS", {
      id: "cybercall-composer",
      tag: "section",
      classes: ["cybercall-composer-app"],
      window: {
        title: "CyberCall Composer",
        resizable: !0
      },
      position: {
        width: Math.min(1080, window.innerWidth - 24),
        height: Math.min(730, window.innerHeight - 24)
      }
    }), Oe(F, "PARTS", {
      main: {
        template: a
      }
    }), F);
  }
  function zt() {
    var F;
    return !dt || !ke || !Ye ? null : (F = class extends Ye(ke) {
      async _prepareContext(E) {
        return {
          ...await super._prepareContext(E),
          ...ze()
        };
      }
      async _renderHTML(E, R) {
        try {
          return await super._renderHTML(E, R);
        } catch (ee) {
          return console.warn(`${t} | Contacts template render failed, using inline fallback.`, ee), nt(xr(E, f));
        }
      }
      _onRender(E, R) {
        var ee;
        (ee = super._onRender) == null || ee.call(this, E, R), Ie(this);
      }
      async close(E) {
        return Fe(this), super.close(E);
      }
    }, Oe(F, "DEFAULT_OPTIONS", {
      id: "cybercall-contacts",
      tag: "section",
      classes: ["cybercall-contacts-app"],
      window: {
        title: "CyberCall Contacts",
        resizable: !0
      },
      position: {
        width: 500,
        height: 620
      }
    }), Oe(F, "PARTS", {
      main: {
        template: s
      }
    }), F);
  }
  function it() {
    var F;
    return !dt || !ke || !Ye ? null : (F = class extends Ye(ke) {
      constructor(R = "calls", ee = null, Te = {}) {
        super(Te);
        Oe(this, "mode");
        Oe(this, "contact");
        Oe(this, "callData", null);
        this.mode = R, this.contact = ee;
      }
      async _prepareContext(R) {
        return {
          ...await super._prepareContext(R),
          ...ge(this.mode, this.contact, this.callData)
        };
      }
      async _renderHTML(R, ee) {
        try {
          return await yt(), await super._renderHTML(R, ee);
        } catch (Te) {
          return console.warn(`${t} | Phone template render failed, using inline fallback.`, Te), nt(Bt(R));
        }
      }
      _onRender(R, ee) {
        var Te;
        (Te = super._onRender) == null || Te.call(this, R, ee), bt(this);
      }
      async close(R) {
        return Pe(this), super.close(R);
      }
    }, Oe(F, "DEFAULT_OPTIONS", {
      id: "cybercall-phone",
      tag: "section",
      classes: ["cybercall-phone-app"],
      window: {
        title: "CyberCall",
        resizable: !0
      },
      position: {
        width: Math.min(444, window.innerWidth - 16),
        height: Math.min(752, window.innerHeight - 24)
      }
    }), Oe(F, "PARTS", {
      main: {
        template: o
      }
    }), F);
  }
  function It() {
    var F;
    return !dt || !ke || !Ye ? null : (F = class extends Ye(ke) {
      constructor(R = null, ee = {}) {
        super(ee);
        Oe(this, "contact");
        this.contact = R;
      }
      async _prepareContext(R) {
        return {
          ...await super._prepareContext(R),
          ...U(this.contact)
        };
      }
      async _renderHTML(R, ee) {
        try {
          return await super._renderHTML(R, ee);
        } catch (Te) {
          return console.warn(`${t} | Messages template render failed, using inline fallback.`, Te), nt(vr(R, f));
        }
      }
      _onRender(R, ee) {
        var Te;
        (Te = super._onRender) == null || Te.call(this, R, ee), Ue(this);
      }
      async close(R) {
        return St(this), super.close(R);
      }
    }, Oe(F, "DEFAULT_OPTIONS", {
      id: "cybercall-messages",
      tag: "section",
      classes: ["cybercall-messages-app"],
      window: {
        title: "CyberCall Messages",
        resizable: !0
      },
      position: {
        width: 720,
        height: 640
      }
    }), Oe(F, "PARTS", {
      main: {
        template: u
      }
    }), F);
  }
  return {
    CyberCallApplication: tn() ?? jt,
    CyberCallComposer: Kt() ?? At,
    CyberCallContacts: zt() ?? Vt,
    CyberCallMessages: It() ?? en,
    CyberCallPhone: it() ?? Xt
  };
}
const C = "cybercall", mt = `module.${C}`, Qs = `modules/${C}/templates/cybercall.hbs`, Xs = `modules/${C}/templates/cybercall-composer.hbs`, ei = `modules/${C}/templates/cybercall-contacts.hbs`, ti = `modules/${C}/templates/cybercall-messages.hbs`, ni = `modules/${C}/templates/cybercall-phone.hbs`, ri = `modules/${C}/templates/ringtone-settings.hbs`, pt = "phoneMessage", wa = 3, Pr = {
  "": "Silent",
  [`modules/${C}/audio/Ringtone1.ogg`]: "Ringtone 1",
  [`modules/${C}/audio/Ringtone2.ogg`]: "Ringtone 2",
  [`modules/${C}/audio/Ringtone3.ogg`]: "Ringtone 3"
}, Sa = `modules/${C}/audio/Ringtone1.ogg`;
function Vn(e) {
  if (typeof e != "string") return "";
  const t = e.trim();
  if (!t || t.length > 2048 || /[\x00-\x1f<>"'\\]/.test(t) || t.startsWith("//")) return "";
  try {
    const n = new URL(t, "https://world.invalid/");
    return !/^https?:$/.test(n.protocol) || n.username || n.password ? "" : /\.(png|webp|svg|jpe?g|gif|avif)$/i.test(n.pathname) ? t : "";
  } catch {
    return "";
  }
}
function ai(e, t) {
  var n;
  for (const a of ["cybercall", "holosuite-core"])
    try {
      const s = ((n = e == null ? void 0 : e.getBranding) == null ? void 0 : n.call(e, a)) ?? {}, u = Vn(s.logo) || Vn(s.iconImage);
      if (u) return { image: u, icon: "" };
      if (typeof s.icon == "string" && /^fa-[a-z0-9-]+$/.test(s.icon)) return { image: "", icon: s.icon };
    } catch {
    }
  return { image: Vn(t), icon: "" };
}
function Jn(e) {
  var a, s, u;
  let t = "";
  try {
    t = game.settings.get("cybercall", "deviceEmblem") ?? "";
  } catch {
  }
  const n = ai((u = (s = (a = game.modules) == null ? void 0 : a.get) == null ? void 0 : s.call(a, "holosuite-core")) == null ? void 0 : u.api, t);
  e.querySelectorAll(".cybercall-hardware-emblem").forEach((o) => {
    const f = n.image || n.icon;
    if ((o.dataset.cybercallEmblem ?? "") !== f) {
      if (o.dataset.cybercallEmblem = f, o.replaceChildren(), o.classList.toggle("cybercall-custom-emblem", !!f), n.image) {
        const m = document.createElement("img");
        m.alt = "", m.src = n.image, m.addEventListener("error", () => {
          m.parentElement === o && (o.replaceChildren(), o.classList.remove("cybercall-custom-emblem"));
        }, { once: !0 }), o.append(m);
      } else if (n.icon) {
        const m = document.createElement("i");
        m.className = `fa-solid ${n.icon}`, o.append(m);
      }
    }
  });
}
function Zn() {
  return String(game.settings.get(C, "phoneNumberFormat") ?? "").trim();
}
function tr(e) {
  if (e.length > 64 || /[^\x20-\x7e]/.test(e)) return null;
  const t = [], n = (a) => {
    const s = t[t.length - 1];
    (s == null ? void 0 : s.literal) !== void 0 ? s.literal += a : t.push({ literal: a });
  };
  for (let a = 0; a < e.length; a++) {
    const s = e[a];
    if (s === "\\") {
      if (++a === e.length) return null;
      n(e[a]);
    } else s === "#" ? t.push({ pattern: /[0-9]/ }) : s === "A" ? t.push({ pattern: /[A-Za-z]/ }) : s === "*" ? t.push({ pattern: /[A-Za-z0-9]/ }) : n(s);
  }
  return t;
}
function si(e) {
  if (!e) return !0;
  const t = tr(e), n = (t == null ? void 0 : t.filter((a) => a.pattern).length) ?? 0;
  return t !== null && n > 0 && n <= 32;
}
function ia(e, t) {
  if (!t) return e;
  const n = tr(t);
  if (!n) return e;
  let a = "", s = "", u = 0, o = 0;
  for (let f = 0; f < n.length; f++) {
    const m = n[f];
    if (m.literal !== void 0) {
      s += m.literal;
      const g = n.slice(f + 1).some((p) => p.pattern);
      e.startsWith(m.literal, u) && (!g || e.length - u > m.literal.length) && (u += m.literal.length);
      continue;
    }
    for (; u < e.length && !m.pattern.test(e[u]); ) u++;
    if (u >= e.length) break;
    a += s + e[u++], s = "", o++;
  }
  return o && o === n.filter((f) => f.pattern).length && (a += s), o ? a : "";
}
function ii(e, t) {
  if (!t) return !0;
  const n = tr(t);
  if (!n) return !1;
  const a = n.map((s) => {
    var u;
    return ((u = s.pattern) == null ? void 0 : u.source) ?? s.literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }).join("");
  return new RegExp(`^${a}$`).test(e);
}
function Aa(e) {
  e.querySelectorAll('[data-cybercall-contacts-form] input[name="number"]').forEach((t) => {
    const n = Zn(), a = tr(n), s = a == null ? void 0 : a.some((u) => {
      var o;
      return (o = u.pattern) == null ? void 0 : o.test("A");
    });
    t.type = s ? "text" : "tel", t.inputMode = s ? "text" : n ? "numeric" : "tel", t.placeholder = n || "Phone number", t.title = n ? `Format: ${n} (# = digit, A = letter, * = letter or digit)` : "Phone number", n ? t.maxLength = (a == null ? void 0 : a.reduce((u, o) => {
      var f;
      return u + (((f = o.literal) == null ? void 0 : f.length) ?? 1);
    }, 0)) ?? n.length : t.removeAttribute("maxlength"), t.setCustomValidity(""), !t.dataset.cybercallNumberBound && (t.dataset.cybercallNumberBound = "true", t.addEventListener("input", () => {
      const u = Zn();
      if (u) {
        const o = t.selectionStart ?? t.value.length, f = ia(t.value.slice(0, o), u);
        t.value = ia(t.value, u);
        const m = Math.min(f.length, t.value.length);
        t.setSelectionRange(m, m);
      }
      t.setCustomValidity("");
    }));
  });
}
const oi = Ws();
function Ia(e) {
  var n;
  const t = ((n = e.split("/").pop()) == null ? void 0 : n.replace(/\.[^.]+$/, "")) ?? "Custom ringtone";
  try {
    return decodeURIComponent(t);
  } catch {
    return t;
  }
}
function kt(e) {
  if (!Array.isArray(e)) return [];
  const t = /* @__PURE__ */ new Set();
  return e.flatMap((n) => {
    const a = String((n == null ? void 0 : n.path) ?? "").trim();
    return !a || t.has(a) ? [] : (t.add(a), [{ label: String((n == null ? void 0 : n.label) ?? "").trim() || Ia(a), path: a }]);
  });
}
function nr() {
  var n, a, s, u, o, f, m, g, p;
  const e = globalThis.foundry;
  return [
    typeof FilePicker < "u" ? FilePicker : null,
    globalThis.FilePicker,
    (s = (a = (n = e == null ? void 0 : e.applications) == null ? void 0 : n.apps) == null ? void 0 : a.FilePicker) == null ? void 0 : s.implementation,
    (o = (u = e == null ? void 0 : e.applications) == null ? void 0 : u.apps) == null ? void 0 : o.FilePicker,
    (m = (f = e == null ? void 0 : e.applications) == null ? void 0 : f.api) == null ? void 0 : m.FilePicker,
    (p = (g = e == null ? void 0 : e.appv1) == null ? void 0 : g.api) == null ? void 0 : p.FilePicker
  ].find((x) => typeof x == "function") ?? null;
}
function ci(e, t) {
  var a;
  const n = t instanceof HTMLElement ? t : (t == null ? void 0 : t[0]) ?? ((a = e.element) == null ? void 0 : a[0]) ?? e.element ?? null;
  return n instanceof HTMLElement ? n : null;
}
function li(e) {
  const t = document.createElement("div");
  return t.className = "cybercall-ringtone-config-row", t.dataset.ringtoneRow = "", t.innerHTML = `
    <label class="cybercall-ringtone-config-field">
      <span>Display name</span>
      <input type="text" data-ringtone-label name="ringtones.${e}.label" placeholder="For example: Urgent Call">
    </label>
    <label class="cybercall-ringtone-config-field">
      <span>Audio file</span>
      <div class="cybercall-ringtone-config-path">
        <input type="text" data-ringtone-path name="ringtones.${e}.path" placeholder="Choose an audio file…">
        <button type="button" class="cybercall-ringtone-browse" data-ringtone-browse title="Choose audio file" aria-label="Choose audio file"><i class="fa-solid fa-folder-open"></i></button>
      </div>
    </label>
    <button type="button" class="cybercall-ringtone-remove" data-ringtone-remove title="Remove ringtone" aria-label="Remove ringtone"><i class="fa-solid fa-trash"></i></button>`, t;
}
class Na extends oi {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "cybercall-ringtone-settings",
      title: "CyberCall Ringtones",
      template: ri,
      classes: ["cybercall-ringtone-settings-app"],
      width: 680,
      height: "auto",
      resizable: !0,
      closeOnSubmit: !0
    });
  }
  getData() {
    return {
      heading: "Additional Ringtones",
      description: "Add audio files that everyone can select as their personal CyberCall ringtone. The three built-in ringtones remain available.",
      emptyHeading: "No additional ringtones yet",
      addLabel: "Add another ringtone",
      footerDescription: "Saved ringtones become available to all users in this world.",
      ringtones: kt(game.settings.get(C, "customRingtones"))
    };
  }
  activateListeners(t) {
    var s;
    super.activateListeners(t);
    const n = ci(this, t), a = n == null ? void 0 : n.querySelector("[data-ringtone-list]");
    !n || !a || ((s = n.querySelector("[data-ringtone-add]")) == null || s.addEventListener("click", () => {
      var o;
      const u = li(a.querySelectorAll("[data-ringtone-row]").length);
      (o = a.querySelector("[data-ringtone-empty]")) == null || o.before(u);
    }), n.addEventListener("click", (u) => {
      var U, B, W, S, j, k;
      const o = u.target, f = (U = o == null ? void 0 : o.closest) == null ? void 0 : U.call(o, "[data-ringtone-remove]");
      if (f) {
        (B = f.closest("[data-ringtone-row]")) == null || B.remove();
        return;
      }
      const m = (W = o == null ? void 0 : o.closest) == null ? void 0 : W.call(o, "[data-ringtone-browse]");
      if (!m) return;
      const g = m.closest("[data-ringtone-row]"), p = g == null ? void 0 : g.querySelector("[data-ringtone-path]"), x = nr();
      if (!p || !x) {
        (j = (S = ui.notifications) == null ? void 0 : S.warn) == null || j.call(S, "Foundry FilePicker is unavailable.");
        return;
      }
      const P = new x({
        type: "audio",
        current: p.value,
        callback: (X) => {
          p.value = X;
          const oe = g == null ? void 0 : g.querySelector("[data-ringtone-label]");
          oe && !oe.value.trim() && (oe.value = Ia(X));
        }
      });
      typeof P.browse == "function" ? P.browse() : (k = P.render) == null || k.call(P, !0);
    }));
  }
  async _updateObject(t) {
    var s, u;
    const a = [...t.currentTarget.querySelectorAll("[data-ringtone-row]")].map((o) => {
      var f, m;
      return {
        label: ((f = o.querySelector("[data-ringtone-label]")) == null ? void 0 : f.value) ?? "",
        path: ((m = o.querySelector("[data-ringtone-path]")) == null ? void 0 : m.value) ?? ""
      };
    });
    await game.settings.set(C, "customRingtones", kt(a)), (u = (s = ui.notifications) == null ? void 0 : s.info) == null || u.call(s, "CyberCall ringtones saved.");
  }
}
function fi(e, t) {
  var u, o;
  const n = t.querySelector('[name="phoneNumberFormat"]'), a = t.querySelector('[name="deviceEmblem"]'), s = e.querySelector("[data-cybercall-configuration-status]");
  (u = e.querySelector("[data-cybercall-emblem-browse]")) == null || u.addEventListener("click", () => {
    var g, p;
    if (!((g = game.user) != null && g.isGM)) return;
    const f = nr();
    if (!a || !f) return;
    const m = new f({
      type: "image",
      current: a.value,
      callback: (x) => {
        a.value = x, a.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    });
    typeof m.browse == "function" ? m.browse() : (p = m.render) == null || p.call(m, !0);
  }), (o = e.querySelector("[data-cybercall-save-configuration]")) == null || o.addEventListener("click", async () => {
    var g;
    if (!((g = game.user) != null && g.isGM) || !n || !a) return;
    const f = n.value.trim();
    if (!si(f)) {
      n.setCustomValidity("Use # for digits, A for letters, or * for letters or digits (maximum 32 placeholders). Other printable characters are fixed text. Escape a literal placeholder with a backslash."), n.reportValidity();
      return;
    }
    const m = a.value.trim();
    if (m && !Vn(m)) {
      a.setCustomValidity("Choose a PNG, WebP, SVG, JPEG, GIF, or AVIF image."), a.reportValidity();
      return;
    }
    await game.settings.set(C, "phoneNumberFormat", f), await game.settings.set(C, "deviceEmblem", m), s && (s.textContent = "Configuration saved.");
  });
  for (const f of [n, a])
    f == null || f.addEventListener("input", () => {
      f.setCustomValidity(""), s && (s.textContent = "");
    });
}
function rr(e) {
  if (!e) return;
  if (di(e), e.querySelector(":scope > .cybercall-hardware")) {
    Jn(e);
    return;
  }
  const t = document.createElement("div");
  t.className = "cybercall-hardware", t.setAttribute("aria-hidden", "true"), t.innerHTML = `
    <span class="cybercall-hardware-crown"></span>
    <span class="cybercall-hardware-side cybercall-hardware-side-left"></span>
    <span class="cybercall-hardware-side cybercall-hardware-side-right"></span>
    <span class="cybercall-hardware-chin"></span>
    <span class="cybercall-hardware-emblem"></span>
    <span class="cybercall-hardware-light cybercall-hardware-light-tl"></span>
    <span class="cybercall-hardware-light cybercall-hardware-light-tr"></span>
    <span class="cybercall-hardware-light cybercall-hardware-light-bl"></span>
    <span class="cybercall-hardware-light cybercall-hardware-light-br"></span>`, e.append(t), Jn(e);
}
function di(e) {
  const t = e.querySelector(":scope > .window-header");
  if (!t) return;
  if (e.classList.contains("cybercall-fullscreen")) {
    e.classList.remove("cybercall-inline-window-controls"), e.querySelectorAll("[data-cybercall-window-controls]").forEach((a) => a.replaceChildren());
    return;
  }
  let n = e.querySelector("[data-cybercall-window-controls]");
  if (!n) {
    const a = e.querySelector(".cybercall-console-nav, .cybercall-device-status, .cybercall-call-brand, .cybercall-mode-tabs");
    if (!a) return;
    n = document.createElement("span"), n.dataset.cybercallWindowControls = "", a.append(n);
  }
  if (e.classList.add("cybercall-inline-window-controls"), !n.childElementCount)
    for (const [a, s, u, o] of [
      ["toggle", '[data-action="toggleControls"], [data-action="toggle-controls"]', "Toggle Controls", "fa-ellipsis-vertical"],
      ["close", '[data-action="close"], .close', "Close Window", "fa-xmark"]
    ]) {
      const f = t.querySelector(s);
      if (!f || f.hidden || f.classList.contains("hidden")) continue;
      const m = document.createElement("button");
      m.type = "button", m.dataset.cybercallWindowAction = a, a === "toggle" && (m.classList.add("header-control"), m.dataset.action = "toggleControls"), m.setAttribute("aria-label", u), m.title = u, m.innerHTML = `<i class="fa-solid ${o}" aria-hidden="true"></i>`, m.addEventListener("click", (g) => {
        if (g.preventDefault(), a === "toggle") {
          const p = e.querySelector(":scope > .controls-dropdown");
          if (p) {
            const x = e.getBoundingClientRect(), P = m.getBoundingClientRect();
            p.style.top = `${(P.bottom - x.top) / (x.height / e.offsetHeight) + 4}px`, p.style.right = `${(x.right - P.right) / (x.width / e.offsetWidth)}px`;
          }
          return;
        }
        g.stopPropagation(), f.click();
      }), n.append(m);
    }
}
function Ir(e) {
  var m, g;
  const t = new FormData(e), n = (m = game.actors) == null ? void 0 : m.get(t.get("actorId")), a = String(t.get("image") ?? "").trim() || (n == null ? void 0 : n.img) || "", s = String(t.get("callerName") ?? "").trim() || (n == null ? void 0 : n.name) || "UNKNOWN CALLER", u = t.getAll("targetUserIds").map((p) => String(p)).filter(Boolean), o = new Map((((g = game.users) == null ? void 0 : g.contents) ?? []).map((p) => [p.id, p])), f = u.map((p) => ut(o.get(p)) || p);
  return _t({
    callerName: s,
    subtitle: String(t.get("subtitle") ?? "").trim(),
    image: a,
    message: String(t.get("message") ?? "").trim(),
    signal: t.get("signal"),
    variant: String(t.get("variant") ?? Xe.variant),
    fullscreen: t.get("fullscreen") === "on",
    ringing: t.get("ringing") === "on",
    targetUserIds: u,
    targetUserNames: f
  });
}
function qn(e) {
  const t = Ir(e), n = e.querySelector("[data-cybercall-signal-output]");
  n && (n.textContent = `${t.signal}%`);
  const a = e.querySelector("[data-cybercall-live-preview]"), s = a == null ? void 0 : a.querySelector(".cybercall-panel");
  if (!s) return;
  a.classList.toggle("cybercall-preview-wide", t.fullscreen), rr(a);
  for (const g of ["standard", "emergency", "corrupted"])
    s.classList.toggle(`cybercall-${g}`, t.variant === g);
  s.classList.toggle("cybercall-broadcast", t.fullscreen), s.classList.toggle("cybercall-ringing-panel", t.ringing), s.style.setProperty("--cybercall-signal", `${t.signal}%`), s.dataset.cybercallSignalQuality = t.signalQuality, s.style.setProperty("--cybercall-glitch-shift", `${t.glitchShift}px`), s.style.setProperty("--cybercall-glitch-interval", `${t.glitchInterval}s`), s.querySelector("[data-cybercall-preview-name]").textContent = t.callerName;
  const u = s.querySelector("[data-cybercall-preview-subtitle]");
  u && (u.textContent = t.subtitle), s.querySelector("[data-cybercall-preview-message]").textContent = t.message, s.querySelector("[data-cybercall-preview-signal]").textContent = `${t.signal}%`;
  const o = s.querySelector("[data-cybercall-preview-status]");
  o.querySelector("span").textContent = t.kicker, o.querySelector("i").className = `fa-solid ${t.isEmergency ? "fa-triangle-exclamation" : "fa-satellite-dish"}`;
  const f = s.querySelector("[data-cybercall-preview-portrait]"), m = f.querySelector("img");
  if (t.image) {
    const g = m ?? document.createElement("img");
    g.getAttribute("src") !== t.image && g.setAttribute("src", t.image), g.alt = t.callerName, m || f.replaceChildren(g);
  } else {
    const g = f.querySelector(".cybercall-initials") ?? document.createElement("span");
    g.className = "cybercall-initials", g.textContent = t.initials, g.parentNode !== f && f.replaceChildren(g);
  }
}
function Gr() {
  var n, a;
  const e = ((n = game.user) == null ? void 0 : n.getFlag(C, "messageSound")) ?? {}, t = (a = game.user) != null && a.isGM || game.settings.get(C, "shareMessageSounds") !== !1 ? kt(game.settings.get(C, "customMessageSounds")) : [];
  return kt([
    ...e.path ? [{ label: e.label || "My uploaded sound", path: e.path }] : [],
    ...t
  ]);
}
function Ma() {
  var t, n;
  const e = (n = (t = game.user) == null ? void 0 : t.getFlag(C, "messageSound")) == null ? void 0 : n.selected;
  return Gr().some((a) => a.path === e) ? e : "";
}
function gi() {
  const e = Ma();
  return [
    { value: "", label: "Built-in notification tone", selected: !e },
    ...Gr().map(({ path: t, label: n }) => ({ value: t, label: n, selected: t === e }))
  ];
}
async function mi(e) {
  if (e && !Gr().some((n) => n.path === e)) return;
  const t = game.user.getFlag(C, "messageSound") ?? {};
  await game.user.setFlag(C, "messageSound", { ...t, selected: e });
}
class pi extends Na {
  static get defaultOptions() {
    return { ...super.defaultOptions, id: "cybercall-message-sound-library", title: "CyberCall Message Notification Sounds" };
  }
  getData() {
    return {
      heading: "Additional Message Notification Sounds",
      description: "Browse or upload audio files, give them names, and save the library. Players choose their notification sound in CyberCall’s Settings screen.",
      emptyHeading: "No additional notification sounds yet",
      addLabel: "Add another notification sound",
      footerDescription: "The built-in notification tone remains available.",
      managesNotificationSounds: !0,
      shareSounds: game.settings.get(C, "shareMessageSounds") !== !1,
      ringtones: kt(game.settings.get(C, "customMessageSounds"))
    };
  }
  async _updateObject(t) {
    var s, u, o, f;
    if (!((s = game.user) != null && s.isGM)) return;
    const n = t.currentTarget, a = [...n.querySelectorAll("[data-ringtone-row]")].map((m) => {
      var g, p;
      return {
        label: ((g = m.querySelector("[data-ringtone-label]")) == null ? void 0 : g.value) ?? "",
        path: ((p = m.querySelector("[data-ringtone-path]")) == null ? void 0 : p.value) ?? ""
      };
    });
    await game.settings.set(C, "customMessageSounds", kt(a)), await game.settings.set(C, "shareMessageSounds", ((u = n.querySelector("[data-share-message-sounds]")) == null ? void 0 : u.checked) === !0), (f = (o = ui.notifications) == null ? void 0 : o.info) == null || f.call(o, "CyberCall notification sound library saved.");
  }
}
function Ea(e) {
  var n;
  if ((n = foundry == null ? void 0 : foundry.utils) != null && n.escapeHTML) return foundry.utils.escapeHTML(String(e));
  const t = document.createElement("div");
  return t.innerText = String(e), t.innerHTML;
}
function Me(e, t = "") {
  return String(e ?? t).trim();
}
function sn(e) {
  return [...new Set(e.map((t) => Me(t)).filter(Boolean))];
}
function yi() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function $a(e) {
  const t = Me(e, "cybercall");
  let n = 0;
  for (let a = 0; a < t.length; a += 1)
    n = (n << 5) - n + t.charCodeAt(a) | 0;
  return `tone-${Math.abs(n) % 8 + 1}`;
}
function oa(e, t) {
  return ["direct", ...[e, t].sort()].join(":");
}
function bi() {
  return `msg-${mn()}`;
}
function hi(e = mn()) {
  return `group:${Me(e)}`;
}
function Bn(e, t = ((a) => (a = game == null ? void 0 : game.user) == null ? void 0 : a.id)(), n = {}) {
  const s = Ve(e), u = Me(n.senderNumber) || Me(n.senderActorId), o = u ? `contact:${u}` : `user:${Me(t, "unknown")}`;
  if (e != null && e.userId)
    return oa(o, `user:${Me(e.userId)}`);
  const f = s.number || s.actorId || s.id || s.name;
  return oa(o, `contact:${f}`);
}
function Pt(e = {}) {
  var t;
  return {
    id: Me(e.id) || bi(),
    threadId: Me(e.threadId) || Bn({ number: ((t = e.recipientNumbers) == null ? void 0 : t[0]) ?? e.senderNumber }),
    senderUserId: Me(e.senderUserId),
    senderActorId: Me(e.senderActorId),
    senderName: Me(e.senderName, "Unknown Sender"),
    senderNumber: Me(e.senderNumber),
    senderImage: Me(e.senderImage),
    recipientUserIds: sn(e.recipientUserIds ?? []),
    recipientActorIds: sn(e.recipientActorIds ?? []),
    recipientNumbers: sn(e.recipientNumbers ?? []),
    contactName: Me(e.contactName),
    contactImage: Me(e.contactImage),
    contactUserId: Me(e.contactUserId),
    contactManagedByGM: e.contactManagedByGM === !0,
    contactIsNpc: e.contactIsNpc === !0,
    body: Me(e.body),
    messageType: Me(e.messageType, "text") || "text",
    eventType: Me(e.eventType),
    conversationType: Me(e.conversationType, e.groupId ? "group" : "direct") || "direct",
    groupId: Me(e.groupId),
    groupName: Me(e.groupName),
    groupMemberUserIds: sn(e.groupMemberUserIds ?? []),
    groupMemberNames: sn(e.groupMemberNames ?? []),
    groupNpcMembers: Array.isArray(e.groupNpcMembers) ? e.groupNpcMembers.map((n) => ({
      actorId: Me(n == null ? void 0 : n.actorId),
      name: Me(n == null ? void 0 : n.name),
      number: Me(n == null ? void 0 : n.number)
    })).filter((n) => n.actorId && n.name) : [],
    createdAt: Me(e.createdAt) || yi(),
    chatMessageId: Me(e.chatMessageId),
    schemaVersion: Number(e.schemaVersion ?? wa)
  };
}
function _a(e, t = [], n = "", a = {}) {
  const s = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
  for (const f of t) {
    const m = Ve(f), g = { ...m, userId: f == null ? void 0 : f.userId, userIds: (f == null ? void 0 : f.userIds) ?? m.userIds };
    m.number && s.set(m.number, g), f != null && f.userId && u.set(String(f.userId), g);
  }
  const o = /* @__PURE__ */ new Map();
  for (const f of e.map(Pt).filter((m) => m.body)) {
    const m = o.get(f.threadId) ?? [];
    m.push(f), o.set(f.threadId, m);
  }
  return [...o.entries()].map(([f, m]) => {
    var qe, yt, Bt, nt, bt, jt, At, Vt, Xt, en, tn, Kt, zt, it, It, ht, Nt, Mt, ot, F;
    const g = m.sort((G, E) => G.createdAt.localeCompare(E.createdAt)), p = g[g.length - 1] ?? null, x = [...g].reverse().find((G) => G.conversationType === "group" || G.groupId), P = !!x, U = (x == null ? void 0 : x.groupId) || (P ? f.replace(/^group:/, "") : ""), B = (x == null ? void 0 : x.groupName) || (P ? "Group Chat" : ""), W = (x == null ? void 0 : x.groupNpcMembers) ?? [], S = W.length ? x.groupMemberUserIds : x ? sn([x.senderUserId, ...x.recipientUserIds]) : [], j = S.length + W.length, k = (x == null ? void 0 : x.groupMemberNames) ?? [], X = k.length ? k : S.map((G) => {
      var E, R;
      return ut((R = (E = game.users) == null ? void 0 : E.get) == null ? void 0 : R.call(E, G));
    }).filter(Boolean), oe = (p == null ? void 0 : p.senderUserId) === ((qe = game == null ? void 0 : game.user) == null ? void 0 : qe.id) ? (yt = p == null ? void 0 : p.recipientUserIds) == null ? void 0 : yt.find((G) => {
      var E;
      return G !== ((E = game == null ? void 0 : game.user) == null ? void 0 : E.id);
    }) : p == null ? void 0 : p.senderUserId, pe = (p == null ? void 0 : p.senderUserId) === ((Bt = game == null ? void 0 : game.user) == null ? void 0 : Bt.id) ? ((nt = p == null ? void 0 : p.recipientNumbers) == null ? void 0 : nt[0]) || "" : (p == null ? void 0 : p.senderNumber) || ((bt = p == null ? void 0 : p.recipientNumbers) == null ? void 0 : bt[0]) || "", ne = p != null && p.contactName && !(p != null && p.contactUserId) && (p.contactIsNpc || p.contactManagedByGM) ? {
      id: `contact-${((jt = p.recipientNumbers) == null ? void 0 : jt[0]) || p.senderNumber || f}`,
      name: p.contactName,
      number: ((At = p.recipientNumbers) == null ? void 0 : At[0]) || p.senderNumber || "",
      image: p.contactImage || "",
      actorId: ((Vt = p.recipientActorIds) == null ? void 0 : Vt[0]) ?? p.senderActorId ?? "",
      userId: "",
      userIds: [],
      managedByGM: !0,
      isNpc: !0,
      initials: xt(p.contactName)
    } : null, $e = (p == null ? void 0 : p.senderUserId) !== ((Xt = game == null ? void 0 : game.user) == null ? void 0 : Xt.id) && (p != null && p.senderNumber) && (p != null && p.contactName) ? {
      id: `contact-${p.senderNumber || f}`,
      name: p.contactName,
      number: p.senderNumber,
      image: p.contactImage || "",
      actorId: p.senderActorId ?? "",
      userId: "",
      userIds: [],
      managedByGM: !0,
      isNpc: !0,
      initials: xt(p.contactName)
    } : null, Se = P ? null : [...g].reverse().find(
      (G) => {
        var E, R, ee;
        return ((ee = (R = (E = game.users) == null ? void 0 : E.get) == null ? void 0 : R.call(E, G.senderUserId)) == null ? void 0 : ee.isGM) === !0 && G.contactIsNpc && G.senderNumber && G.senderName === G.contactName && G.contactUserId;
      }
    ), De = Se ? Ve({
      id: `contact-${Se.senderNumber}`,
      name: Se.senderName,
      number: Se.senderNumber,
      image: Se.senderImage,
      actorId: Se.senderActorId,
      managedByGM: !0,
      isNpc: !0
    }) : null, Ie = (P ? {
      id: `group-${U || f}`,
      name: B,
      number: `${j} member${j === 1 ? "" : "s"}`,
      image: "",
      actorId: "",
      userId: "",
      userIds: S.filter((G) => {
        var E;
        return G !== ((E = game == null ? void 0 : game.user) == null ? void 0 : E.id);
      }),
      managedByGM: !1,
      isNpc: !1,
      isGroup: !0,
      initials: xt(B)
    } : null) ?? ne ?? De ?? $e ?? u.get(oe) ?? s.get(pe) ?? {
      id: `contact-${pe || f}`,
      name: (p == null ? void 0 : p.contactName) || ((p == null ? void 0 : p.senderUserId) === ((en = game == null ? void 0 : game.user) == null ? void 0 : en.id) ? pe || "Unknown Contact" : (p == null ? void 0 : p.senderName) || pe || "Unknown Contact"),
      number: pe,
      image: (p == null ? void 0 : p.contactImage) || "",
      actorId: ((tn = p == null ? void 0 : p.recipientActorIds) == null ? void 0 : tn[0]) ?? "",
      userId: "",
      userIds: [],
      managedByGM: !!(p != null && p.contactName || (Kt = p == null ? void 0 : p.recipientActorIds) != null && Kt[0]),
      isNpc: !!(p != null && p.contactName || (zt = p == null ? void 0 : p.recipientActorIds) != null && zt[0]),
      initials: xt((p == null ? void 0 : p.contactName) || (p == null ? void 0 : p.senderName) || pe)
    }, Ue = P ? null : [...g].reverse().find(
      (G) => G.senderUserId === oe && G.senderImage
    ), Ke = P ? null : [...g].reverse().find((G) => {
      var R, ee;
      const E = (ee = (R = game.users) == null ? void 0 : R.get) == null ? void 0 : ee.call(R, G.senderUserId);
      return G.senderUserId && (E == null ? void 0 : E.isGM) !== !0 && !G.contactUserId && !!G.contactName && (G.contactIsNpc || G.contactManagedByGM);
    }) ?? null, Ae = ((it = game == null ? void 0 : game.user) == null ? void 0 : it.isGM) === !0 ? Ke : null, st = ((It = game == null ? void 0 : game.user) == null ? void 0 : It.isGM) === !0 ? Se == null ? void 0 : Se.contactUserId : "", Fe = u.get(st), St = Ae || st ? `Replying as: ${Ie.name}` : "", Pe = Ae ? u.get(Ae.senderUserId) : null, ke = (Ae == null ? void 0 : Ae.senderName) || (Pe == null ? void 0 : Pe.name) || (Fe == null ? void 0 : Fe.name) || (st ? ut((Nt = (ht = game.users) == null ? void 0 : ht.get) == null ? void 0 : Nt.call(ht, st)) : "") || Ie.name || (p == null ? void 0 : p.senderName) || "Unknown Contact", Ye = Ae ? (Pe == null ? void 0 : Pe.number) || `@${Ae.senderName}` : Ie.number || (p == null ? void 0 : p.senderNumber) || "", tt = !P && ((Mt = game == null ? void 0 : game.user) != null && Mt.isGM) ? (Ae == null ? void 0 : Ae.senderUserId) || st : "", dt = tt ? xt(ke) : Ie.initials || xt(Ie.name || (p == null ? void 0 : p.senderName)), ze = tt ? (Ae == null ? void 0 : Ae.senderImage) || (Pe == null ? void 0 : Pe.image) || (Fe == null ? void 0 : Fe.image) || Rn((F = (ot = game.users) == null ? void 0 : ot.get) == null ? void 0 : F.call(ot, tt)) || "" : (Ae == null ? void 0 : Ae.senderImage) || (Pe == null ? void 0 : Pe.image) || (Ue == null ? void 0 : Ue.senderImage) || Ie.image || "", He = a[f] ?? "", ge = g.filter(
      (G) => {
        var E;
        return G.senderUserId !== ((E = game == null ? void 0 : game.user) == null ? void 0 : E.id) && G.createdAt > He;
      }
    );
    return {
      id: f,
      title: ke,
      subtitle: /^NPC:/i.test(Ye) ? "Direct message" : Ye,
      initials: dt,
      image: ze,
      avatarTone: $a(P ? U || f : tt || Ie.userId || Ie.number || f),
      routeLabel: St,
      hasRouteLabel: !!St,
      isNpcRouted: !!(Ke || Se),
      contact: Ie,
      messages: g.map((G) => {
        var E;
        return {
          ...G,
          isMine: G.senderUserId === ((E = game == null ? void 0 : game.user) == null ? void 0 : E.id),
          isEvent: G.messageType !== "text"
        };
      }),
      lastMessage: p,
      lastPreview: (p == null ? void 0 : p.body) ?? "",
      updatedAt: (p == null ? void 0 : p.createdAt) ?? "",
      unread: ge.length > 0,
      unreadCount: ge.length,
      active: f === n,
      isGroup: P,
      groupId: U,
      groupName: B,
      groupMemberUserIds: S,
      groupMemberNames: X,
      groupNpcMembers: W
    };
  }).sort((f, m) => m.updatedAt.localeCompare(f.updatedAt));
}
const xi = 100, vi = /* @__PURE__ */ new Set(["outgoing", "connected", "ended", "missed"]);
function Ta(e) {
  var n, a;
  const t = ((n = e == null ? void 0 : e.flags) == null ? void 0 : n[C]) ?? ((a = e == null ? void 0 : e.getFlag) == null ? void 0 : a.call(e, C, "message"));
  return (t == null ? void 0 : t.kind) === pt ? t : t == null ? void 0 : t.message;
}
function Rr(e) {
  const t = Ta(e);
  return (t == null ? void 0 : t.kind) === pt && t.messageType === "event" && vi.has(t.eventType);
}
function Ci(e) {
  return e.filter(Rr).map((t) => {
    var n;
    return {
      id: t.id,
      time: Date.parse((n = Ta(t)) == null ? void 0 : n.createdAt) || Number(t.timestamp) || 0
    };
  }).sort((t, n) => n.time - t.time || String(n.id).localeCompare(String(t.id))).slice(xi).map((t) => t.id);
}
function wi(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
function Si(e) {
  if (e.__esModule) return e;
  var t = e.default;
  if (typeof t == "function") {
    var n = function a() {
      return this instanceof a ? Reflect.construct(t, arguments, this.constructor) : t.apply(this, arguments);
    };
    n.prototype = t.prototype;
  } else n = {};
  return Object.defineProperty(n, "__esModule", { value: !0 }), Object.keys(e).forEach(function(a) {
    var s = Object.getOwnPropertyDescriptor(e, a);
    Object.defineProperty(n, a, s.get ? s : {
      enumerable: !0,
      get: function() {
        return e[a];
      }
    });
  }), n;
}
function Ai(e) {
  throw new Error('Could not dynamically require "' + e + '". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.');
}
var Ua = { exports: {} };
const Ii = {}, Ni = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: Ii
}, Symbol.toStringTag, { value: "Module" })), Mi = /* @__PURE__ */ Si(Ni);
(function(e) {
  (function(t) {
    var n = function(i) {
      var l, c = new Float64Array(16);
      if (i) for (l = 0; l < i.length; l++) c[l] = i[l];
      return c;
    }, a = function() {
      throw new Error("no PRNG");
    }, s = new Uint8Array(16), u = new Uint8Array(32);
    u[0] = 9;
    var o = n(), f = n([1]), m = n([56129, 1]), g = n([30883, 4953, 19914, 30187, 55467, 16705, 2637, 112, 59544, 30585, 16505, 36039, 65139, 11119, 27886, 20995]), p = n([61785, 9906, 39828, 60374, 45398, 33411, 5274, 224, 53552, 61171, 33010, 6542, 64743, 22239, 55772, 9222]), x = n([54554, 36645, 11616, 51542, 42930, 38181, 51040, 26924, 56412, 64982, 57905, 49316, 21502, 52590, 14035, 8553]), P = n([26200, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214]), U = n([41136, 18958, 6951, 50414, 58488, 44335, 6150, 12099, 55207, 15867, 153, 11085, 57099, 20417, 9344, 11139]);
    function B(i, l, c, r) {
      i[l] = c >> 24 & 255, i[l + 1] = c >> 16 & 255, i[l + 2] = c >> 8 & 255, i[l + 3] = c & 255, i[l + 4] = r >> 24 & 255, i[l + 5] = r >> 16 & 255, i[l + 6] = r >> 8 & 255, i[l + 7] = r & 255;
    }
    function W(i, l, c, r, d) {
      var b, h = 0;
      for (b = 0; b < d; b++) h |= i[l + b] ^ c[r + b];
      return (1 & h - 1 >>> 8) - 1;
    }
    function S(i, l, c, r) {
      return W(i, l, c, r, 16);
    }
    function j(i, l, c, r) {
      return W(i, l, c, r, 32);
    }
    function k(i, l, c, r) {
      for (var d = r[0] & 255 | (r[1] & 255) << 8 | (r[2] & 255) << 16 | (r[3] & 255) << 24, b = c[0] & 255 | (c[1] & 255) << 8 | (c[2] & 255) << 16 | (c[3] & 255) << 24, h = c[4] & 255 | (c[5] & 255) << 8 | (c[6] & 255) << 16 | (c[7] & 255) << 24, I = c[8] & 255 | (c[9] & 255) << 8 | (c[10] & 255) << 16 | (c[11] & 255) << 24, T = c[12] & 255 | (c[13] & 255) << 8 | (c[14] & 255) << 16 | (c[15] & 255) << 24, H = r[4] & 255 | (r[5] & 255) << 8 | (r[6] & 255) << 16 | (r[7] & 255) << 24, L = l[0] & 255 | (l[1] & 255) << 8 | (l[2] & 255) << 16 | (l[3] & 255) << 24, ve = l[4] & 255 | (l[5] & 255) << 8 | (l[6] & 255) << 16 | (l[7] & 255) << 24, q = l[8] & 255 | (l[9] & 255) << 8 | (l[10] & 255) << 16 | (l[11] & 255) << 24, te = l[12] & 255 | (l[13] & 255) << 8 | (l[14] & 255) << 16 | (l[15] & 255) << 24, re = r[8] & 255 | (r[9] & 255) << 8 | (r[10] & 255) << 16 | (r[11] & 255) << 24, fe = c[16] & 255 | (c[17] & 255) << 8 | (c[18] & 255) << 16 | (c[19] & 255) << 24, le = c[20] & 255 | (c[21] & 255) << 8 | (c[22] & 255) << 16 | (c[23] & 255) << 24, ae = c[24] & 255 | (c[25] & 255) << 8 | (c[26] & 255) << 16 | (c[27] & 255) << 24, ie = c[28] & 255 | (c[29] & 255) << 8 | (c[30] & 255) << 16 | (c[31] & 255) << 24, se = r[12] & 255 | (r[13] & 255) << 8 | (r[14] & 255) << 16 | (r[15] & 255) << 24, V = d, J = b, D = h, K = I, Y = T, O = H, v = L, w = ve, M = q, A = te, N = re, _ = fe, Q = le, ue = ae, me = ie, de = se, y, be = 0; be < 20; be += 2)
        y = V + Q | 0, Y ^= y << 7 | y >>> 25, y = Y + V | 0, M ^= y << 9 | y >>> 23, y = M + Y | 0, Q ^= y << 13 | y >>> 19, y = Q + M | 0, V ^= y << 18 | y >>> 14, y = O + J | 0, A ^= y << 7 | y >>> 25, y = A + O | 0, ue ^= y << 9 | y >>> 23, y = ue + A | 0, J ^= y << 13 | y >>> 19, y = J + ue | 0, O ^= y << 18 | y >>> 14, y = N + v | 0, me ^= y << 7 | y >>> 25, y = me + N | 0, D ^= y << 9 | y >>> 23, y = D + me | 0, v ^= y << 13 | y >>> 19, y = v + D | 0, N ^= y << 18 | y >>> 14, y = de + _ | 0, K ^= y << 7 | y >>> 25, y = K + de | 0, w ^= y << 9 | y >>> 23, y = w + K | 0, _ ^= y << 13 | y >>> 19, y = _ + w | 0, de ^= y << 18 | y >>> 14, y = V + K | 0, J ^= y << 7 | y >>> 25, y = J + V | 0, D ^= y << 9 | y >>> 23, y = D + J | 0, K ^= y << 13 | y >>> 19, y = K + D | 0, V ^= y << 18 | y >>> 14, y = O + Y | 0, v ^= y << 7 | y >>> 25, y = v + O | 0, w ^= y << 9 | y >>> 23, y = w + v | 0, Y ^= y << 13 | y >>> 19, y = Y + w | 0, O ^= y << 18 | y >>> 14, y = N + A | 0, _ ^= y << 7 | y >>> 25, y = _ + N | 0, M ^= y << 9 | y >>> 23, y = M + _ | 0, A ^= y << 13 | y >>> 19, y = A + M | 0, N ^= y << 18 | y >>> 14, y = de + me | 0, Q ^= y << 7 | y >>> 25, y = Q + de | 0, ue ^= y << 9 | y >>> 23, y = ue + Q | 0, me ^= y << 13 | y >>> 19, y = me + ue | 0, de ^= y << 18 | y >>> 14;
      V = V + d | 0, J = J + b | 0, D = D + h | 0, K = K + I | 0, Y = Y + T | 0, O = O + H | 0, v = v + L | 0, w = w + ve | 0, M = M + q | 0, A = A + te | 0, N = N + re | 0, _ = _ + fe | 0, Q = Q + le | 0, ue = ue + ae | 0, me = me + ie | 0, de = de + se | 0, i[0] = V >>> 0 & 255, i[1] = V >>> 8 & 255, i[2] = V >>> 16 & 255, i[3] = V >>> 24 & 255, i[4] = J >>> 0 & 255, i[5] = J >>> 8 & 255, i[6] = J >>> 16 & 255, i[7] = J >>> 24 & 255, i[8] = D >>> 0 & 255, i[9] = D >>> 8 & 255, i[10] = D >>> 16 & 255, i[11] = D >>> 24 & 255, i[12] = K >>> 0 & 255, i[13] = K >>> 8 & 255, i[14] = K >>> 16 & 255, i[15] = K >>> 24 & 255, i[16] = Y >>> 0 & 255, i[17] = Y >>> 8 & 255, i[18] = Y >>> 16 & 255, i[19] = Y >>> 24 & 255, i[20] = O >>> 0 & 255, i[21] = O >>> 8 & 255, i[22] = O >>> 16 & 255, i[23] = O >>> 24 & 255, i[24] = v >>> 0 & 255, i[25] = v >>> 8 & 255, i[26] = v >>> 16 & 255, i[27] = v >>> 24 & 255, i[28] = w >>> 0 & 255, i[29] = w >>> 8 & 255, i[30] = w >>> 16 & 255, i[31] = w >>> 24 & 255, i[32] = M >>> 0 & 255, i[33] = M >>> 8 & 255, i[34] = M >>> 16 & 255, i[35] = M >>> 24 & 255, i[36] = A >>> 0 & 255, i[37] = A >>> 8 & 255, i[38] = A >>> 16 & 255, i[39] = A >>> 24 & 255, i[40] = N >>> 0 & 255, i[41] = N >>> 8 & 255, i[42] = N >>> 16 & 255, i[43] = N >>> 24 & 255, i[44] = _ >>> 0 & 255, i[45] = _ >>> 8 & 255, i[46] = _ >>> 16 & 255, i[47] = _ >>> 24 & 255, i[48] = Q >>> 0 & 255, i[49] = Q >>> 8 & 255, i[50] = Q >>> 16 & 255, i[51] = Q >>> 24 & 255, i[52] = ue >>> 0 & 255, i[53] = ue >>> 8 & 255, i[54] = ue >>> 16 & 255, i[55] = ue >>> 24 & 255, i[56] = me >>> 0 & 255, i[57] = me >>> 8 & 255, i[58] = me >>> 16 & 255, i[59] = me >>> 24 & 255, i[60] = de >>> 0 & 255, i[61] = de >>> 8 & 255, i[62] = de >>> 16 & 255, i[63] = de >>> 24 & 255;
    }
    function X(i, l, c, r) {
      for (var d = r[0] & 255 | (r[1] & 255) << 8 | (r[2] & 255) << 16 | (r[3] & 255) << 24, b = c[0] & 255 | (c[1] & 255) << 8 | (c[2] & 255) << 16 | (c[3] & 255) << 24, h = c[4] & 255 | (c[5] & 255) << 8 | (c[6] & 255) << 16 | (c[7] & 255) << 24, I = c[8] & 255 | (c[9] & 255) << 8 | (c[10] & 255) << 16 | (c[11] & 255) << 24, T = c[12] & 255 | (c[13] & 255) << 8 | (c[14] & 255) << 16 | (c[15] & 255) << 24, H = r[4] & 255 | (r[5] & 255) << 8 | (r[6] & 255) << 16 | (r[7] & 255) << 24, L = l[0] & 255 | (l[1] & 255) << 8 | (l[2] & 255) << 16 | (l[3] & 255) << 24, ve = l[4] & 255 | (l[5] & 255) << 8 | (l[6] & 255) << 16 | (l[7] & 255) << 24, q = l[8] & 255 | (l[9] & 255) << 8 | (l[10] & 255) << 16 | (l[11] & 255) << 24, te = l[12] & 255 | (l[13] & 255) << 8 | (l[14] & 255) << 16 | (l[15] & 255) << 24, re = r[8] & 255 | (r[9] & 255) << 8 | (r[10] & 255) << 16 | (r[11] & 255) << 24, fe = c[16] & 255 | (c[17] & 255) << 8 | (c[18] & 255) << 16 | (c[19] & 255) << 24, le = c[20] & 255 | (c[21] & 255) << 8 | (c[22] & 255) << 16 | (c[23] & 255) << 24, ae = c[24] & 255 | (c[25] & 255) << 8 | (c[26] & 255) << 16 | (c[27] & 255) << 24, ie = c[28] & 255 | (c[29] & 255) << 8 | (c[30] & 255) << 16 | (c[31] & 255) << 24, se = r[12] & 255 | (r[13] & 255) << 8 | (r[14] & 255) << 16 | (r[15] & 255) << 24, V = d, J = b, D = h, K = I, Y = T, O = H, v = L, w = ve, M = q, A = te, N = re, _ = fe, Q = le, ue = ae, me = ie, de = se, y, be = 0; be < 20; be += 2)
        y = V + Q | 0, Y ^= y << 7 | y >>> 25, y = Y + V | 0, M ^= y << 9 | y >>> 23, y = M + Y | 0, Q ^= y << 13 | y >>> 19, y = Q + M | 0, V ^= y << 18 | y >>> 14, y = O + J | 0, A ^= y << 7 | y >>> 25, y = A + O | 0, ue ^= y << 9 | y >>> 23, y = ue + A | 0, J ^= y << 13 | y >>> 19, y = J + ue | 0, O ^= y << 18 | y >>> 14, y = N + v | 0, me ^= y << 7 | y >>> 25, y = me + N | 0, D ^= y << 9 | y >>> 23, y = D + me | 0, v ^= y << 13 | y >>> 19, y = v + D | 0, N ^= y << 18 | y >>> 14, y = de + _ | 0, K ^= y << 7 | y >>> 25, y = K + de | 0, w ^= y << 9 | y >>> 23, y = w + K | 0, _ ^= y << 13 | y >>> 19, y = _ + w | 0, de ^= y << 18 | y >>> 14, y = V + K | 0, J ^= y << 7 | y >>> 25, y = J + V | 0, D ^= y << 9 | y >>> 23, y = D + J | 0, K ^= y << 13 | y >>> 19, y = K + D | 0, V ^= y << 18 | y >>> 14, y = O + Y | 0, v ^= y << 7 | y >>> 25, y = v + O | 0, w ^= y << 9 | y >>> 23, y = w + v | 0, Y ^= y << 13 | y >>> 19, y = Y + w | 0, O ^= y << 18 | y >>> 14, y = N + A | 0, _ ^= y << 7 | y >>> 25, y = _ + N | 0, M ^= y << 9 | y >>> 23, y = M + _ | 0, A ^= y << 13 | y >>> 19, y = A + M | 0, N ^= y << 18 | y >>> 14, y = de + me | 0, Q ^= y << 7 | y >>> 25, y = Q + de | 0, ue ^= y << 9 | y >>> 23, y = ue + Q | 0, me ^= y << 13 | y >>> 19, y = me + ue | 0, de ^= y << 18 | y >>> 14;
      i[0] = V >>> 0 & 255, i[1] = V >>> 8 & 255, i[2] = V >>> 16 & 255, i[3] = V >>> 24 & 255, i[4] = O >>> 0 & 255, i[5] = O >>> 8 & 255, i[6] = O >>> 16 & 255, i[7] = O >>> 24 & 255, i[8] = N >>> 0 & 255, i[9] = N >>> 8 & 255, i[10] = N >>> 16 & 255, i[11] = N >>> 24 & 255, i[12] = de >>> 0 & 255, i[13] = de >>> 8 & 255, i[14] = de >>> 16 & 255, i[15] = de >>> 24 & 255, i[16] = v >>> 0 & 255, i[17] = v >>> 8 & 255, i[18] = v >>> 16 & 255, i[19] = v >>> 24 & 255, i[20] = w >>> 0 & 255, i[21] = w >>> 8 & 255, i[22] = w >>> 16 & 255, i[23] = w >>> 24 & 255, i[24] = M >>> 0 & 255, i[25] = M >>> 8 & 255, i[26] = M >>> 16 & 255, i[27] = M >>> 24 & 255, i[28] = A >>> 0 & 255, i[29] = A >>> 8 & 255, i[30] = A >>> 16 & 255, i[31] = A >>> 24 & 255;
    }
    function oe(i, l, c, r) {
      k(i, l, c, r);
    }
    function pe(i, l, c, r) {
      X(i, l, c, r);
    }
    var ne = new Uint8Array([101, 120, 112, 97, 110, 100, 32, 51, 50, 45, 98, 121, 116, 101, 32, 107]);
    function $e(i, l, c, r, d, b, h) {
      var I = new Uint8Array(16), T = new Uint8Array(64), H, L;
      for (L = 0; L < 16; L++) I[L] = 0;
      for (L = 0; L < 8; L++) I[L] = b[L];
      for (; d >= 64; ) {
        for (oe(T, I, h, ne), L = 0; L < 64; L++) i[l + L] = c[r + L] ^ T[L];
        for (H = 1, L = 8; L < 16; L++)
          H = H + (I[L] & 255) | 0, I[L] = H & 255, H >>>= 8;
        d -= 64, l += 64, r += 64;
      }
      if (d > 0)
        for (oe(T, I, h, ne), L = 0; L < d; L++) i[l + L] = c[r + L] ^ T[L];
      return 0;
    }
    function Se(i, l, c, r, d) {
      var b = new Uint8Array(16), h = new Uint8Array(64), I, T;
      for (T = 0; T < 16; T++) b[T] = 0;
      for (T = 0; T < 8; T++) b[T] = r[T];
      for (; c >= 64; ) {
        for (oe(h, b, d, ne), T = 0; T < 64; T++) i[l + T] = h[T];
        for (I = 1, T = 8; T < 16; T++)
          I = I + (b[T] & 255) | 0, b[T] = I & 255, I >>>= 8;
        c -= 64, l += 64;
      }
      if (c > 0)
        for (oe(h, b, d, ne), T = 0; T < c; T++) i[l + T] = h[T];
      return 0;
    }
    function De(i, l, c, r, d) {
      var b = new Uint8Array(32);
      pe(b, r, d, ne);
      for (var h = new Uint8Array(8), I = 0; I < 8; I++) h[I] = r[I + 16];
      return Se(i, l, c, h, b);
    }
    function ce(i, l, c, r, d, b, h) {
      var I = new Uint8Array(32);
      pe(I, b, h, ne);
      for (var T = new Uint8Array(8), H = 0; H < 8; H++) T[H] = b[H + 16];
      return $e(i, l, c, r, d, T, I);
    }
    var Ie = function(i) {
      this.buffer = new Uint8Array(16), this.r = new Uint16Array(10), this.h = new Uint16Array(10), this.pad = new Uint16Array(8), this.leftover = 0, this.fin = 0;
      var l, c, r, d, b, h, I, T;
      l = i[0] & 255 | (i[1] & 255) << 8, this.r[0] = l & 8191, c = i[2] & 255 | (i[3] & 255) << 8, this.r[1] = (l >>> 13 | c << 3) & 8191, r = i[4] & 255 | (i[5] & 255) << 8, this.r[2] = (c >>> 10 | r << 6) & 7939, d = i[6] & 255 | (i[7] & 255) << 8, this.r[3] = (r >>> 7 | d << 9) & 8191, b = i[8] & 255 | (i[9] & 255) << 8, this.r[4] = (d >>> 4 | b << 12) & 255, this.r[5] = b >>> 1 & 8190, h = i[10] & 255 | (i[11] & 255) << 8, this.r[6] = (b >>> 14 | h << 2) & 8191, I = i[12] & 255 | (i[13] & 255) << 8, this.r[7] = (h >>> 11 | I << 5) & 8065, T = i[14] & 255 | (i[15] & 255) << 8, this.r[8] = (I >>> 8 | T << 8) & 8191, this.r[9] = T >>> 5 & 127, this.pad[0] = i[16] & 255 | (i[17] & 255) << 8, this.pad[1] = i[18] & 255 | (i[19] & 255) << 8, this.pad[2] = i[20] & 255 | (i[21] & 255) << 8, this.pad[3] = i[22] & 255 | (i[23] & 255) << 8, this.pad[4] = i[24] & 255 | (i[25] & 255) << 8, this.pad[5] = i[26] & 255 | (i[27] & 255) << 8, this.pad[6] = i[28] & 255 | (i[29] & 255) << 8, this.pad[7] = i[30] & 255 | (i[31] & 255) << 8;
    };
    Ie.prototype.blocks = function(i, l, c) {
      for (var r = this.fin ? 0 : 2048, d, b, h, I, T, H, L, ve, q, te, re, fe, le, ae, ie, se, V, J, D, K = this.h[0], Y = this.h[1], O = this.h[2], v = this.h[3], w = this.h[4], M = this.h[5], A = this.h[6], N = this.h[7], _ = this.h[8], Q = this.h[9], ue = this.r[0], me = this.r[1], de = this.r[2], y = this.r[3], be = this.r[4], Ce = this.r[5], we = this.r[6], ye = this.r[7], he = this.r[8], xe = this.r[9]; c >= 16; )
        d = i[l + 0] & 255 | (i[l + 1] & 255) << 8, K += d & 8191, b = i[l + 2] & 255 | (i[l + 3] & 255) << 8, Y += (d >>> 13 | b << 3) & 8191, h = i[l + 4] & 255 | (i[l + 5] & 255) << 8, O += (b >>> 10 | h << 6) & 8191, I = i[l + 6] & 255 | (i[l + 7] & 255) << 8, v += (h >>> 7 | I << 9) & 8191, T = i[l + 8] & 255 | (i[l + 9] & 255) << 8, w += (I >>> 4 | T << 12) & 8191, M += T >>> 1 & 8191, H = i[l + 10] & 255 | (i[l + 11] & 255) << 8, A += (T >>> 14 | H << 2) & 8191, L = i[l + 12] & 255 | (i[l + 13] & 255) << 8, N += (H >>> 11 | L << 5) & 8191, ve = i[l + 14] & 255 | (i[l + 15] & 255) << 8, _ += (L >>> 8 | ve << 8) & 8191, Q += ve >>> 5 | r, q = 0, te = q, te += K * ue, te += Y * (5 * xe), te += O * (5 * he), te += v * (5 * ye), te += w * (5 * we), q = te >>> 13, te &= 8191, te += M * (5 * Ce), te += A * (5 * be), te += N * (5 * y), te += _ * (5 * de), te += Q * (5 * me), q += te >>> 13, te &= 8191, re = q, re += K * me, re += Y * ue, re += O * (5 * xe), re += v * (5 * he), re += w * (5 * ye), q = re >>> 13, re &= 8191, re += M * (5 * we), re += A * (5 * Ce), re += N * (5 * be), re += _ * (5 * y), re += Q * (5 * de), q += re >>> 13, re &= 8191, fe = q, fe += K * de, fe += Y * me, fe += O * ue, fe += v * (5 * xe), fe += w * (5 * he), q = fe >>> 13, fe &= 8191, fe += M * (5 * ye), fe += A * (5 * we), fe += N * (5 * Ce), fe += _ * (5 * be), fe += Q * (5 * y), q += fe >>> 13, fe &= 8191, le = q, le += K * y, le += Y * de, le += O * me, le += v * ue, le += w * (5 * xe), q = le >>> 13, le &= 8191, le += M * (5 * he), le += A * (5 * ye), le += N * (5 * we), le += _ * (5 * Ce), le += Q * (5 * be), q += le >>> 13, le &= 8191, ae = q, ae += K * be, ae += Y * y, ae += O * de, ae += v * me, ae += w * ue, q = ae >>> 13, ae &= 8191, ae += M * (5 * xe), ae += A * (5 * he), ae += N * (5 * ye), ae += _ * (5 * we), ae += Q * (5 * Ce), q += ae >>> 13, ae &= 8191, ie = q, ie += K * Ce, ie += Y * be, ie += O * y, ie += v * de, ie += w * me, q = ie >>> 13, ie &= 8191, ie += M * ue, ie += A * (5 * xe), ie += N * (5 * he), ie += _ * (5 * ye), ie += Q * (5 * we), q += ie >>> 13, ie &= 8191, se = q, se += K * we, se += Y * Ce, se += O * be, se += v * y, se += w * de, q = se >>> 13, se &= 8191, se += M * me, se += A * ue, se += N * (5 * xe), se += _ * (5 * he), se += Q * (5 * ye), q += se >>> 13, se &= 8191, V = q, V += K * ye, V += Y * we, V += O * Ce, V += v * be, V += w * y, q = V >>> 13, V &= 8191, V += M * de, V += A * me, V += N * ue, V += _ * (5 * xe), V += Q * (5 * he), q += V >>> 13, V &= 8191, J = q, J += K * he, J += Y * ye, J += O * we, J += v * Ce, J += w * be, q = J >>> 13, J &= 8191, J += M * y, J += A * de, J += N * me, J += _ * ue, J += Q * (5 * xe), q += J >>> 13, J &= 8191, D = q, D += K * xe, D += Y * he, D += O * ye, D += v * we, D += w * Ce, q = D >>> 13, D &= 8191, D += M * be, D += A * y, D += N * de, D += _ * me, D += Q * ue, q += D >>> 13, D &= 8191, q = (q << 2) + q | 0, q = q + te | 0, te = q & 8191, q = q >>> 13, re += q, K = te, Y = re, O = fe, v = le, w = ae, M = ie, A = se, N = V, _ = J, Q = D, l += 16, c -= 16;
      this.h[0] = K, this.h[1] = Y, this.h[2] = O, this.h[3] = v, this.h[4] = w, this.h[5] = M, this.h[6] = A, this.h[7] = N, this.h[8] = _, this.h[9] = Q;
    }, Ie.prototype.finish = function(i, l) {
      var c = new Uint16Array(10), r, d, b, h;
      if (this.leftover) {
        for (h = this.leftover, this.buffer[h++] = 1; h < 16; h++) this.buffer[h] = 0;
        this.fin = 1, this.blocks(this.buffer, 0, 16);
      }
      for (r = this.h[1] >>> 13, this.h[1] &= 8191, h = 2; h < 10; h++)
        this.h[h] += r, r = this.h[h] >>> 13, this.h[h] &= 8191;
      for (this.h[0] += r * 5, r = this.h[0] >>> 13, this.h[0] &= 8191, this.h[1] += r, r = this.h[1] >>> 13, this.h[1] &= 8191, this.h[2] += r, c[0] = this.h[0] + 5, r = c[0] >>> 13, c[0] &= 8191, h = 1; h < 10; h++)
        c[h] = this.h[h] + r, r = c[h] >>> 13, c[h] &= 8191;
      for (c[9] -= 8192, d = (r ^ 1) - 1, h = 0; h < 10; h++) c[h] &= d;
      for (d = ~d, h = 0; h < 10; h++) this.h[h] = this.h[h] & d | c[h];
      for (this.h[0] = (this.h[0] | this.h[1] << 13) & 65535, this.h[1] = (this.h[1] >>> 3 | this.h[2] << 10) & 65535, this.h[2] = (this.h[2] >>> 6 | this.h[3] << 7) & 65535, this.h[3] = (this.h[3] >>> 9 | this.h[4] << 4) & 65535, this.h[4] = (this.h[4] >>> 12 | this.h[5] << 1 | this.h[6] << 14) & 65535, this.h[5] = (this.h[6] >>> 2 | this.h[7] << 11) & 65535, this.h[6] = (this.h[7] >>> 5 | this.h[8] << 8) & 65535, this.h[7] = (this.h[8] >>> 8 | this.h[9] << 5) & 65535, b = this.h[0] + this.pad[0], this.h[0] = b & 65535, h = 1; h < 8; h++)
        b = (this.h[h] + this.pad[h] | 0) + (b >>> 16) | 0, this.h[h] = b & 65535;
      i[l + 0] = this.h[0] >>> 0 & 255, i[l + 1] = this.h[0] >>> 8 & 255, i[l + 2] = this.h[1] >>> 0 & 255, i[l + 3] = this.h[1] >>> 8 & 255, i[l + 4] = this.h[2] >>> 0 & 255, i[l + 5] = this.h[2] >>> 8 & 255, i[l + 6] = this.h[3] >>> 0 & 255, i[l + 7] = this.h[3] >>> 8 & 255, i[l + 8] = this.h[4] >>> 0 & 255, i[l + 9] = this.h[4] >>> 8 & 255, i[l + 10] = this.h[5] >>> 0 & 255, i[l + 11] = this.h[5] >>> 8 & 255, i[l + 12] = this.h[6] >>> 0 & 255, i[l + 13] = this.h[6] >>> 8 & 255, i[l + 14] = this.h[7] >>> 0 & 255, i[l + 15] = this.h[7] >>> 8 & 255;
    }, Ie.prototype.update = function(i, l, c) {
      var r, d;
      if (this.leftover) {
        for (d = 16 - this.leftover, d > c && (d = c), r = 0; r < d; r++)
          this.buffer[this.leftover + r] = i[l + r];
        if (c -= d, l += d, this.leftover += d, this.leftover < 16)
          return;
        this.blocks(this.buffer, 0, 16), this.leftover = 0;
      }
      if (c >= 16 && (d = c - c % 16, this.blocks(i, l, d), l += d, c -= d), c) {
        for (r = 0; r < c; r++)
          this.buffer[this.leftover + r] = i[l + r];
        this.leftover += c;
      }
    };
    function Ue(i, l, c, r, d, b) {
      var h = new Ie(b);
      return h.update(c, r, d), h.finish(i, l), 0;
    }
    function Ke(i, l, c, r, d, b) {
      var h = new Uint8Array(16);
      return Ue(h, 0, c, r, d, b), S(i, l, h, 0);
    }
    function Ae(i, l, c, r, d) {
      var b;
      if (c < 32) return -1;
      for (ce(i, 0, l, 0, c, r, d), Ue(i, 16, i, 32, c - 32, i), b = 0; b < 16; b++) i[b] = 0;
      return 0;
    }
    function st(i, l, c, r, d) {
      var b, h = new Uint8Array(32);
      if (c < 32 || (De(h, 0, 32, r, d), Ke(l, 16, l, 32, c - 32, h) !== 0)) return -1;
      for (ce(i, 0, l, 0, c, r, d), b = 0; b < 32; b++) i[b] = 0;
      return 0;
    }
    function Fe(i, l) {
      var c;
      for (c = 0; c < 16; c++) i[c] = l[c] | 0;
    }
    function St(i) {
      var l, c, r = 1;
      for (l = 0; l < 16; l++)
        c = i[l] + r + 65535, r = Math.floor(c / 65536), i[l] = c - r * 65536;
      i[0] += r - 1 + 37 * (r - 1);
    }
    function Pe(i, l, c) {
      for (var r, d = ~(c - 1), b = 0; b < 16; b++)
        r = d & (i[b] ^ l[b]), i[b] ^= r, l[b] ^= r;
    }
    function ke(i, l) {
      var c, r, d, b = n(), h = n();
      for (c = 0; c < 16; c++) h[c] = l[c];
      for (St(h), St(h), St(h), r = 0; r < 2; r++) {
        for (b[0] = h[0] - 65517, c = 1; c < 15; c++)
          b[c] = h[c] - 65535 - (b[c - 1] >> 16 & 1), b[c - 1] &= 65535;
        b[15] = h[15] - 32767 - (b[14] >> 16 & 1), d = b[15] >> 16 & 1, b[14] &= 65535, Pe(h, b, 1 - d);
      }
      for (c = 0; c < 16; c++)
        i[2 * c] = h[c] & 255, i[2 * c + 1] = h[c] >> 8;
    }
    function Ye(i, l) {
      var c = new Uint8Array(32), r = new Uint8Array(32);
      return ke(c, i), ke(r, l), j(c, 0, r, 0);
    }
    function tt(i) {
      var l = new Uint8Array(32);
      return ke(l, i), l[0] & 1;
    }
    function dt(i, l) {
      var c;
      for (c = 0; c < 16; c++) i[c] = l[2 * c] + (l[2 * c + 1] << 8);
      i[15] &= 32767;
    }
    function ze(i, l, c) {
      for (var r = 0; r < 16; r++) i[r] = l[r] + c[r];
    }
    function He(i, l, c) {
      for (var r = 0; r < 16; r++) i[r] = l[r] - c[r];
    }
    function ge(i, l, c) {
      var r, d, b = 0, h = 0, I = 0, T = 0, H = 0, L = 0, ve = 0, q = 0, te = 0, re = 0, fe = 0, le = 0, ae = 0, ie = 0, se = 0, V = 0, J = 0, D = 0, K = 0, Y = 0, O = 0, v = 0, w = 0, M = 0, A = 0, N = 0, _ = 0, Q = 0, ue = 0, me = 0, de = 0, y = c[0], be = c[1], Ce = c[2], we = c[3], ye = c[4], he = c[5], xe = c[6], Le = c[7], Ne = c[8], Ge = c[9], Re = c[10], Be = c[11], je = c[12], We = c[13], Je = c[14], Ze = c[15];
      r = l[0], b += r * y, h += r * be, I += r * Ce, T += r * we, H += r * ye, L += r * he, ve += r * xe, q += r * Le, te += r * Ne, re += r * Ge, fe += r * Re, le += r * Be, ae += r * je, ie += r * We, se += r * Je, V += r * Ze, r = l[1], h += r * y, I += r * be, T += r * Ce, H += r * we, L += r * ye, ve += r * he, q += r * xe, te += r * Le, re += r * Ne, fe += r * Ge, le += r * Re, ae += r * Be, ie += r * je, se += r * We, V += r * Je, J += r * Ze, r = l[2], I += r * y, T += r * be, H += r * Ce, L += r * we, ve += r * ye, q += r * he, te += r * xe, re += r * Le, fe += r * Ne, le += r * Ge, ae += r * Re, ie += r * Be, se += r * je, V += r * We, J += r * Je, D += r * Ze, r = l[3], T += r * y, H += r * be, L += r * Ce, ve += r * we, q += r * ye, te += r * he, re += r * xe, fe += r * Le, le += r * Ne, ae += r * Ge, ie += r * Re, se += r * Be, V += r * je, J += r * We, D += r * Je, K += r * Ze, r = l[4], H += r * y, L += r * be, ve += r * Ce, q += r * we, te += r * ye, re += r * he, fe += r * xe, le += r * Le, ae += r * Ne, ie += r * Ge, se += r * Re, V += r * Be, J += r * je, D += r * We, K += r * Je, Y += r * Ze, r = l[5], L += r * y, ve += r * be, q += r * Ce, te += r * we, re += r * ye, fe += r * he, le += r * xe, ae += r * Le, ie += r * Ne, se += r * Ge, V += r * Re, J += r * Be, D += r * je, K += r * We, Y += r * Je, O += r * Ze, r = l[6], ve += r * y, q += r * be, te += r * Ce, re += r * we, fe += r * ye, le += r * he, ae += r * xe, ie += r * Le, se += r * Ne, V += r * Ge, J += r * Re, D += r * Be, K += r * je, Y += r * We, O += r * Je, v += r * Ze, r = l[7], q += r * y, te += r * be, re += r * Ce, fe += r * we, le += r * ye, ae += r * he, ie += r * xe, se += r * Le, V += r * Ne, J += r * Ge, D += r * Re, K += r * Be, Y += r * je, O += r * We, v += r * Je, w += r * Ze, r = l[8], te += r * y, re += r * be, fe += r * Ce, le += r * we, ae += r * ye, ie += r * he, se += r * xe, V += r * Le, J += r * Ne, D += r * Ge, K += r * Re, Y += r * Be, O += r * je, v += r * We, w += r * Je, M += r * Ze, r = l[9], re += r * y, fe += r * be, le += r * Ce, ae += r * we, ie += r * ye, se += r * he, V += r * xe, J += r * Le, D += r * Ne, K += r * Ge, Y += r * Re, O += r * Be, v += r * je, w += r * We, M += r * Je, A += r * Ze, r = l[10], fe += r * y, le += r * be, ae += r * Ce, ie += r * we, se += r * ye, V += r * he, J += r * xe, D += r * Le, K += r * Ne, Y += r * Ge, O += r * Re, v += r * Be, w += r * je, M += r * We, A += r * Je, N += r * Ze, r = l[11], le += r * y, ae += r * be, ie += r * Ce, se += r * we, V += r * ye, J += r * he, D += r * xe, K += r * Le, Y += r * Ne, O += r * Ge, v += r * Re, w += r * Be, M += r * je, A += r * We, N += r * Je, _ += r * Ze, r = l[12], ae += r * y, ie += r * be, se += r * Ce, V += r * we, J += r * ye, D += r * he, K += r * xe, Y += r * Le, O += r * Ne, v += r * Ge, w += r * Re, M += r * Be, A += r * je, N += r * We, _ += r * Je, Q += r * Ze, r = l[13], ie += r * y, se += r * be, V += r * Ce, J += r * we, D += r * ye, K += r * he, Y += r * xe, O += r * Le, v += r * Ne, w += r * Ge, M += r * Re, A += r * Be, N += r * je, _ += r * We, Q += r * Je, ue += r * Ze, r = l[14], se += r * y, V += r * be, J += r * Ce, D += r * we, K += r * ye, Y += r * he, O += r * xe, v += r * Le, w += r * Ne, M += r * Ge, A += r * Re, N += r * Be, _ += r * je, Q += r * We, ue += r * Je, me += r * Ze, r = l[15], V += r * y, J += r * be, D += r * Ce, K += r * we, Y += r * ye, O += r * he, v += r * xe, w += r * Le, M += r * Ne, A += r * Ge, N += r * Re, _ += r * Be, Q += r * je, ue += r * We, me += r * Je, de += r * Ze, b += 38 * J, h += 38 * D, I += 38 * K, T += 38 * Y, H += 38 * O, L += 38 * v, ve += 38 * w, q += 38 * M, te += 38 * A, re += 38 * N, fe += 38 * _, le += 38 * Q, ae += 38 * ue, ie += 38 * me, se += 38 * de, d = 1, r = b + d + 65535, d = Math.floor(r / 65536), b = r - d * 65536, r = h + d + 65535, d = Math.floor(r / 65536), h = r - d * 65536, r = I + d + 65535, d = Math.floor(r / 65536), I = r - d * 65536, r = T + d + 65535, d = Math.floor(r / 65536), T = r - d * 65536, r = H + d + 65535, d = Math.floor(r / 65536), H = r - d * 65536, r = L + d + 65535, d = Math.floor(r / 65536), L = r - d * 65536, r = ve + d + 65535, d = Math.floor(r / 65536), ve = r - d * 65536, r = q + d + 65535, d = Math.floor(r / 65536), q = r - d * 65536, r = te + d + 65535, d = Math.floor(r / 65536), te = r - d * 65536, r = re + d + 65535, d = Math.floor(r / 65536), re = r - d * 65536, r = fe + d + 65535, d = Math.floor(r / 65536), fe = r - d * 65536, r = le + d + 65535, d = Math.floor(r / 65536), le = r - d * 65536, r = ae + d + 65535, d = Math.floor(r / 65536), ae = r - d * 65536, r = ie + d + 65535, d = Math.floor(r / 65536), ie = r - d * 65536, r = se + d + 65535, d = Math.floor(r / 65536), se = r - d * 65536, r = V + d + 65535, d = Math.floor(r / 65536), V = r - d * 65536, b += d - 1 + 37 * (d - 1), d = 1, r = b + d + 65535, d = Math.floor(r / 65536), b = r - d * 65536, r = h + d + 65535, d = Math.floor(r / 65536), h = r - d * 65536, r = I + d + 65535, d = Math.floor(r / 65536), I = r - d * 65536, r = T + d + 65535, d = Math.floor(r / 65536), T = r - d * 65536, r = H + d + 65535, d = Math.floor(r / 65536), H = r - d * 65536, r = L + d + 65535, d = Math.floor(r / 65536), L = r - d * 65536, r = ve + d + 65535, d = Math.floor(r / 65536), ve = r - d * 65536, r = q + d + 65535, d = Math.floor(r / 65536), q = r - d * 65536, r = te + d + 65535, d = Math.floor(r / 65536), te = r - d * 65536, r = re + d + 65535, d = Math.floor(r / 65536), re = r - d * 65536, r = fe + d + 65535, d = Math.floor(r / 65536), fe = r - d * 65536, r = le + d + 65535, d = Math.floor(r / 65536), le = r - d * 65536, r = ae + d + 65535, d = Math.floor(r / 65536), ae = r - d * 65536, r = ie + d + 65535, d = Math.floor(r / 65536), ie = r - d * 65536, r = se + d + 65535, d = Math.floor(r / 65536), se = r - d * 65536, r = V + d + 65535, d = Math.floor(r / 65536), V = r - d * 65536, b += d - 1 + 37 * (d - 1), i[0] = b, i[1] = h, i[2] = I, i[3] = T, i[4] = H, i[5] = L, i[6] = ve, i[7] = q, i[8] = te, i[9] = re, i[10] = fe, i[11] = le, i[12] = ae, i[13] = ie, i[14] = se, i[15] = V;
    }
    function qe(i, l) {
      ge(i, l, l);
    }
    function yt(i, l) {
      var c = n(), r;
      for (r = 0; r < 16; r++) c[r] = l[r];
      for (r = 253; r >= 0; r--)
        qe(c, c), r !== 2 && r !== 4 && ge(c, c, l);
      for (r = 0; r < 16; r++) i[r] = c[r];
    }
    function Bt(i, l) {
      var c = n(), r;
      for (r = 0; r < 16; r++) c[r] = l[r];
      for (r = 250; r >= 0; r--)
        qe(c, c), r !== 1 && ge(c, c, l);
      for (r = 0; r < 16; r++) i[r] = c[r];
    }
    function nt(i, l, c) {
      var r = new Uint8Array(32), d = new Float64Array(80), b, h, I = n(), T = n(), H = n(), L = n(), ve = n(), q = n();
      for (h = 0; h < 31; h++) r[h] = l[h];
      for (r[31] = l[31] & 127 | 64, r[0] &= 248, dt(d, c), h = 0; h < 16; h++)
        T[h] = d[h], L[h] = I[h] = H[h] = 0;
      for (I[0] = L[0] = 1, h = 254; h >= 0; --h)
        b = r[h >>> 3] >>> (h & 7) & 1, Pe(I, T, b), Pe(H, L, b), ze(ve, I, H), He(I, I, H), ze(H, T, L), He(T, T, L), qe(L, ve), qe(q, I), ge(I, H, I), ge(H, T, ve), ze(ve, I, H), He(I, I, H), qe(T, I), He(H, L, q), ge(I, H, m), ze(I, I, L), ge(H, H, I), ge(I, L, q), ge(L, T, d), qe(T, ve), Pe(I, T, b), Pe(H, L, b);
      for (h = 0; h < 16; h++)
        d[h + 16] = I[h], d[h + 32] = H[h], d[h + 48] = T[h], d[h + 64] = L[h];
      var te = d.subarray(32), re = d.subarray(16);
      return yt(te, te), ge(re, re, te), ke(i, re), 0;
    }
    function bt(i, l) {
      return nt(i, l, u);
    }
    function jt(i, l) {
      return a(l, 32), bt(i, l);
    }
    function At(i, l, c) {
      var r = new Uint8Array(32);
      return nt(r, c, l), pe(i, s, r, ne);
    }
    var Vt = Ae, Xt = st;
    function en(i, l, c, r, d, b) {
      var h = new Uint8Array(32);
      return At(h, d, b), Vt(i, l, c, r, h);
    }
    function tn(i, l, c, r, d, b) {
      var h = new Uint8Array(32);
      return At(h, d, b), Xt(i, l, c, r, h);
    }
    var Kt = [
      1116352408,
      3609767458,
      1899447441,
      602891725,
      3049323471,
      3964484399,
      3921009573,
      2173295548,
      961987163,
      4081628472,
      1508970993,
      3053834265,
      2453635748,
      2937671579,
      2870763221,
      3664609560,
      3624381080,
      2734883394,
      310598401,
      1164996542,
      607225278,
      1323610764,
      1426881987,
      3590304994,
      1925078388,
      4068182383,
      2162078206,
      991336113,
      2614888103,
      633803317,
      3248222580,
      3479774868,
      3835390401,
      2666613458,
      4022224774,
      944711139,
      264347078,
      2341262773,
      604807628,
      2007800933,
      770255983,
      1495990901,
      1249150122,
      1856431235,
      1555081692,
      3175218132,
      1996064986,
      2198950837,
      2554220882,
      3999719339,
      2821834349,
      766784016,
      2952996808,
      2566594879,
      3210313671,
      3203337956,
      3336571891,
      1034457026,
      3584528711,
      2466948901,
      113926993,
      3758326383,
      338241895,
      168717936,
      666307205,
      1188179964,
      773529912,
      1546045734,
      1294757372,
      1522805485,
      1396182291,
      2643833823,
      1695183700,
      2343527390,
      1986661051,
      1014477480,
      2177026350,
      1206759142,
      2456956037,
      344077627,
      2730485921,
      1290863460,
      2820302411,
      3158454273,
      3259730800,
      3505952657,
      3345764771,
      106217008,
      3516065817,
      3606008344,
      3600352804,
      1432725776,
      4094571909,
      1467031594,
      275423344,
      851169720,
      430227734,
      3100823752,
      506948616,
      1363258195,
      659060556,
      3750685593,
      883997877,
      3785050280,
      958139571,
      3318307427,
      1322822218,
      3812723403,
      1537002063,
      2003034995,
      1747873779,
      3602036899,
      1955562222,
      1575990012,
      2024104815,
      1125592928,
      2227730452,
      2716904306,
      2361852424,
      442776044,
      2428436474,
      593698344,
      2756734187,
      3733110249,
      3204031479,
      2999351573,
      3329325298,
      3815920427,
      3391569614,
      3928383900,
      3515267271,
      566280711,
      3940187606,
      3454069534,
      4118630271,
      4000239992,
      116418474,
      1914138554,
      174292421,
      2731055270,
      289380356,
      3203993006,
      460393269,
      320620315,
      685471733,
      587496836,
      852142971,
      1086792851,
      1017036298,
      365543100,
      1126000580,
      2618297676,
      1288033470,
      3409855158,
      1501505948,
      4234509866,
      1607167915,
      987167468,
      1816402316,
      1246189591
    ];
    function zt(i, l, c, r) {
      for (var d = new Int32Array(16), b = new Int32Array(16), h, I, T, H, L, ve, q, te, re, fe, le, ae, ie, se, V, J, D, K, Y, O, v, w, M, A, N, _, Q = i[0], ue = i[1], me = i[2], de = i[3], y = i[4], be = i[5], Ce = i[6], we = i[7], ye = l[0], he = l[1], xe = l[2], Le = l[3], Ne = l[4], Ge = l[5], Re = l[6], Be = l[7], je = 0; r >= 128; ) {
        for (Y = 0; Y < 16; Y++)
          O = 8 * Y + je, d[Y] = c[O + 0] << 24 | c[O + 1] << 16 | c[O + 2] << 8 | c[O + 3], b[Y] = c[O + 4] << 24 | c[O + 5] << 16 | c[O + 6] << 8 | c[O + 7];
        for (Y = 0; Y < 80; Y++)
          if (h = Q, I = ue, T = me, H = de, L = y, ve = be, q = Ce, te = we, re = ye, fe = he, le = xe, ae = Le, ie = Ne, se = Ge, V = Re, J = Be, v = we, w = Be, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = (y >>> 14 | Ne << 18) ^ (y >>> 18 | Ne << 14) ^ (Ne >>> 9 | y << 23), w = (Ne >>> 14 | y << 18) ^ (Ne >>> 18 | y << 14) ^ (y >>> 9 | Ne << 23), M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, v = y & be ^ ~y & Ce, w = Ne & Ge ^ ~Ne & Re, M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, v = Kt[Y * 2], w = Kt[Y * 2 + 1], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, v = d[Y % 16], w = b[Y % 16], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, D = N & 65535 | _ << 16, K = M & 65535 | A << 16, v = D, w = K, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = (Q >>> 28 | ye << 4) ^ (ye >>> 2 | Q << 30) ^ (ye >>> 7 | Q << 25), w = (ye >>> 28 | Q << 4) ^ (Q >>> 2 | ye << 30) ^ (Q >>> 7 | ye << 25), M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, v = Q & ue ^ Q & me ^ ue & me, w = ye & he ^ ye & xe ^ he & xe, M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, te = N & 65535 | _ << 16, J = M & 65535 | A << 16, v = H, w = ae, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = D, w = K, M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, H = N & 65535 | _ << 16, ae = M & 65535 | A << 16, ue = h, me = I, de = T, y = H, be = L, Ce = ve, we = q, Q = te, he = re, xe = fe, Le = le, Ne = ae, Ge = ie, Re = se, Be = V, ye = J, Y % 16 === 15)
            for (O = 0; O < 16; O++)
              v = d[O], w = b[O], M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = d[(O + 9) % 16], w = b[(O + 9) % 16], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, D = d[(O + 1) % 16], K = b[(O + 1) % 16], v = (D >>> 1 | K << 31) ^ (D >>> 8 | K << 24) ^ D >>> 7, w = (K >>> 1 | D << 31) ^ (K >>> 8 | D << 24) ^ (K >>> 7 | D << 25), M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, D = d[(O + 14) % 16], K = b[(O + 14) % 16], v = (D >>> 19 | K << 13) ^ (K >>> 29 | D << 3) ^ D >>> 6, w = (K >>> 19 | D << 13) ^ (D >>> 29 | K << 3) ^ (K >>> 6 | D << 26), M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, d[O] = N & 65535 | _ << 16, b[O] = M & 65535 | A << 16;
        v = Q, w = ye, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = i[0], w = l[0], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, i[0] = Q = N & 65535 | _ << 16, l[0] = ye = M & 65535 | A << 16, v = ue, w = he, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = i[1], w = l[1], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, i[1] = ue = N & 65535 | _ << 16, l[1] = he = M & 65535 | A << 16, v = me, w = xe, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = i[2], w = l[2], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, i[2] = me = N & 65535 | _ << 16, l[2] = xe = M & 65535 | A << 16, v = de, w = Le, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = i[3], w = l[3], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, i[3] = de = N & 65535 | _ << 16, l[3] = Le = M & 65535 | A << 16, v = y, w = Ne, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = i[4], w = l[4], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, i[4] = y = N & 65535 | _ << 16, l[4] = Ne = M & 65535 | A << 16, v = be, w = Ge, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = i[5], w = l[5], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, i[5] = be = N & 65535 | _ << 16, l[5] = Ge = M & 65535 | A << 16, v = Ce, w = Re, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = i[6], w = l[6], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, i[6] = Ce = N & 65535 | _ << 16, l[6] = Re = M & 65535 | A << 16, v = we, w = Be, M = w & 65535, A = w >>> 16, N = v & 65535, _ = v >>> 16, v = i[7], w = l[7], M += w & 65535, A += w >>> 16, N += v & 65535, _ += v >>> 16, A += M >>> 16, N += A >>> 16, _ += N >>> 16, i[7] = we = N & 65535 | _ << 16, l[7] = Be = M & 65535 | A << 16, je += 128, r -= 128;
      }
      return r;
    }
    function it(i, l, c) {
      var r = new Int32Array(8), d = new Int32Array(8), b = new Uint8Array(256), h, I = c;
      for (r[0] = 1779033703, r[1] = 3144134277, r[2] = 1013904242, r[3] = 2773480762, r[4] = 1359893119, r[5] = 2600822924, r[6] = 528734635, r[7] = 1541459225, d[0] = 4089235720, d[1] = 2227873595, d[2] = 4271175723, d[3] = 1595750129, d[4] = 2917565137, d[5] = 725511199, d[6] = 4215389547, d[7] = 327033209, zt(r, d, l, c), c %= 128, h = 0; h < c; h++) b[h] = l[I - c + h];
      for (b[c] = 128, c = 256 - 128 * (c < 112 ? 1 : 0), b[c - 9] = 0, B(b, c - 8, I / 536870912 | 0, I << 3), zt(r, d, b, c), h = 0; h < 8; h++) B(i, 8 * h, r[h], d[h]);
      return 0;
    }
    function It(i, l) {
      var c = n(), r = n(), d = n(), b = n(), h = n(), I = n(), T = n(), H = n(), L = n();
      He(c, i[1], i[0]), He(L, l[1], l[0]), ge(c, c, L), ze(r, i[0], i[1]), ze(L, l[0], l[1]), ge(r, r, L), ge(d, i[3], l[3]), ge(d, d, p), ge(b, i[2], l[2]), ze(b, b, b), He(h, r, c), He(I, b, d), ze(T, b, d), ze(H, r, c), ge(i[0], h, I), ge(i[1], H, T), ge(i[2], T, I), ge(i[3], h, H);
    }
    function ht(i, l, c) {
      var r;
      for (r = 0; r < 4; r++)
        Pe(i[r], l[r], c);
    }
    function Nt(i, l) {
      var c = n(), r = n(), d = n();
      yt(d, l[2]), ge(c, l[0], d), ge(r, l[1], d), ke(i, r), i[31] ^= tt(c) << 7;
    }
    function Mt(i, l, c) {
      var r, d;
      for (Fe(i[0], o), Fe(i[1], f), Fe(i[2], f), Fe(i[3], o), d = 255; d >= 0; --d)
        r = c[d / 8 | 0] >> (d & 7) & 1, ht(i, l, r), It(l, i), It(i, i), ht(i, l, r);
    }
    function ot(i, l) {
      var c = [n(), n(), n(), n()];
      Fe(c[0], x), Fe(c[1], P), Fe(c[2], f), ge(c[3], x, P), Mt(i, c, l);
    }
    function F(i, l, c) {
      var r = new Uint8Array(64), d = [n(), n(), n(), n()], b;
      for (c || a(l, 32), it(r, l, 32), r[0] &= 248, r[31] &= 127, r[31] |= 64, ot(d, r), Nt(i, d), b = 0; b < 32; b++) l[b + 32] = i[b];
      return 0;
    }
    var G = new Float64Array([237, 211, 245, 92, 26, 99, 18, 88, 214, 156, 247, 162, 222, 249, 222, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 16]);
    function E(i, l) {
      var c, r, d, b;
      for (r = 63; r >= 32; --r) {
        for (c = 0, d = r - 32, b = r - 12; d < b; ++d)
          l[d] += c - 16 * l[r] * G[d - (r - 32)], c = Math.floor((l[d] + 128) / 256), l[d] -= c * 256;
        l[d] += c, l[r] = 0;
      }
      for (c = 0, d = 0; d < 32; d++)
        l[d] += c - (l[31] >> 4) * G[d], c = l[d] >> 8, l[d] &= 255;
      for (d = 0; d < 32; d++) l[d] -= c * G[d];
      for (r = 0; r < 32; r++)
        l[r + 1] += l[r] >> 8, i[r] = l[r] & 255;
    }
    function R(i) {
      var l = new Float64Array(64), c;
      for (c = 0; c < 64; c++) l[c] = i[c];
      for (c = 0; c < 64; c++) i[c] = 0;
      E(i, l);
    }
    function ee(i, l, c, r) {
      var d = new Uint8Array(64), b = new Uint8Array(64), h = new Uint8Array(64), I, T, H = new Float64Array(64), L = [n(), n(), n(), n()];
      it(d, r, 32), d[0] &= 248, d[31] &= 127, d[31] |= 64;
      var ve = c + 64;
      for (I = 0; I < c; I++) i[64 + I] = l[I];
      for (I = 0; I < 32; I++) i[32 + I] = d[32 + I];
      for (it(h, i.subarray(32), c + 32), R(h), ot(L, h), Nt(i, L), I = 32; I < 64; I++) i[I] = r[I];
      for (it(b, i, c + 64), R(b), I = 0; I < 64; I++) H[I] = 0;
      for (I = 0; I < 32; I++) H[I] = h[I];
      for (I = 0; I < 32; I++)
        for (T = 0; T < 32; T++)
          H[I + T] += b[I] * d[T];
      return E(i.subarray(32), H), ve;
    }
    function Te(i, l) {
      var c = n(), r = n(), d = n(), b = n(), h = n(), I = n(), T = n();
      return Fe(i[2], f), dt(i[1], l), qe(d, i[1]), ge(b, d, g), He(d, d, i[2]), ze(b, i[2], b), qe(h, b), qe(I, h), ge(T, I, h), ge(c, T, d), ge(c, c, b), Bt(c, c), ge(c, c, d), ge(c, c, b), ge(c, c, b), ge(i[0], c, b), qe(r, i[0]), ge(r, r, b), Ye(r, d) && ge(i[0], i[0], U), qe(r, i[0]), ge(r, r, b), Ye(r, d) ? -1 : (tt(i[0]) === l[31] >> 7 && He(i[0], o, i[0]), ge(i[3], i[0], i[1]), 0);
    }
    function xn(i, l, c, r) {
      var d, b = new Uint8Array(32), h = new Uint8Array(64), I = [n(), n(), n(), n()], T = [n(), n(), n(), n()];
      if (c < 64 || Te(T, r)) return -1;
      for (d = 0; d < c; d++) i[d] = l[d];
      for (d = 0; d < 32; d++) i[d + 32] = r[d];
      if (it(h, i, c), R(h), Mt(I, T, h), ot(T, l.subarray(32)), It(I, T), Nt(b, I), c -= 64, j(l, 0, b, 0)) {
        for (d = 0; d < c; d++) i[d] = 0;
        return -1;
      }
      for (d = 0; d < c; d++) i[d] = l[d + 64];
      return c;
    }
    var nn = 32, Dn = 24, vn = 32, rn = 16, Cn = 32, kn = 32, wn = 32, Sn = 32, pr = 32, ta = Dn, Rs = vn, Bs = rn, Et = 64, Yt = 32, an = 64, yr = 32, br = 64;
    t.lowlevel = {
      crypto_core_hsalsa20: pe,
      crypto_stream_xor: ce,
      crypto_stream: De,
      crypto_stream_salsa20_xor: $e,
      crypto_stream_salsa20: Se,
      crypto_onetimeauth: Ue,
      crypto_onetimeauth_verify: Ke,
      crypto_verify_16: S,
      crypto_verify_32: j,
      crypto_secretbox: Ae,
      crypto_secretbox_open: st,
      crypto_scalarmult: nt,
      crypto_scalarmult_base: bt,
      crypto_box_beforenm: At,
      crypto_box_afternm: Vt,
      crypto_box: en,
      crypto_box_open: tn,
      crypto_box_keypair: jt,
      crypto_hash: it,
      crypto_sign: ee,
      crypto_sign_keypair: F,
      crypto_sign_open: xn,
      crypto_secretbox_KEYBYTES: nn,
      crypto_secretbox_NONCEBYTES: Dn,
      crypto_secretbox_ZEROBYTES: vn,
      crypto_secretbox_BOXZEROBYTES: rn,
      crypto_scalarmult_BYTES: Cn,
      crypto_scalarmult_SCALARBYTES: kn,
      crypto_box_PUBLICKEYBYTES: wn,
      crypto_box_SECRETKEYBYTES: Sn,
      crypto_box_BEFORENMBYTES: pr,
      crypto_box_NONCEBYTES: ta,
      crypto_box_ZEROBYTES: Rs,
      crypto_box_BOXZEROBYTES: Bs,
      crypto_sign_BYTES: Et,
      crypto_sign_PUBLICKEYBYTES: Yt,
      crypto_sign_SECRETKEYBYTES: an,
      crypto_sign_SEEDBYTES: yr,
      crypto_hash_BYTES: br,
      gf: n,
      D: g,
      L: G,
      pack25519: ke,
      unpack25519: dt,
      M: ge,
      A: ze,
      S: qe,
      Z: He,
      pow2523: Bt,
      add: It,
      set25519: Fe,
      modL: E,
      scalarmult: Mt,
      scalarbase: ot
    };
    function na(i, l) {
      if (i.length !== nn) throw new Error("bad key size");
      if (l.length !== Dn) throw new Error("bad nonce size");
    }
    function Os(i, l) {
      if (i.length !== wn) throw new Error("bad public key size");
      if (l.length !== Sn) throw new Error("bad secret key size");
    }
    function rt() {
      for (var i = 0; i < arguments.length; i++)
        if (!(arguments[i] instanceof Uint8Array))
          throw new TypeError("unexpected type, use Uint8Array");
    }
    function ra(i) {
      for (var l = 0; l < i.length; l++) i[l] = 0;
    }
    t.randomBytes = function(i) {
      var l = new Uint8Array(i);
      return a(l, i), l;
    }, t.secretbox = function(i, l, c) {
      rt(i, l, c), na(c, l);
      for (var r = new Uint8Array(vn + i.length), d = new Uint8Array(r.length), b = 0; b < i.length; b++) r[b + vn] = i[b];
      return Ae(d, r, r.length, l, c), d.subarray(rn);
    }, t.secretbox.open = function(i, l, c) {
      rt(i, l, c), na(c, l);
      for (var r = new Uint8Array(rn + i.length), d = new Uint8Array(r.length), b = 0; b < i.length; b++) r[b + rn] = i[b];
      return r.length < 32 || st(d, r, r.length, l, c) !== 0 ? null : d.subarray(vn);
    }, t.secretbox.keyLength = nn, t.secretbox.nonceLength = Dn, t.secretbox.overheadLength = rn, t.scalarMult = function(i, l) {
      if (rt(i, l), i.length !== kn) throw new Error("bad n size");
      if (l.length !== Cn) throw new Error("bad p size");
      var c = new Uint8Array(Cn);
      return nt(c, i, l), c;
    }, t.scalarMult.base = function(i) {
      if (rt(i), i.length !== kn) throw new Error("bad n size");
      var l = new Uint8Array(Cn);
      return bt(l, i), l;
    }, t.scalarMult.scalarLength = kn, t.scalarMult.groupElementLength = Cn, t.box = function(i, l, c, r) {
      var d = t.box.before(c, r);
      return t.secretbox(i, l, d);
    }, t.box.before = function(i, l) {
      rt(i, l), Os(i, l);
      var c = new Uint8Array(pr);
      return At(c, i, l), c;
    }, t.box.after = t.secretbox, t.box.open = function(i, l, c, r) {
      var d = t.box.before(c, r);
      return t.secretbox.open(i, l, d);
    }, t.box.open.after = t.secretbox.open, t.box.keyPair = function() {
      var i = new Uint8Array(wn), l = new Uint8Array(Sn);
      return jt(i, l), { publicKey: i, secretKey: l };
    }, t.box.keyPair.fromSecretKey = function(i) {
      if (rt(i), i.length !== Sn)
        throw new Error("bad secret key size");
      var l = new Uint8Array(wn);
      return bt(l, i), { publicKey: l, secretKey: new Uint8Array(i) };
    }, t.box.publicKeyLength = wn, t.box.secretKeyLength = Sn, t.box.sharedKeyLength = pr, t.box.nonceLength = ta, t.box.overheadLength = t.secretbox.overheadLength, t.sign = function(i, l) {
      if (rt(i, l), l.length !== an)
        throw new Error("bad secret key size");
      var c = new Uint8Array(Et + i.length);
      return ee(c, i, i.length, l), c;
    }, t.sign.open = function(i, l) {
      if (rt(i, l), l.length !== Yt)
        throw new Error("bad public key size");
      var c = new Uint8Array(i.length), r = xn(c, i, i.length, l);
      if (r < 0) return null;
      for (var d = new Uint8Array(r), b = 0; b < d.length; b++) d[b] = c[b];
      return d;
    }, t.sign.detached = function(i, l) {
      for (var c = t.sign(i, l), r = new Uint8Array(Et), d = 0; d < r.length; d++) r[d] = c[d];
      return r;
    }, t.sign.detached.verify = function(i, l, c) {
      if (rt(i, l, c), l.length !== Et)
        throw new Error("bad signature size");
      if (c.length !== Yt)
        throw new Error("bad public key size");
      var r = new Uint8Array(Et + i.length), d = new Uint8Array(Et + i.length), b;
      for (b = 0; b < Et; b++) r[b] = l[b];
      for (b = 0; b < i.length; b++) r[b + Et] = i[b];
      return xn(d, r, r.length, c) >= 0;
    }, t.sign.keyPair = function() {
      var i = new Uint8Array(Yt), l = new Uint8Array(an);
      return F(i, l), { publicKey: i, secretKey: l };
    }, t.sign.keyPair.fromSecretKey = function(i) {
      if (rt(i), i.length !== an)
        throw new Error("bad secret key size");
      for (var l = new Uint8Array(Yt), c = 0; c < l.length; c++) l[c] = i[32 + c];
      return { publicKey: l, secretKey: new Uint8Array(i) };
    }, t.sign.keyPair.fromSeed = function(i) {
      if (rt(i), i.length !== yr)
        throw new Error("bad seed size");
      for (var l = new Uint8Array(Yt), c = new Uint8Array(an), r = 0; r < 32; r++) c[r] = i[r];
      return F(l, c, !0), { publicKey: l, secretKey: c };
    }, t.sign.publicKeyLength = Yt, t.sign.secretKeyLength = an, t.sign.seedLength = yr, t.sign.signatureLength = Et, t.hash = function(i) {
      rt(i);
      var l = new Uint8Array(br);
      return it(l, i, i.length), l;
    }, t.hash.hashLength = br, t.verify = function(i, l) {
      return rt(i, l), i.length === 0 || l.length === 0 || i.length !== l.length ? !1 : W(i, 0, l, 0, i.length) === 0;
    }, t.setPRNG = function(i) {
      a = i;
    }, function() {
      var i = typeof self < "u" ? self.crypto || self.msCrypto : null;
      if (i && i.getRandomValues) {
        var l = 65536;
        t.setPRNG(function(c, r) {
          var d, b = new Uint8Array(r);
          for (d = 0; d < r; d += l)
            i.getRandomValues(b.subarray(d, d + Math.min(r - d, l)));
          for (d = 0; d < r; d++) c[d] = b[d];
          ra(b);
        });
      } else typeof Ai < "u" && (i = Mi, i && i.randomBytes && t.setPRNG(function(c, r) {
        var d, b = i.randomBytes(r);
        for (d = 0; d < r; d++) c[d] = b[d];
        ra(b);
      }));
    }();
  })(e.exports ? e.exports : self.nacl = self.nacl || {});
})(Ua);
var Ei = Ua.exports;
const lt = /* @__PURE__ */ wi(Ei), Pa = new TextEncoder(), Ga = new TextDecoder("utf-8", { fatal: !0 });
function fn(e) {
  let t = "";
  for (let n = 0; n < e.length; n += 8192)
    t += String.fromCharCode(...e.subarray(n, n + 8192));
  return btoa(t);
}
function Tt(e) {
  return Uint8Array.from(atob(e), (t) => t.charCodeAt(0));
}
function un(e) {
  return typeof e == "string" && /^[A-Za-z0-9+/]{43}=$/.test(e) && Tt(e).some((t) => t !== 0);
}
function Ra() {
  const e = lt.box.keyPair();
  return { publicKey: fn(e.publicKey), secretKey: e.secretKey };
}
function $i(e) {
  return fn(lt.box.keyPair.fromSecretKey(e).publicKey);
}
function _i() {
  return fn(lt.randomBytes(18));
}
function Ti(e, t, n) {
  const a = lt.randomBytes(lt.box.nonceLength), s = lt.box(Pa.encode(JSON.stringify(e)), a, Tt(t), n);
  return { nonce: fn(a), ciphertext: fn(s) };
}
function Ba(e, t, n) {
  try {
    if (!un(t) || typeof (e == null ? void 0 : e.nonce) != "string" || e.nonce.length !== 32 || typeof e.ciphertext != "string") return null;
    const a = lt.box.open(Tt(e.ciphertext), Tt(e.nonce), Tt(t), n);
    return a ? JSON.parse(Ga.decode(a)) : null;
  } catch {
    return null;
  }
}
function Ui(e) {
  const t = lt.box.keyPair.fromSecretKey(e).publicKey, n = lt.box.before(t, e), a = Pa.encode("CyberCall archive records v1"), s = new Uint8Array(a.length + n.length);
  s.set(a), s.set(n, a.length);
  const u = lt.hash(s).slice(0, lt.secretbox.keyLength);
  return s.fill(0), n.fill(0), u;
}
function Pi(e, t) {
  try {
    if (typeof (e == null ? void 0 : e.nonce) != "string" || e.nonce.length !== 32 || typeof e.ciphertext != "string") return null;
    const n = lt.secretbox.open(Tt(e.ciphertext), Tt(e.nonce), t);
    return n ? JSON.parse(Ga.decode(n)) : null;
  } catch {
    return null;
  }
}
const Oa = "messageArchivePublicKey", Ee = (e = game.user) => (e == null ? void 0 : e.isGM) === !0 && e.role === CONST.USER_ROLES.GAMEMASTER, Gt = () => {
  var e, t;
  return ((e = game.socket) == null ? void 0 : e.connected) !== !1 && Ee((t = game.users) == null ? void 0 : t.activeGM) ? game.users.activeGM : null;
}, at = () => {
  var e;
  return Ee() && ((e = Gt()) == null ? void 0 : e.id) === game.user.id;
};
function La() {
  if (!Ee()) return null;
  const e = game.settings.get(C, Oa);
  if (!un(e)) return null;
  try {
    const t = localStorage.getItem(`${C}.archive-key.${game.world.id}.${game.user.id}`);
    if (!un(t)) return null;
    const n = Tt(t);
    return $i(n) === e ? { secretKey: n, recordKey: Ui(n) } : null;
  } catch {
    return null;
  }
}
const Da = "world.cybercall-archive", Cr = { PLAYER: "NONE", TRUSTED: "NONE", ASSISTANT: "NONE", GAMEMASTER: "OWNER" }, Qn = (e) => {
  var t;
  return ((t = e == null ? void 0 : e.flags) == null ? void 0 : t[C]) ?? {};
};
function ar(e) {
  let t = 2166136261, n = 5381;
  for (let a = 0; a < e.length; a++)
    t = Math.imul(t ^ e.charCodeAt(a), 16777619), n = Math.imul(n, 33) ^ e.charCodeAt(a);
  return [t, n].map((a) => (a >>> 0).toString(16).padStart(8, "0")).join("");
}
function ka(e, t) {
  var n;
  return typeof (t == null ? void 0 : t.origin) == "string" && ar(t.origin) === e.id && ((n = t.message) == null ? void 0 : n.kind) === pt ? t : null;
}
function Wt(e) {
  return !e || !Ee() ? null : ka(e, Qn(e).archiveRecord);
}
function sr(e, t) {
  return t != null && t.id ? e.senderUserId === t.id || e.recipientUserIds.includes(t.id) ? !0 : Ee(t) ? !e.contactUserId && (e.contactManagedByGM || e.contactIsNpc) ? !0 : game.settings.get(C, "gmViewPlayerMessages") === !0 : !1 : !1;
}
let Rt = /* @__PURE__ */ new Map(), ca = !1;
async function Gi(e) {
  var s, u, o;
  const t = [...Rt.values()].filter((f) => {
    var m;
    return ((m = Qn(f).archiveRecord) == null ? void 0 : m.version) === 1;
  });
  if (!t.length || !at()) return !1;
  const n = (s = La()) == null ? void 0 : s.recordKey, a = [];
  for (const f of t) {
    const m = n && ka(f, Pi(Qn(f).archiveRecord, n));
    m && a.push({ _id: f.id, [`flags.${C}.archiveRecord`]: {
      version: 2,
      origin: m.origin,
      message: m.message,
      "-=nonce": null,
      "-=ciphertext": null
    } });
  }
  t.length !== a.length && !ca && (ca = !0, (o = (u = ui.notifications) == null ? void 0 : u.warn) == null || o.call(u, "CyberCall kept archive records from the encrypted build. Connect with the GM browser that originally opened them to migrate them."));
  for (let f = 0; f < a.length && at(); f += 40) {
    const m = a.slice(f, f + 40), g = await game.journal.documentClass.updateDocuments(m, { pack: e.collection, diff: !1 });
    if (g.length !== m.length || g.some((p) => !Wt(p))) throw new Error("Could not verify converted CyberCall archive records.");
    for (const p of g) Rt.set(p.id, p);
  }
  return !!a.length;
}
async function Fa(e = !1) {
  var n, a;
  if (!Ee()) return null;
  let t = game.packs.get(Da);
  if (!t && e && at() && (t = await (((a = (n = foundry.documents) == null ? void 0 : n.collections) == null ? void 0 : a.CompendiumCollection) ?? (typeof CompendiumCollection < "u" ? CompendiumCollection : null)).createCompendium({ name: "cybercall-archive", label: "CyberCall Archive", type: "JournalEntry", ownership: Cr }), await t.configure({ ownership: Cr, locked: !1 })), t && (t.documentName !== "JournalEntry" || !Object.entries(Cr).every(([s, u]) => {
    var o;
    return ((o = t.ownership) == null ? void 0 : o[s]) === u;
  })))
    throw new Error("Restore GM-only access to the CyberCall Archive in Compendium Packs.");
  return t;
}
async function qa(e) {
  if (!Ee()) return;
  const t = await (e == null ? void 0 : e.getDocuments()) ?? [];
  Rt = new Map(t.map((n) => [n.id, n]));
}
function ja() {
  return Ee() ? [...Rt.values()].flatMap((e) => {
    const t = Wt(e);
    return t ? [t.message] : [];
  }) : [];
}
function Br(e) {
  const t = Rt.get(ar(e)), n = Wt(t);
  if (t && (n == null ? void 0 : n.origin) !== e) throw new Error("CyberCall archive record ID conflict.");
  return n;
}
async function Or(e, t) {
  if (!at()) throw new Error("CyberCall lost its active GM.");
  const n = /* @__PURE__ */ new Map();
  for (const { origin: s, message: u } of t) {
    if (Br(s)) continue;
    const f = ar(s);
    if (n.has(f) && n.get(f).origin !== s) throw new Error("CyberCall archive record ID conflict.");
    n.set(f, { origin: s, message: u });
  }
  const a = [...n];
  for (let s = 0; s < a.length; s += 40) {
    if (!at()) throw new Error("CyberCall lost its active GM.");
    const u = a.slice(s, s + 40), o = u.map(([m, g]) => ({
      _id: m,
      name: "CyberCall Message Record",
      ownership: { default: 0 },
      flags: { [C]: { archiveRecord: { version: 2, origin: g.origin, message: { ...g.message, kind: pt } } } }
    })), f = await game.journal.documentClass.createDocuments(o, { pack: e.collection, keepId: !0, renderSheet: !1 });
    for (const m of f) {
      const g = n.get(m.id), p = Wt(m);
      if (!g || m.pack !== e.collection || (p == null ? void 0 : p.origin) !== g.origin || JSON.stringify(Pt(p.message)) !== JSON.stringify(Pt(g.message)))
        throw new Error("Could not verify a saved CyberCall archive record.");
      Rt.set(m.id, m);
    }
    if (f.length !== o.length || u.some(([m]) => !Rt.has(m))) throw new Error("CyberCall archive write was incomplete.");
  }
  return n.size;
}
function Ri() {
  return Ee() ? [...Rt.values()].filter(Wt) : [];
}
async function Bi(e, t) {
  if (!t.length || !at()) return;
  const n = await game.journal.documentClass.deleteDocuments(t, { pack: e.collection });
  for (const a of n) Rt.delete(a.id);
}
const Va = "conversationArchive", Ut = "pendingMessages", Nr = "messageArchiveMigrated", Mr = "messageArchiveChatCleaned", Jt = Qn, Ka = (e) => typeof Jt(e)[Va] == "string", Oi = () => {
  var e;
  return (((e = game.journal) == null ? void 0 : e.contents) ?? []).filter(Ka);
}, Lr = (e) => [.../* @__PURE__ */ new Set([e.senderUserId, ...e.recipientUserIds])].sort(), za = ar, ft = at, Dr = (e) => ["recipientActorIds", "recipientNumbers", "groupMemberUserIds", "groupMemberNames"].every((t) => e[t] == null || Array.isArray(e[t]));
function Ya(e, t, n) {
  return (e == null ? void 0 : e.senderUserId) !== t || typeof e.id != "string" || !e.id || za(e.id) !== n || !Array.isArray(e.recipientUserIds) || !Dr(e) || !e.body || !e.threadId ? null : Pt({ ...e, chatMessageId: "" });
}
function Ha(e) {
  return (e.messageType === "text" || e.eventType === "group-created") && (e.conversationType === "group" || !!e.contactUserId) && e.recipientUserIds.some((t) => {
    const n = game.users.get(t);
    return (n == null ? void 0 : n.isGM) === !1 && t !== e.senderUserId;
  });
}
function Wa(e, t = e.getFlag(C, Ut) ?? {}) {
  return Object.entries(t).flatMap(([n, a]) => {
    const s = Ya(a, e.id, n);
    return !s || !Ha(s) ? [] : s.senderUserId === game.user.id || s.recipientUserIds.includes(game.user.id) ? [s] : [];
  });
}
function Er(e) {
  var f, m, g, p;
  const t = Jt(e), n = t.kind === pt ? t : t.message;
  if ((n == null ? void 0 : n.kind) !== pt || t.archiveNotice) return null;
  const a = ((f = e.author) == null ? void 0 : f.id) ?? ((m = e.user) == null ? void 0 : m.id) ?? e.user ?? ((g = e._source) == null ? void 0 : g.author) ?? ((p = e._source) == null ? void 0 : p.user);
  if (!Array.isArray(e.whisper)) return null;
  const s = new Set(e.whisper.map((x) => (x == null ? void 0 : x.id) ?? x));
  if (!a || a !== n.senderUserId || !s.size || !Array.isArray(n.recipientUserIds)) return null;
  const u = /* @__PURE__ */ new Set([a, ...n.recipientUserIds]);
  if (n.recipientUserIds.some((x) => x !== a && !s.has(x)) || [...s].some((x) => !u.has(x))) return null;
  const o = new Date(n.createdAt || e.timestamp);
  return !Number.isFinite(o.getTime()) || !n.threadId || !n.body || !Dr(n) ? null : Pt({ ...n, id: n.id || e.id, chatMessageId: e.id, createdAt: o.toISOString() });
}
async function Li(e) {
  var s, u, o, f, m;
  const t = za(e.id), n = game.user;
  try {
    await n.setFlag(C, `${Ut}.${t}`, e);
  } catch (g) {
    throw (u = (s = ui.notifications) == null ? void 0 : s.error) == null || u.call(s, "CyberCall could not save the message to your outbox."), g;
  }
  return ft() && await Zt(), ((o = n.getFlag(C, Ut)) == null ? void 0 : o[t]) && !Gt() && !Ha(e) && (e.messageType === "text" || e.eventType === "group-created") && ((m = (f = ui.notifications) == null ? void 0 : f.info) == null || m.call(f, "Message queued. A GM will deliver it when they connect.")), e;
}
function la(e) {
  const { origin: t, message: n } = Jt(e);
  if (typeof t != "string" || (n == null ? void 0 : n.kind) !== pt || !n.id || !n.threadId || !n.senderUserId || !Array.isArray(n.recipientUserIds) || !Dr(n) || !Number.isFinite(Date.parse(n.createdAt))) return null;
  const a = Pt(n);
  return Jt(e.parent)[Va] !== JSON.stringify([a.threadId, Lr(a)]) ? null : { origin: t, message: a };
}
async function Di(e) {
  var n, a;
  let t = !1;
  for (const s of Oi()) {
    if (!ft()) break;
    const o = s.pages.contents.map((g) => ({ page: g, record: la(g) })).filter((g) => g.record), f = o.map((g) => g.record);
    await Or(e, f);
    for (const g of f) {
      const p = Br(g.origin);
      if (!p || JSON.stringify(Pt(p.message)) !== JSON.stringify(g.message))
        throw new Error("A migrated CyberCall message could not be verified.");
    }
    if (!ft()) break;
    const m = o.filter(({ page: g, record: p }) => {
      const x = la(s.pages.get(g.id));
      return (x == null ? void 0 : x.origin) === p.origin && JSON.stringify(x.message) === JSON.stringify(p.message);
    });
    if (m.length && await s.deleteEmbeddedDocuments("JournalEntryPage", m.map((g) => g.page.id)), !ft()) break;
    s.pages.contents.length ? fa.has(s.id) || (fa.add(s.id), console.warn("CyberCall preserved unrecognized pages in journal", s.id), (a = (n = ui.notifications) == null ? void 0 : n.warn) == null || a.call(n, "CyberCall kept unrecognized legacy journal pages for GM review. The journal ID is in the console.")) : await s.delete(), t || (t = !!m.length);
  }
  return t;
}
function Ja(e) {
  return `<div class="cybercall-chat-card">New CyberCall activity. <button type="button" data-cybercall-open-thread data-cybercall-thread-id="${Ea(e)}">Open CyberCall</button></div>`;
}
async function ki(e) {
  var g, p, x, P;
  if (game.settings.get(C, Mr)) return !1;
  const t = game.messages.documentClass, n = (g = t.database) != null && g.get ? await t.database.get(t, { query: {} }) : game.messages.contents, a = game.settings.get(C, Nr), s = [], u = [], o = [];
  for (const U of n) {
    const B = Jt(U);
    if (B.archiveNotice) {
      typeof B.archiveOrigin == "string" && o.push({ doc: U, origin: B.archiveOrigin, legacy: !1 });
      continue;
    }
    if (B.kind !== pt && ((p = B.message) == null ? void 0 : p.kind) !== pt) continue;
    const W = Er(U);
    if (!W) {
      s.push(U.id);
      continue;
    }
    const S = `chat:${U.id}`;
    a || u.push({ origin: S, message: W }), o.push({ doc: U, origin: S, legacy: !0 });
  }
  if (!ft()) return !1;
  const f = await Or(e, u), m = [];
  for (const { doc: U, origin: B, legacy: W } of o) {
    const S = Br(B);
    if (!S) {
      (!a || !W || !Rr(U)) && s.push(U.id);
      continue;
    }
    if (W && JSON.stringify(Pt(S.message)) !== JSON.stringify(Er(U))) {
      s.push(U.id);
      continue;
    }
    const j = {
      _id: U.id,
      content: Ja(S.message.threadId),
      [`flags.${C}.archiveNotice`]: !0,
      [`flags.${C}.archiveOrigin`]: B
    };
    for (const k of Object.keys(Jt(U)))
      ["archiveNotice", "archiveOrigin"].includes(k) || (j[`flags.${C}.-=${k}`] = null);
    m.push(j);
  }
  for (let U = 0; U < m.length && ft(); U += 40) {
    const B = m.slice(U, U + 40);
    if ((await t.updateDocuments(B, { diff: !1, renderSheet: !1 })).length !== B.length) throw new Error("CyberCall could not update all legacy chat cards.");
  }
  return ft() && (await game.settings.set(C, Nr, !0), await game.settings.set(C, Mr, !0), s.length && (console.warn("CyberCall preserved legacy chat records awaiting review:", s), (P = (x = ui.notifications) == null ? void 0 : x.warn) == null || P.call(x, `CyberCall kept ${s.length} unverified chat records for GM review. Their IDs are in the console.`))), !!f;
}
async function Fi(e, t, n, a) {
  var m, g, p;
  let s = a;
  if ((a == null ? void 0 : a.version) === 1) {
    const x = (m = La()) == null ? void 0 : m.secretKey, P = x && Ba(a, a.publicKey, x);
    if ((P == null ? void 0 : P.kind) !== "outbox") {
      ua || (ua = !0, (p = (g = ui.notifications) == null ? void 0 : g.warn) == null || p.call(g, "CyberCall kept messages queued by the encrypted build. Connect with the GM browser that originally opened that archive to deliver them."));
      return;
    }
    s = P.message;
  }
  const u = Ya(s, t.id, n);
  if (!u) return;
  const o = JSON.stringify([t.id, u.id]), f = await Or(e, [{ origin: o, message: u }]);
  try {
    await t.unsetFlag(C, `${Ut}.${n}`);
  } catch (x) {
    console.warn("CyberCall saved the message and will retry clearing its outbox entry.", x);
  }
  if (f) {
    try {
      const x = game.messages.documentClass;
      await x.create({
        speaker: x.getSpeaker({ alias: "CyberCall" }),
        whisper: Lr(u),
        content: Ja(u.threadId),
        flags: { [C]: { archiveNotice: !0, archiveOrigin: o } }
      });
    } catch (x) {
      console.warn("CyberCall saved the message but could not create its chat card.", x);
    }
    return u;
  }
}
async function qi(e) {
  const t = Ri(), n = Ci(t.map((o) => ({ id: o.id, flags: { [C]: { message: Wt(o).message } } })));
  if (!n.length) return !1;
  const a = new Set(n), s = new Set(t.filter((o) => a.has(o.id)).map((o) => Wt(o).origin)), u = game.messages.contents.filter((o) => {
    const f = Jt(o);
    return f.archiveNotice ? s.has(f.archiveOrigin) : s.has(`chat:${o.id}`) && Rr(o) && Er(o);
  });
  return u.length && ft() && await game.messages.documentClass.deleteDocuments(u.map((o) => o.id)), await Bi(e, n), !0;
}
const fa = /* @__PURE__ */ new Set();
let ua = !1, Mn, Lt, wr = !1, Sr = !1;
const Za = "cybercall.archiveChanged";
function ji() {
  return Lt ?? (Mn && Mn === game.packs.get(Da) ? Promise.resolve() : Zt());
}
async function Vi() {
  if (Ee()) {
    if (Lt) return Lt;
    await qa(await Fa());
  }
}
function Zt(e = !1) {
  return ft() ? (Sr || (Sr = e), wr = !0, Lt || (Lt = Promise.resolve().then(async () => {
    var n;
    const t = await Fa(!0);
    if (!(!t || !ft()))
      for (; wr && ft(); ) {
        wr = !1;
        let a = !1;
        (t !== Mn || Sr) && (Sr = !1, await qa(t), a = await Gi(t), Mn = t);
        const s = await Di(t), u = await ki(t), o = [];
        for (const g of game.users.contents) {
          const p = g.getFlag(C, Ut) ?? {};
          for (const [x, P] of Object.entries(p)) {
            if (!ft()) return;
            try {
              const U = await Fi(t, g, x, P);
              U && o.push(U);
            } catch (U) {
              console.warn("CyberCall will retry the queued message.", U);
            }
          }
        }
        const f = await qi(t), m = a || s || u || f;
        if (m || o.length) {
          const g = m ? [] : [...new Set(o.flatMap(Lr))];
          (n = game.socket) == null || n.emit(mt, { action: "archiveChanged", targetUserIds: g }), typeof Hooks < "u" && Hooks.callAll(Za, o);
        }
      }
  }).catch((t) => {
    Mn = void 0, console.warn("CyberCall archive maintenance will retry.", t);
  }).finally(() => {
    Lt = void 0;
  }), Lt)) : Promise.resolve();
}
const on = "messageHistoryRequest", Xn = "messageHistoryTransport", Kn = 24e3, Ki = 15e3, Qa = "archiveHistory";
let gt = null, _e = null, ir = () => {
}, En, dn = !1, or = !1;
const da = /* @__PURE__ */ new Map();
let zn;
function On() {
  var e;
  return (e = Gt()) == null ? void 0 : e.getFlag(C, Xn);
}
async function zi() {
  Ee() && (zn ?? (zn = Ra()), game.user.getFlag(C, Xn) !== zn.publicKey && await game.user.setFlag(C, Xn, zn.publicKey));
}
function Xa() {
  var e;
  return !gt || gt.gmId !== ((e = Gt()) == null ? void 0 : e.id) || gt.publicKey !== On() ? [] : gt.messages.filter((t) => sr(t, game.user));
}
function es() {
  var e;
  return Ee() ? "" : Gt() ? or ? "CyberCall could not load messages. Use Refresh to try again." : !gt || gt.gmId !== ((e = Gt()) == null ? void 0 : e.id) ? "Loading CyberCall messages…" : "" : "You can message other players. Archived history loads when a GM connects.";
}
function Yi(e) {
  ir = e;
}
function kr() {
  _e && (clearTimeout(_e.timeout), _e.secretKey.fill(0)), _e = null;
}
function Hi() {
  Ee() || (clearTimeout(En), En = void 0, kr(), gt = null, dn = !1, or = !1, ir([], null));
}
function Fr() {
  if (!(Ee() || !Gt() || !un(On()))) {
    if (_e) {
      dn = !0;
      return;
    }
    En || (En = setTimeout(() => {
      En = void 0, Wi();
    }, 250));
  }
}
async function Wi() {
  var u;
  const e = (u = Gt()) == null ? void 0 : u.id, t = On();
  if (!e || !un(t) || Ee()) return;
  const n = Ra(), a = { id: _i(), gmId: e, publicKey: n.publicKey }, s = { request: a, gmPublicKey: t, secretKey: n.secretKey, chunks: /* @__PURE__ */ new Map() };
  _e = s, s.timeout = setTimeout(() => $r(s), Ki);
  try {
    await game.user.setFlag(C, on, a);
  } catch {
    $r(s);
  }
}
function $r(e) {
  _e === e && (kr(), or = !0, ir(Xa(), null), dn && (dn = !1, Fr()));
}
async function Ji(e, t, n) {
  var p, x, P, U;
  if (!at() || n !== e.id || !e.active || Ee(e) || Number(e.role) < Number(game.settings.get(C, "minimumRole"))) return;
  const a = (x = (p = t.flags) == null ? void 0 : p[C]) == null ? void 0 : x[on], s = e.getFlag(C, on);
  if ((s == null ? void 0 : s.gmId) !== game.user.id || typeof s.id != "string" || !/^[A-Za-z0-9+/]{24}$/.test(s.id) || !un(s.publicKey) || (a == null ? void 0 : a.id) !== s.id) return;
  const u = Date.now();
  if (u - (da.get(e.id) ?? 0) < 200) return;
  da.set(e.id, u), await ji();
  const o = zn;
  if (!o || o.publicKey !== On() || !e.active || ((P = e.getFlag(C, on)) == null ? void 0 : P.id) !== s.id) return;
  const f = ja().filter((B) => sr(B, e)), m = fn(new TextEncoder().encode(JSON.stringify(f))), g = Math.ceil(m.length / Kn);
  for (let B = 0; B < g; B++) {
    if (!at() || !e.active || ((U = e.getFlag(C, on)) == null ? void 0 : U.id) !== s.id) return;
    const W = m.slice(B * Kn, (B + 1) * Kn), S = Ti({ kind: "history", requestId: s.id, index: B, total: g, chunk: W }, s.publicKey, o.secretKey);
    game.socket.emit(mt, { action: Qa, userId: e.id, requestId: s.id, envelope: S });
  }
}
function Zi(e) {
  var a, s;
  if ((e == null ? void 0 : e.action) !== Qa) return !1;
  if (e.userId !== game.user.id || !_e || e.requestId !== _e.request.id || _e.request.gmId !== ((a = Gt()) == null ? void 0 : a.id) || _e.gmPublicKey !== On() || typeof ((s = e.envelope) == null ? void 0 : s.ciphertext) != "string" || e.envelope.ciphertext.length > 34e3) return !0;
  const t = Ba(e.envelope, _e.gmPublicKey, _e.secretKey);
  if ((t == null ? void 0 : t.kind) !== "history" || t.requestId !== _e.request.id || !Number.isSafeInteger(t.index) || !Number.isSafeInteger(t.total) || t.index < 0 || t.index >= t.total || typeof t.chunk != "string" || t.chunk.length > Kn || _e.total !== void 0 && _e.total !== t.total || (_e.total = t.total, _e.chunks.set(t.index, t.chunk), _e.chunks.size !== _e.total)) return !0;
  const n = Array.from({ length: _e.total }, (u, o) => _e.chunks.get(o));
  try {
    const u = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(Tt(n.join(""))));
    if (!Array.isArray(u)) throw new Error("Invalid CyberCall history.");
    const o = (gt == null ? void 0 : gt.messages) ?? null;
    gt = { gmId: _e.request.gmId, publicKey: _e.gmPublicKey, messages: u }, kr(), or = !1, ir(u, o), dn && (dn = !1, Fr());
  } catch {
    _e && $r(_e);
  }
  return !0;
}
const Tn = "playerContactDirectory", pn = "playerPersonalContactDirectory";
function Qi(e) {
  var n, a, s, u;
  const t = ((n = e.getFlag(C, Tn)) == null ? void 0 : n.playerId) ?? ((a = e.getFlag(C, pn)) == null ? void 0 : a.playerId);
  return !!(t && ((s = game.user) != null && s.isGM || ((u = game.user) == null ? void 0 : u.id) === t));
}
function cr(e) {
  var t, n, a, s;
  return !e || !((t = game.user) != null && t.isGM) && ((n = game.user) == null ? void 0 : n.id) !== e ? null : ((s = (a = game.journal) == null ? void 0 : a.contents) == null ? void 0 : s.find(
    (u) => {
      var o;
      return ((o = u.getFlag(C, pn)) == null ? void 0 : o.playerId) === e && u.testUserPermission(game.user, "OBSERVER");
    }
  )) ?? null;
}
function yn(e) {
  var n;
  const t = (n = cr(e)) == null ? void 0 : n.getFlag(C, pn);
  return t != null && t.initialized ? Object.values(t.contacts ?? {}).map(Ve).filter((a) => a.name && a.number).sort((a, s) => a.name.localeCompare(s.name)) : null;
}
function ts(e) {
  const t = new Map((yn(e) ?? []).map((n) => [n.id, n]));
  for (const n of lr(e)) t.set(n.id, n);
  return [...t.values()].sort((n, a) => n.name.localeCompare(a.name));
}
let An = null;
async function qr() {
  var n, a;
  if (!((n = game.user) != null && n.isGM)) return;
  const e = (((a = game.users) == null ? void 0 : a.contents) ?? []).filter((s) => s.isGM && s.active).sort((s, u) => s.id.localeCompare(u.id))[0];
  if (e && e.id !== game.user.id) return;
  if (An) return An;
  const t = CONST.DOCUMENT_OWNERSHIP_LEVELS;
  An = (async () => {
    var s;
    for (const u of ((s = game.users) == null ? void 0 : s.contents) ?? [])
      u.isGM || cr(u.id) || await game.journal.documentClass.create({
        name: `CyberCall Personal Contacts · ${u.name}`,
        ownership: { default: t.NONE, [u.id]: t.OWNER },
        flags: { [C]: { [pn]: { playerId: u.id, initialized: !1, contacts: {} } } }
      }, { render: !1 });
  })();
  try {
    await An;
  } finally {
    An = null;
  }
}
async function ns(e, t, n = null) {
  const a = cr(e);
  if (!a || !t) return !1;
  const s = `flags.${C}.${pn}`;
  return await a.update({
    [`${s}.initialized`]: !0,
    [`${s}.contacts.${n ? t : `-=${t}`}`]: n
  }, { render: !1 }), !0;
}
async function rs(e, t) {
  const n = cr(e);
  if (!n) return !1;
  const a = yn(e) ?? [], s = `flags.${C}.${pn}`, u = { [`${s}.initialized`]: !0 }, o = new Set(t.map((f) => f.id));
  for (const f of t) u[`${s}.contacts.${f.id}`] = Ve(f);
  for (const f of a) o.has(f.id) || (u[`${s}.contacts.-=${f.id}`] = null);
  return await n.update(u, { render: !1 }), !0;
}
function as(e) {
  var t, n, a, s;
  return !e || !((t = game.user) != null && t.isGM) && ((n = game.user) == null ? void 0 : n.id) !== e ? null : ((s = (a = game.journal) == null ? void 0 : a.contents) == null ? void 0 : s.find(
    (u) => {
      var o;
      return ((o = u.getFlag(C, Tn)) == null ? void 0 : o.playerId) === e && u.testUserPermission(game.user, "OBSERVER");
    }
  )) ?? null;
}
function lr(e) {
  var n, a;
  const t = ((a = (n = as(e)) == null ? void 0 : n.getFlag(C, Tn)) == null ? void 0 : a.contacts) ?? {};
  return Object.values(t).map(Ve).filter((s) => s.name && s.number).sort((s, u) => s.name.localeCompare(u.name));
}
async function ss(e, t, n = null) {
  var f, m;
  if (!((f = game.user) != null && f.isGM)) return;
  const a = (m = game.users) == null ? void 0 : m.get(e);
  if (!a || a.isGM) return;
  const s = as(e);
  if (!s) {
    if (!n) return;
    const g = game.journal.documentClass, p = CONST.DOCUMENT_OWNERSHIP_LEVELS;
    await g.create({
      name: `CyberCall Contacts · ${a.name}`,
      ownership: { default: p.NONE, [e]: p.OBSERVER },
      flags: { [C]: { [Tn]: { playerId: e, contacts: { [t]: n } } } }
    }, { render: !1 });
    return;
  }
  const u = `flags.${C}.${Tn}.contacts`, o = n ? t : `-=${t}`;
  await s.update({ [`${u}.${o}`]: n }, { render: !1 });
}
function Xi() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => t.isGM).map((t) => t.id);
}
function is(e) {
  return [...new Set(e.map((t) => String(t ?? "").trim()).filter(Boolean))];
}
function eo(e) {
  const t = Array.isArray(e == null ? void 0 : e.userIds) ? e.userIds : e != null && e.userId ? [e.userId] : [], n = is(t);
  return n.length ? n : Xi();
}
function to(e) {
  return !!(e != null && e.userId || Array.isArray(e == null ? void 0 : e.userIds) && e.userIds.length);
}
function _r() {
  if (Ee()) return ja().filter((t) => sr(t, game.user));
  const e = /* @__PURE__ */ new Map();
  for (const t of game.users.contents)
    for (const n of Wa(t)) e.set(n.id, n);
  for (const t of Xa()) e.set(t.id, t);
  return [...e.values()];
}
async function jr(e, t, n = {}) {
  var W;
  const a = Ve(e), s = String(t ?? "").trim();
  if (!s) return null;
  const u = game.user, o = n.recipientUserIds ? is(n.recipientUserIds) : eo(e), f = !to(e), m = n.conversationType === "group", g = String(n.threadId ?? Bn(e, u == null ? void 0 : u.id, n)), p = String(n.senderName ?? "").trim() || ut(u, "Unknown Sender"), x = (u == null ? void 0 : u.isGM) === !0 ? "" : (W = u == null ? void 0 : u.character) == null ? void 0 : W.id, P = String(n.senderActorId ?? x ?? "").trim(), U = String(n.senderNumber ?? "").trim(), B = Pt({
    threadId: g,
    senderUserId: (u == null ? void 0 : u.id) ?? "",
    senderActorId: P,
    senderName: p,
    senderNumber: U,
    senderImage: String(n.senderImage ?? Rn(u)).trim(),
    recipientUserIds: o,
    recipientActorIds: a.actorId ? [a.actorId] : [],
    recipientNumbers: n.recipientNumbers ?? (a.number ? [a.number] : []),
    contactName: String(n.contactName ?? a.name ?? ""),
    contactImage: String(n.contactImage ?? a.image ?? ""),
    contactUserId: String(n.contactUserId ?? a.userId ?? ""),
    contactManagedByGM: !m && (n.contactManagedByGM ?? (a.managedByGM === !0 || f)),
    contactIsNpc: !m && (n.contactIsNpc ?? (a.isNpc === !0 || f)),
    body: s,
    messageType: String(n.messageType ?? "text"),
    eventType: String(n.eventType ?? ""),
    conversationType: String(n.conversationType ?? "direct"),
    groupId: String(n.groupId ?? ""),
    groupName: String(n.groupName ?? ""),
    groupMemberUserIds: n.groupMemberUserIds ?? [],
    groupMemberNames: n.groupMemberNames ?? [],
    groupNpcMembers: n.groupNpcMembers ?? [],
    schemaVersion: wa
  });
  return Li(B);
}
async function no(e, t, n = {}) {
  return jr(e, t, {
    ...n,
    messageType: n.messageType ?? "event"
  });
}
let z = null, Z = null, ct = null, cn = null, vt = null, Ot = "personal", os = "", Ct = "", Yn = !1, Ht = !1, Hn = 0, Dt = null, Tr = 0, ln = null;
function $t(e = "", t = null) {
  Ct = e, Yn = t === "message", Ht = t === "group", Hn += 1;
}
function ro() {
  var e, t, n, a, s, u, o, f;
  return _t({
    callerName: ((e = z == null ? void 0 : z.callData) == null ? void 0 : e.callerName) ?? Xe.callerName,
    subtitle: ((t = z == null ? void 0 : z.callData) == null ? void 0 : t.subtitle) ?? Xe.subtitle,
    image: ((n = z == null ? void 0 : z.callData) == null ? void 0 : n.image) ?? "",
    message: ((a = z == null ? void 0 : z.callData) == null ? void 0 : a.message) ?? Xe.message,
    signal: ((s = z == null ? void 0 : z.callData) == null ? void 0 : s.signal) ?? game.settings.get(C, "defaultSignal"),
    variant: ((u = z == null ? void 0 : z.callData) == null ? void 0 : u.variant) ?? "standard",
    fullscreen: ((o = z == null ? void 0 : z.callData) == null ? void 0 : o.fullscreen) ?? !1,
    ringing: ((f = z == null ? void 0 : z.callData) == null ? void 0 : f.ringing) ?? !0
  });
}
function ao() {
  var e;
  return (((e = game.actors) == null ? void 0 : e.contents) ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    img: t.img ?? ""
  })).sort((t, n) => t.name.localeCompare(n.name));
}
function cs() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => !t.isGM).map((t) => ({
    id: t.id,
    name: ut(t, "Unknown Player"),
    active: t.active === !0
  })).sort((t, n) => t.name.localeCompare(n.name));
}
function so() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => {
    var n;
    return !t.isGM && t.id !== ((n = game.user) == null ? void 0 : n.id);
  }).map((t) => ({
    id: String(t.id),
    name: ut(t, "Unknown Player"),
    active: t.active === !0
  })).sort((t, n) => t.name.localeCompare(n.name));
}
function io(e, t) {
  var u, o, f;
  const n = /* @__PURE__ */ new Map(), a = Un(), s = [...e, ...t.filter((m) => !m.isGroup && !m.contact.userId && (m.contact.isNpc || m.isNpcRouted)).map((m) => {
    var g;
    return {
      ...m.contact,
      actorId: (g = a[m.id]) == null ? void 0 : g.actorId
    };
  })];
  for (const m of s) {
    const { actorId: g, name: p, number: x } = m;
    !g || !p || m.userId || n.has(g) || (u = game.user) != null && u.isGM && !((f = (o = game.actors) == null ? void 0 : o.get) != null && f.call(o, g)) || n.set(g, { actorId: g, name: p, number: x });
  }
  return [...n.values()].sort((m, g) => m.name.localeCompare(g.name));
}
function oo() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => {
    var n;
    return t.id !== ((n = game.user) == null ? void 0 : n.id);
  }).map((t) => ha(t, "Unknown Player")).sort((t, n) => t.name.localeCompare(n.name));
}
function Qt() {
  var e, t;
  return String(((e = game.world) == null ? void 0 : e.id) ?? ((t = game.world) == null ? void 0 : t.title) ?? "default");
}
function Vr() {
  const e = game.settings.get(C, "contacts");
  return Array.isArray(e) ? { [Qt()]: e } : !e || typeof e != "object" ? {} : e;
}
function Kr() {
  var t, n;
  if (!((t = game.user) != null && t.isGM)) {
    const a = yn((n = game.user) == null ? void 0 : n.id);
    if (a !== null) return a;
  }
  const e = Vr()[Qt()];
  return Array.isArray(e) ? e.map(Ve).filter((a) => a.name && a.number).sort((a, s) => a.name.localeCompare(s.name)) : [];
}
function fr() {
  var t, n;
  const e = (t = game.user) != null && t.isGM ? [] : lr((n = game.user) == null ? void 0 : n.id);
  return [
    ...Kr(),
    ...e.map((a) => ({ ...a, assignedToPlayer: !0 }))
  ].sort((a, s) => a.name.localeCompare(s.name));
}
function ls() {
  var n;
  if (!((n = game.user) != null && n.isGM)) return [];
  const e = cs(), t = e.find((a) => a.id === os) ?? e[0];
  return e.map((a) => ({ ...a, selected: a.id === (t == null ? void 0 : t.id) }));
}
function Ln() {
  var e;
  return ((e = ls().find((t) => t.selected)) == null ? void 0 : e.id) ?? "";
}
function co(e) {
  return e === "player" ? ts(Ln()) : e === "group" ? Ft() : fr();
}
function Ft() {
  if (Array.isArray(ln))
    return ln.map(Ve).filter((t) => t.name && t.number).sort((t, n) => t.name.localeCompare(n.name));
  const e = game.settings.get(C, "groupContacts");
  return Array.isArray(e) ? e.map(Ve).filter((t) => t.name && t.number).sort((t, n) => t.name.localeCompare(n.name)) : [];
}
function zr() {
  const e = /* @__PURE__ */ new Map();
  for (const t of [...oo(), ...Ft(), ...fr()]) {
    const n = t.userId ? `user:${t.userId}` : `number:${t.number || t.id}`;
    e.has(n) || e.set(n, t);
  }
  return [...e.values()].sort((t, n) => t.name.localeCompare(n.name));
}
async function fs(e) {
  var t;
  (t = game.user) != null && t.isGM || await rs(game.user.id, e), await game.settings.set(C, "contacts", {
    ...Vr(),
    [Qt()]: e.map(Ve)
  });
}
let jn = null;
async function us() {
  var t, n;
  if ((t = game.user) != null && t.isGM || jn || yn((n = game.user) == null ? void 0 : n.id) !== null) return;
  const e = Vr()[Qt()];
  jn = rs(game.user.id, Array.isArray(e) ? e : []);
  try {
    await jn;
  } finally {
    jn = null;
  }
}
async function er(e) {
  ln = e.map(Ve), await game.settings.set(C, "groupContacts", ln), game.socket.emit(mt, {
    action: "groupContactsChanged",
    contacts: ln
  });
}
function Yr() {
  const e = game.settings.get(C, "messageReadState");
  return !e || typeof e != "object" || Array.isArray(e) ? {} : e;
}
function ds() {
  const e = game.settings.get(C, "messageDeletedBefore");
  return !e || typeof e != "object" || Array.isArray(e) ? {} : e;
}
function Un() {
  const e = game.settings.get(C, "npcThreadBindings");
  return !e || typeof e != "object" || Array.isArray(e) ? {} : e;
}
async function Wn(e, t) {
  var a;
  if (!((a = game.user) != null && a.isGM) || !e) return;
  const n = { ...Un() };
  t === null ? delete n[e] : n[e] = { ...n[e] ?? {}, ...t }, await game.settings.set(C, "npcThreadBindings", n);
}
function ur() {
  const e = ds();
  return _r().filter((t) => {
    const n = e[t.threadId];
    return !n || t.createdAt > n;
  });
}
function gs() {
  return _a(ur(), zr(), "", Yr()).reduce((e, t) => e + Number(t.unreadCount ?? 0), 0);
}
async function lo(e, t = (/* @__PURE__ */ new Date()).toISOString()) {
  e && await game.settings.set(C, "messageReadState", {
    ...Yr(),
    [e]: t
  });
}
async function $n() {
  !Ct || !ur().some((e) => e.threadId === Ct) || await lo(Ct);
}
async function fo(e) {
  e && (await game.settings.set(C, "messageDeletedBefore", {
    ...ds(),
    [e]: (/* @__PURE__ */ new Date()).toISOString()
  }), Ct === e && ($t(), vt && (vt.contact = null), (Z == null ? void 0 : Z.mode) === "messages" && (Z.contact = null)), await Qe(), await et());
}
async function uo(e, t, n = "personal", a = "", s = {}) {
  var g, p, x, P, U, B, W, S, j, k;
  if (n === "player" && !((g = game.user) != null && g.isGM)) return !1;
  const u = s.actorId ? (p = game.actors) == null ? void 0 : p.get(s.actorId) : null, o = Ve({
    id: s.id || void 0,
    name: String(e ?? "").trim() || (u == null ? void 0 : u.name),
    number: t,
    image: Nn() && (String(a ?? "").trim() || (u == null ? void 0 : u.img)) || "",
    actorId: Nn() ? s.actorId : "",
    managedByGM: Nn() ? s.managedByGM === !0 : !1,
    isNpc: Nn() ? s.isNpc === !0 || s.managedByGM === !0 || !!s.actorId : !1
  });
  if (!o.name || !o.number)
    return (P = (x = ui.notifications) == null ? void 0 : x.warn) == null || P.call(x, "Contact name and number are required."), !1;
  if (!ii(o.number, Zn()))
    return (B = (U = ui.notifications) == null ? void 0 : U.warn) == null || B.call(U, `Enter a phone number matching ${Zn()} (# = digit, A = letter, * = letter or digit).`), !1;
  if (n === "player") {
    const X = Ln();
    if (!X) return !1;
    const oe = yn(X) ?? [];
    return !lr(X).some((ne) => ne.id === o.id) && oe.some((ne) => ne.id === o.id) ? await ns(X, o.id, o) : await ss(X, o.id, o), !0;
  }
  if (n === "group" && !game.user.isGM)
    return s.id ? !1 : Hr() ? (game.socket.emit(mt, {
      action: "groupContactAdd",
      contact: o
    }), (k = (j = ui.notifications) == null ? void 0 : j.info) == null || k.call(j, "Group contact update sent to the GM."), !0) : ((S = (W = ui.notifications) == null ? void 0 : W.warn) == null || S.call(W, "A GM must be connected to update group contacts."), !1);
  const f = n === "group" ? Ft() : Kr(), m = f.findIndex((X) => X.id === o.id);
  return m === -1 ? f.push(o) : f[m] = { ...f[m], ...o }, n === "group" ? await er(f) : await fs(f), await et(), !0;
}
async function go(e, t = "personal") {
  var n, a, s, u;
  if (t === "player") {
    const o = Ln(), f = lr(o).some((g) => g.id === e), m = (yn(o) ?? []).some((g) => g.id === e);
    !f && m ? await ns(o, e) : await ss(o, e);
    return;
  } else if (t === "group") {
    if (!game.user.isGM) {
      if (!Hr()) {
        (a = (n = ui.notifications) == null ? void 0 : n.warn) == null || a.call(n, "A GM must be connected to update group contacts.");
        return;
      }
      game.socket.emit(mt, {
        action: "groupContactRemove",
        contactId: e
      }), (u = (s = ui.notifications) == null ? void 0 : s.info) == null || u.call(s, "Group contact removal sent to the GM.");
      return;
    }
    await er(Ft().filter((o) => o.id !== e));
  } else
    await fs(Kr().filter((o) => o.id !== e));
  await et();
}
function Hr() {
  var e;
  return ((e = game.users) == null ? void 0 : e.some((t) => t.isGM && t.active)) ?? !1;
}
function bn(e = game.user) {
  if (e != null && e.isGM) return !0;
  let t = CONST.USER_ROLES.PLAYER;
  try {
    t = game.settings.get(C, "minimumRole");
  } catch (n) {
    console.warn(`${C} | Permission setting unavailable, using Player role fallback.`, n);
  }
  return Number((e == null ? void 0 : e.role) ?? 0) >= Number(t);
}
function Nn(e = game.user) {
  return !!(e != null && e.isGM);
}
function wt(e, t = null) {
  var n;
  return t != null && t[0] ? t[0] : t instanceof HTMLElement ? t : (n = e == null ? void 0 : e.element) != null && n[0] ? e.element[0] : (e == null ? void 0 : e.element) ?? null;
}
const mo = 24;
function ms(e) {
  var u, o, f;
  const t = wt(e), n = (u = t == null ? void 0 : t.querySelector) == null ? void 0 : u.call(t, ".cybercall-message-log");
  if (!(n instanceof HTMLElement)) return null;
  const a = (o = t.querySelector) == null ? void 0 : o.call(t, "[data-cybercall-active-thread]"), s = n.scrollHeight - n.clientHeight - n.scrollTop;
  return {
    threadId: String(((f = a == null ? void 0 : a.dataset) == null ? void 0 : f.cybercallActiveThread) ?? ""),
    scrollTop: n.scrollTop,
    stickToBottom: s <= mo
  };
}
function po(e, t) {
  var g;
  const n = t.querySelector(".cybercall-message-log");
  if (!(n instanceof HTMLElement)) return;
  const a = e == null ? void 0 : e._cybercallMessageScrollState, s = t.querySelector("[data-cybercall-active-thread]"), u = String(((g = s == null ? void 0 : s.dataset) == null ? void 0 : g.cybercallActiveThread) ?? ""), o = !a || a.scrollToBottom === !0 || a.stickToBottom === !0 || a.threadId !== u;
  delete e._cybercallMessageScrollState;
  const f = {};
  e._cybercallMessageScrollRestoreToken = f;
  const m = () => {
    if (e._cybercallMessageScrollRestoreToken !== f || !n.isConnected) return;
    const p = Math.max(0, n.scrollHeight - n.clientHeight);
    n.scrollTop = o ? p : Math.min(a.scrollTop, p);
  };
  m(), requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      m(), e._cybercallMessageScrollRestoreToken === f && delete e._cybercallMessageScrollRestoreToken;
    });
  });
}
function Pn(e) {
  var a;
  const t = e.querySelector("[data-cybercall-active-thread]"), n = String(((a = t == null ? void 0 : t.dataset) == null ? void 0 : a.cybercallActiveThread) ?? "");
  return n ? `thread:${n}` : e.querySelector("form[data-cybercall-group-form]") ? "new-group" : "new-message";
}
function ps(e) {
  const t = wt(e);
  if (!(t instanceof HTMLElement)) return null;
  const n = t.querySelector("form[data-cybercall-group-form]");
  if (n) {
    const o = n.elements.namedItem("groupName");
    return {
      key: Pn(t),
      groupName: (o == null ? void 0 : o.value) ?? "",
      groupMembers: [...n.querySelectorAll('input[type="checkbox"]:checked')].map((f) => `${f.name}:${f.value}`)
    };
  }
  const a = t.querySelector("form[data-cybercall-message-form]");
  if (!a) return null;
  const s = a.elements.namedItem("body"), u = (o) => {
    var f;
    return ((f = a.elements.namedItem(o)) == null ? void 0 : f.value) ?? "";
  };
  return {
    key: Pn(t),
    body: (s == null ? void 0 : s.value) ?? "",
    contactId: u("contactId"),
    replyAs: u("replyAs"),
    sendAs: u("sendAs"),
    bodyWasFocused: document.activeElement === s,
    selectionStart: (s == null ? void 0 : s.selectionStart) ?? null,
    selectionEnd: (s == null ? void 0 : s.selectionEnd) ?? null
  };
}
function yo(e, t) {
  const n = e == null ? void 0 : e._cybercallMessageComposerState;
  if (delete e._cybercallMessageComposerState, !n || n.key !== Pn(t)) return;
  const a = t.querySelector("form[data-cybercall-group-form]");
  if (a) {
    const f = a.elements.namedItem("groupName");
    f && (f.value = n.groupName ?? "");
    const m = new Set(n.groupMembers ?? []);
    a.querySelectorAll('input[type="checkbox"]').forEach((g) => {
      g.checked = m.has(`${g.name}:${g.value}`);
    });
    return;
  }
  const s = t.querySelector("form[data-cybercall-message-form]");
  if (!s) return;
  const u = (f, m) => {
    const g = s.elements.namedItem(f);
    g && [...g instanceof HTMLSelectElement ? g.options : []].some((p) => p.value === m) && (g.value = m);
  };
  u("contactId", n.contactId), u("replyAs", n.replyAs), u("sendAs", n.sendAs);
  const o = s.elements.namedItem("body");
  o && (o.value = n.body ?? "", n.bodyWasFocused && requestAnimationFrame(() => {
    o.isConnected && (o.focus({ preventScroll: !0 }), n.selectionStart !== null && n.selectionEnd !== null && o.setSelectionRange(n.selectionStart, n.selectionEnd));
  }));
}
function bo(e, t = null) {
  const n = wt(e, t);
  if (!n) return;
  const a = n.closest(".cybercall-app, .cybercall-phone-app") ?? wt(e);
  a == null || a.classList.toggle("cybercall-fullscreen", e.callData.fullscreen), rr(a), a == null || a.classList.toggle("cybercall-ringing", e.callData.ringing && !e.callData.accepted), a == null || a.classList.toggle("cybercall-connected", e.callData.accepted), n.querySelectorAll("[data-cybercall-action]").forEach((s) => {
    s.addEventListener("click", async (u) => {
      const o = u.currentTarget.dataset.cybercallAction;
      if (o === "accept") {
        await Oo(e.callData.id);
        return;
      }
      if (o === "broadcast") {
        Xr({
          ...e.callData,
          fullscreen: !0,
          ringing: !0
        });
        return;
      }
      (o === "decline" || o === "end") && await Ss(e.callData.id);
    });
  });
}
function ho(e) {
  var n, a;
  const t = "form[data-cybercall-composer]";
  return (n = e == null ? void 0 : e.matches) != null && n.call(e, t) ? e : (a = e == null ? void 0 : e.querySelector) == null ? void 0 : a.call(e, t);
}
function xo(e, t = null) {
  var o;
  const n = wt(e, t), a = ho(n);
  if (!n || !a) return;
  rr(n.closest(".cybercall-composer-app"));
  function s(f) {
    e._cybercallConsoleTab = f, n.querySelectorAll("[data-cybercall-console-panel]").forEach((m) => {
      m.hidden = m.dataset.cybercallConsolePanel !== f;
    }), n.querySelectorAll("[data-cybercall-console-tab]").forEach((m) => {
      m.setAttribute("aria-selected", String(m.dataset.cybercallConsoleTab === f));
    });
  }
  n.querySelectorAll("[data-cybercall-console-tab]").forEach((f) => {
    f.addEventListener("click", () => s(f.dataset.cybercallConsoleTab));
  }), s(e._cybercallConsoleTab ?? "transmission"), fi(n, a), qn(a);
  const u = n.querySelector("[data-cybercall-ringtone]");
  u && u.addEventListener("change", async (f) => {
    await $s(f.currentTarget.value);
  }), a.addEventListener("input", () => qn(a)), (o = a.elements.actorId) == null || o.addEventListener("change", () => {
    var m;
    const f = (m = game.actors) == null ? void 0 : m.get(a.elements.actorId.value);
    f && (a.elements.callerName.value = f.name, a.elements.image.value = f.img ?? "");
  }), a.addEventListener("change", () => qn(a)), a.addEventListener("submit", (f) => {
    var m;
    if (f.preventDefault(), e._cybercallConsoleTab === "configuration") {
      (m = n.querySelector("[data-cybercall-save-configuration]")) == null || m.click();
      return;
    }
    qt(Ir(a));
  }), n.querySelectorAll("[data-cybercall-compose-action]").forEach((f) => {
    f.addEventListener("click", async (m) => {
      var x, P, U, B;
      const g = m.currentTarget.dataset.cybercallComposeAction, p = Ir(a);
      if (g === "preview") {
        await qt(p);
        return;
      }
      if (g === "broadcast") {
        await Xr(p);
        return;
      }
      if (g === "close-active") {
        Ss((x = z == null ? void 0 : z.callData) == null ? void 0 : x.id);
        return;
      }
      if (g === "browse-image") {
        const W = a.elements.image, S = nr();
        if (!W || !S) {
          (U = (P = ui.notifications) == null ? void 0 : P.warn) == null || U.call(P, "Foundry FilePicker is unavailable.");
          return;
        }
        const j = new S({
          type: "image",
          current: W.value,
          callback: (k) => {
            W.value = k, W.dispatchEvent(new Event("change", { bubbles: !0 }));
          }
        });
        typeof j.browse == "function" ? j.browse() : (B = j.render) == null || B.call(j, !0);
        return;
      }
      if (g === "reset") {
        a.reset(), qn(a);
        return;
      }
      g === "open-messages" && await gn(), g === "open-contacts" && (Ot = "group", await gr());
    });
  });
}
function vo(e) {
  var t;
  return (t = e == null ? void 0 : e.querySelector) == null ? void 0 : t.call(e, "form[data-cybercall-contacts-form]");
}
function Co(e, t = null) {
  var x, P, U, B, W;
  const n = wt(e, t), a = vo(n);
  if (!n) return;
  const s = n.querySelector("[data-cybercall-ringtone]");
  if (s && s.addEventListener("change", async (S) => {
    await $s(S.currentTarget.value);
  }), (x = n.querySelector("[data-cybercall-message-sound]")) == null || x.addEventListener("change", async (S) => {
    await mi(S.currentTarget.value);
  }), !a) return;
  Aa(n), (P = a.querySelector("[data-cybercall-contact-browse]")) == null || P.addEventListener("click", () => {
    var X, oe;
    if (!((X = game.user) != null && X.isGM)) return;
    const S = a.elements.image, j = nr();
    if (!S || !j) return;
    const k = new j({
      type: "image",
      current: S.value,
      callback: (pe) => {
        S.value = pe, S.dispatchEvent(new Event("change", { bubbles: !0 }));
      }
    });
    typeof k.browse == "function" ? k.browse() : (oe = k.render) == null || oe.call(k, !0);
  });
  const u = (S) => {
    n.querySelectorAll("[data-cybercall-contact-row]").forEach((j) => {
      j.classList.toggle("selected", j.dataset.cybercallContactRow === S);
    });
  };
  u(e.selectedContactId);
  const o = n.querySelector("[data-cybercall-contact-search]");
  if (o) {
    o.value = e.contactSearch ?? "";
    const S = () => {
      e.contactSearch = o.value;
      const j = o.value.trim().toLocaleLowerCase();
      n.querySelectorAll("[data-cybercall-contact-panel]").forEach((k) => {
        const X = [...k.querySelectorAll("[data-cybercall-contact-row]")];
        for (const pe of X) {
          const ne = pe.querySelector(".cybercall-contact-id").textContent;
          pe.hidden = !ne.toLocaleLowerCase().includes(j);
        }
        const oe = k.querySelector("[data-cybercall-empty-search]");
        oe && (oe.hidden = !X.length || X.some((pe) => !pe.hidden));
      });
    };
    o.addEventListener("input", S), S();
  }
  a.addEventListener("submit", async (S) => {
    var X, oe, pe;
    S.preventDefault();
    const j = new FormData(a), k = String(j.get("scope") ?? Ot);
    g.disabled = !0;
    try {
      await uo(j.get("name"), j.get("number"), k, j.get("image"), {
        id: j.get("contactId"),
        actorId: j.get("actorId"),
        managedByGM: j.get("managedByGM") === "on",
        isNpc: j.get("managedByGM") === "on" || !!j.get("actorId")
      }) && (p(), (X = a.elements.name) == null || X.focus());
    } catch (ne) {
      console.warn(`${C} | Could not save contact.`, ne), (pe = (oe = ui.notifications) == null ? void 0 : oe.error) == null || pe.call(oe, "CyberCall could not save this contact.");
    } finally {
      g.disabled = !1;
    }
  });
  const f = n.querySelector("[data-cybercall-contact-player]");
  f == null || f.addEventListener("change", () => {
    os = f.value, et();
  });
  const m = a.closest("details"), g = a.querySelector('button[type="submit"]');
  function p() {
    a.reset(), a.elements.scope.value = Ot, g.textContent = "Add Contact", m && (m.querySelector("summary").textContent = "Add contact");
  }
  (U = a.querySelector("[data-cybercall-cancel-contact]")) == null || U.addEventListener("click", () => {
    p(), m && (m.open = !1);
  }), (B = a.elements.actorId) == null || B.addEventListener("change", () => {
    var j;
    const S = (j = game.actors) == null ? void 0 : j.get(a.elements.actorId.value);
    S && (a.elements.name.value || (a.elements.name.value = S.name), a.elements.image && !a.elements.image.value && (a.elements.image.value = S.img ?? ""), a.elements.managedByGM && (a.elements.managedByGM.checked = !0));
  }), n.querySelectorAll("[data-cybercall-contact-tab]").forEach((S) => {
    S.addEventListener("click", (j) => {
      var oe;
      const k = j.currentTarget.dataset.cybercallContactTab;
      if (k === "player" && !((oe = game.user) != null && oe.isGM) || k === Ot) return;
      Ot = k, p(), m && (m.open = !1);
      const X = k !== "player" || !!Ln();
      m && (m.hidden = !X), n.querySelectorAll("[data-cybercall-contact-tab]").forEach((pe) => {
        pe.classList.toggle("active", pe.dataset.cybercallContactTab === Ot);
      }), n.querySelectorAll("[data-cybercall-contact-panel]").forEach((pe) => {
        pe.hidden = pe.dataset.cybercallContactPanel !== Ot;
      });
    });
  }), n.querySelectorAll("[data-cybercall-contact-action]").forEach((S) => {
    S.addEventListener("click", async (j) => {
      var $e, Se, De;
      const k = j.currentTarget.dataset.cybercallContactAction, X = j.currentTarget.dataset.contactId, oe = j.currentTarget.dataset.contactScope ?? "personal", ne = co(oe).find((ce) => ce.id === X);
      if (k === "edit" && ne && (($e = game.user) != null && $e.isGM)) {
        if (!m || !a.elements.contactId) return;
        a.elements.contactId.value = ne.id, a.elements.name.value = ne.name, a.elements.number.value = ne.number, a.elements.actorId.value = ne.actorId, a.elements.image.value = ne.image, a.elements.managedByGM.checked = ne.managedByGM, m.querySelector("summary").textContent = "Edit contact", g.textContent = "Save Contact", m.open = !0, a.elements.name.focus();
        return;
      }
      if (k === "remove" && ne && !("assignedToPlayer" in ne)) {
        try {
          await go(X, oe);
        } catch (ce) {
          console.warn(`${C} | Could not remove contact.`, ce), (De = (Se = ui.notifications) == null ? void 0 : Se.error) == null || De.call(Se, "CyberCall could not remove this contact.");
        }
        return;
      }
      if (ne && (k === "call" || k === "message") && (e.selectedContactId = X, u(X)), k === "call" && ne) {
        await Fo(ne);
        return;
      }
      k === "message" && ne && await gn(ne);
    });
  }), (W = n.querySelector("[data-cybercall-open-messages]")) == null || W.addEventListener("click", async () => {
    await gn();
  });
}
function ys(e) {
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "" : t.toLocaleString();
}
function wo(e) {
  var p, x, P, U, B, W, S;
  const t = Un()[e.id] ?? null, n = ((p = game.user) == null ? void 0 : p.isGM) === !0, a = !!(!e.isGroup && e.contact && !e.contact.userId && (e.contact.isNpc || e.contact.managedByGM || e.isNpcRouted)), s = t != null && t.actorId ? (P = (x = game.actors) == null ? void 0 : x.get) == null ? void 0 : P.call(x, t.actorId) : null, u = String((s == null ? void 0 : s.name) ?? (t == null ? void 0 : t.actorName) ?? "").trim(), o = String((t == null ? void 0 : t.image) ?? ((B = (U = s == null ? void 0 : s.prototypeToken) == null ? void 0 : U.texture) == null ? void 0 : B.src) ?? (s == null ? void 0 : s.img) ?? "").trim(), f = (t == null ? void 0 : t.revealPortrait) === !0, m = e.isNpcRouted === !0, g = t || m ? {
    ...e.contact,
    actorId: t && n ? String(t.actorId ?? e.contact.actorId ?? "") : e.contact.actorId,
    image: t && f ? o : ""
  } : e.contact;
  return {
    ...e,
    contact: g,
    image: !n && m ? t && f ? o : "" : e.image,
    canLinkNpc: n && a,
    showNpcLinkPanel: n && (a || !!t),
    hasNpcBinding: !!t,
    npcBindingName: u || ((W = e.contact) == null ? void 0 : W.name) || "Linked NPC",
    npcBindingImage: o,
    npcBindingInitials: xt(u || ((S = e.contact) == null ? void 0 : S.name) || "NPC"),
    npcPortraitRevealed: f,
    npcBindingStatusLabel: t ? `Linked to ${u || "Actor"}` : "Unlinked NPC contact"
  };
}
function dr(e = null) {
  var W, S, j;
  const t = zr();
  let n = t;
  const a = e ?? n[0] ?? null;
  a && !n.some((k) => k.id === a.id || k.number === a.number) && (n = [...n, Ve(a)].sort((k, X) => k.name.localeCompare(X.name)));
  const s = Yn || Ht ? "" : Ct, u = _a(ur(), n, s, Yr()).map((k) => ({
    ...wo(k),
    groupRoster: k.groupMemberNames.join(", "),
    messages: k.messages.map((X) => ({
      ...X,
      createdAtLabel: ys(X.createdAt)
    }))
  })), o = Yn || Ht ? null : u.find((k) => k.id === Ct) ?? null;
  o != null && o.contact && !n.some((k) => k.id === o.contact.id || k.number === o.contact.number) && (n = [...n, o.contact].sort((k, X) => k.name.localeCompare(X.name)));
  const f = ((W = o == null ? void 0 : o.contact) == null ? void 0 : W.id) ?? (a == null ? void 0 : a.id) ?? "", m = gs(), g = bs(o, { excludeGMs: !1 }), p = Ao(o), x = xs(), P = ((S = game.user) == null ? void 0 : S.isGM) === !0 && !o && x.length > 1, U = so(), B = Ht ? io(t, u) : [];
  return {
    threads: u,
    hasThreads: u.length > 0,
    historyStatus: es(),
    pendingCount: Object.keys(game.user.getFlag(C, Ut) ?? {}).length,
    unreadCount: m,
    hasUnreadMessages: m > 0,
    activeThread: o,
    activeThreadId: (o == null ? void 0 : o.id) ?? s,
    allContacts: n.map((k) => ({
      ...k,
      selected: k.id === f
    })),
    hasContacts: n.length > 0,
    selectedContactId: f,
    isThreadReply: !!o,
    showConversation: !!(o || Yn || Ht || e),
    isComposingNewMessage: !o && !Ht,
    isComposingNewGroup: Ht,
    groupMemberChoices: U,
    groupNpcMemberChoices: B,
    hasGroupMemberChoices: U.length > 0 || B.length > 0,
    canDeleteThread: !!o,
    threadReplyLabel: o ? `${o.title}${o.subtitle ? ` (${o.subtitle})` : ""}` : "",
    canReplyAs: p.length > 1,
    replyAsChoices: p,
    canSendAs: P,
    sendAsChoices: x,
    activeThreadRecipientUserIds: g,
    showMessageTimestamps: game.settings.get(C, "showMessageTimestamps") === !0,
    gmViewPlayerMessagesEnabled: game.settings.get(C, "gmViewPlayerMessages") === !0,
    isFoundryV13Plus: Number(((j = game.release) == null ? void 0 : j.generation) ?? 0) >= 13
  };
}
function So(e, t = dr()) {
  const n = String(new FormData(e).get("contactId") ?? "");
  return t.allContacts.find((a) => a.id === n) ?? null;
}
function bs(e, t = {}) {
  var o, f, m;
  if (!((o = e == null ? void 0 : e.messages) != null && o.length)) return [];
  const n = String(((f = game.user) == null ? void 0 : f.id) ?? ""), a = new Set((((m = game.users) == null ? void 0 : m.contents) ?? []).filter((g) => g.isGM).map((g) => String(g.id))), s = /* @__PURE__ */ new Set(), u = e.isGroup ? e.messages.slice(-1) : e.messages;
  for (const g of u) {
    g.senderUserId && g.senderUserId !== n && !(t.excludeGMs && a.has(g.senderUserId)) && s.add(g.senderUserId);
    for (const p of g.recipientUserIds ?? [])
      p && p !== n && !(t.excludeGMs && a.has(p)) && s.add(p);
  }
  return [...s];
}
function hs() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => t.isGM).map((t) => String(t.id)).filter(Boolean);
}
function Ao(e) {
  var a, s, u, o;
  const t = !!((a = game.user) != null && a.isGM && (e != null && e.contact) && !e.contact.userId && (e.contact.isNpc || e.contact.managedByGM)), n = [{
    id: "self",
    label: ut(game.user, "Me"),
    selected: !t
  }];
  if (!((s = game.user) != null && s.isGM) || !(e != null && e.contact) || e.contact.userId) return n;
  if (e.isGroup) {
    for (const f of e.groupNpcMembers)
      (o = (u = game.actors) == null ? void 0 : u.get) != null && o.call(u, f.actorId) && n.push({ id: `npc:${f.actorId}`, label: f.name, selected: !1 });
    return n;
  }
  return n.push({
    id: "contact",
    label: e.contact.name,
    selected: t
  }), n;
}
function xs() {
  var n, a;
  const e = [{
    id: "self",
    label: ut(game.user, "Me"),
    selected: !0,
    contact: null
  }];
  if (!((n = game.user) != null && n.isGM)) return e;
  const t = /* @__PURE__ */ new Set();
  for (const s of [...Ft(), ...fr()].map(Ve)) {
    if (!s.name || s.userId || !s.managedByGM && !s.actorId && !s.isNpc) continue;
    const u = s.actorId || s.number || s.id;
    t.has(u) || (t.add(u), e.push({
      id: u,
      label: s.name,
      selected: !1,
      contact: s
    }));
  }
  for (const s of ((a = game.actors) == null ? void 0 : a.contents) ?? []) {
    const u = `actor-${s.id}`;
    t.has(s.id) || t.has(u) || (t.add(u), e.push({
      id: u,
      label: s.name,
      selected: !1,
      contact: Ve({
        id: u,
        name: s.name,
        number: `NPC:${s.id}`,
        image: s.img ?? "",
        actorId: s.id,
        managedByGM: !0,
        isNpc: !0
      })
    }));
  }
  return e;
}
function ga(e) {
  return e ? {
    senderName: e.name,
    senderNumber: e.number,
    senderActorId: e.actorId,
    senderImage: e.image,
    contactName: e.name,
    contactImage: e.image,
    contactManagedByGM: !0,
    contactIsNpc: !0
  } : {};
}
function Io(e, t) {
  var u, o, f, m, g;
  const n = new FormData(e);
  if (t) {
    const p = String(n.get("replyAs") ?? "self");
    if (t.isGroup) {
      const x = t.groupNpcMembers.find((P) => `npc:${P.actorId}` === p);
      return (u = game.user) != null && u.isGM && x && ((f = (o = game.actors) == null ? void 0 : o.get) != null && f.call(o, x.actorId)) ? { senderName: x.name, senderNumber: x.number, senderActorId: x.actorId, senderImage: "" } : {};
    }
    return p === "contact" && ((m = game.user) != null && m.isGM) && t.contact ? ga(t.contact) : {};
  }
  const a = String(n.get("sendAs") ?? "self");
  if (a === "self" || !((g = game.user) != null && g.isGM)) return {};
  const s = xs().find((p) => p.id === a);
  return ga(s == null ? void 0 : s.contact);
}
function No(e) {
  var n, a, s, u, o;
  const t = globalThis.TextEditor ?? ((s = (a = (n = globalThis.foundry) == null ? void 0 : n.applications) == null ? void 0 : a.ux) == null ? void 0 : s.TextEditor);
  try {
    const f = (u = t == null ? void 0 : t.getDragEventData) == null ? void 0 : u.call(t, e);
    if (f && Object.keys(f).length) return f;
  } catch {
  }
  try {
    return JSON.parse(((o = e.dataTransfer) == null ? void 0 : o.getData("text/plain")) || "{}");
  } catch {
    return {};
  }
}
function ma(e) {
  var n, a, s, u, o, f;
  const t = String(
    ((n = e == null ? void 0 : e.getTextureSrc) == null ? void 0 : n.call(e)) || ((a = e == null ? void 0 : e.texture) == null ? void 0 : a.src) || ((u = (s = e == null ? void 0 : e.document) == null ? void 0 : s.texture) == null ? void 0 : u.src) || ((f = (o = e == null ? void 0 : e.prototypeToken) == null ? void 0 : o.texture) == null ? void 0 : f.src) || (e == null ? void 0 : e.img) || ""
  ).trim();
  return t.includes("*") ? String((e == null ? void 0 : e.img) ?? "").trim() : t;
}
async function Mo(e) {
  var o, f, m, g, p, x, P, U;
  const t = No(e), n = globalThis.fromUuid;
  let a = t.uuid && n ? await n(t.uuid) : null;
  !a && t.sceneId && t.tokenId && (a = ((p = (g = (m = (f = (o = game.scenes) == null ? void 0 : o.get) == null ? void 0 : f.call(o, t.sceneId)) == null ? void 0 : m.tokens) == null ? void 0 : g.get) == null ? void 0 : p.call(g, t.tokenId)) ?? null);
  const s = String(
    ((x = a == null ? void 0 : a.actor) == null ? void 0 : x.id) || (a == null ? void 0 : a.actorId) || ((a == null ? void 0 : a.documentName) === "Actor" ? a.id : "") || t.actorId || (t.type === "Actor" ? t.id : "") || ""
  ).trim(), u = (a == null ? void 0 : a.documentName) === "Actor" ? a : (a == null ? void 0 : a.actor) ?? (s ? (U = (P = game.actors) == null ? void 0 : P.get) == null ? void 0 : U.call(P, s) : null);
  return u ? {
    actorId: String(u.id ?? s),
    actorUuid: String(u.uuid ?? `Actor.${u.id ?? s}`),
    actorName: String(u.name ?? "Linked NPC"),
    image: ma(a) || ma(u),
    revealPortrait: !1,
    linkedAt: (/* @__PURE__ */ new Date()).toISOString()
  } : null;
}
async function Eo(e, t) {
  var a, s, u, o, f;
  if (!((a = game.user) != null && a.isGM) || !t) return;
  e.preventDefault(), e.stopPropagation();
  const n = await Mo(e);
  if (!n) {
    (u = (s = ui.notifications) == null ? void 0 : s.warn) == null || u.call(s, "Drop an Actor or an Actor-backed Token to link this NPC contact.");
    return;
  }
  await Wn(t, n), (f = (o = ui.notifications) == null ? void 0 : o.info) == null || f.call(o, `Linked this NPC conversation to ${n.actorName}.`), await Qe();
}
async function $o(e, t) {
  var k, X, oe, pe, ne;
  const n = new FormData(e), a = String(n.get("groupName") ?? "").trim(), s = dr(), u = new Set(n.getAll("memberUserIds")), o = new Set(n.getAll("memberActorIds")), f = s.groupMemberChoices.filter(($e) => u.has($e.id)).map(($e) => $e.id), m = s.groupNpcMemberChoices.filter(($e) => o.has($e.actorId));
  if (!a) {
    (X = (k = ui.notifications) == null ? void 0 : k.warn) == null || X.call(k, "Enter a name for the group chat.");
    return;
  }
  if (!f.length && !m.length) {
    (pe = (oe = ui.notifications) == null ? void 0 : oe.warn) == null || pe.call(oe, "Select at least one player or linked NPC for the group chat.");
    return;
  }
  const g = String(((ne = game.user) == null ? void 0 : ne.id) ?? ""), p = [...new Set([g, ...f].filter(Boolean))], x = [
    ...p.map(($e) => {
      var Se, De;
      return ut((De = (Se = game.users) == null ? void 0 : Se.get) == null ? void 0 : De.call(Se, $e));
    }),
    ...m.map(($e) => $e.name)
  ].filter(Boolean), P = [.../* @__PURE__ */ new Set([...f, ...m.length ? hs() : []])].filter(($e) => $e !== g), U = mn(), B = hi(U), W = ut(game.user, "A player"), S = {
    id: `group-${U}`,
    name: a,
    number: `${p.length + m.length} members`,
    userIds: P,
    isGroup: !0
  };
  await jr(S, `${W} created the group.`, {
    threadId: B,
    recipientUserIds: P,
    recipientNumbers: [],
    messageType: "event",
    eventType: "group-created",
    conversationType: "group",
    groupId: U,
    groupName: a,
    groupMemberUserIds: p,
    groupMemberNames: x,
    groupNpcMembers: m
  }) && ($t(B), t && (t.contact = S), (Z == null ? void 0 : Z.mode) === "messages" && (Z.contact = S), await $n(), await Qe());
}
function _o(e, t = null) {
  const n = wt(e, t);
  if (!n) return;
  po(e, n), yo(e, n), n.querySelectorAll("[data-cybercall-npc-link-drop]").forEach((o) => {
    o.addEventListener("dragover", (f) => {
      var m;
      (m = game.user) != null && m.isGM && (f.preventDefault(), f.dataTransfer.dropEffect = "link", o.classList.add("drag-over"));
    }), o.addEventListener("dragleave", () => o.classList.remove("drag-over")), o.addEventListener("drop", async (f) => {
      o.classList.remove("drag-over");
      const m = o.dataset.cybercallNpcThreadId || o.dataset.cybercallThreadId || Ct;
      await Eo(f, m);
    });
  }), n.querySelectorAll("[data-cybercall-npc-action]").forEach((o) => {
    o.addEventListener("click", async (f) => {
      var x, P, U, B, W;
      f.preventDefault(), f.stopPropagation();
      const m = f.currentTarget.dataset.cybercallNpcAction, g = f.currentTarget.dataset.cybercallNpcThreadId || Ct, p = Un()[g];
      if (m === "toggle-reveal" && p) {
        await Wn(g, { revealPortrait: p.revealPortrait !== !0 }), await Qe();
        return;
      }
      if (m === "unlink" && p) {
        await Wn(g, null), (P = (x = ui.notifications) == null ? void 0 : x.info) == null || P.call(x, "NPC identity link removed."), await Qe();
        return;
      }
      m === "change" && ((U = f.currentTarget.closest("[data-cybercall-npc-link-drop]")) == null || U.classList.add("awaiting-drop"), (W = (B = ui.notifications) == null ? void 0 : B.info) == null || W.call(B, "Drag a different Actor or Token onto the NPC identity panel."));
    });
  }), n.querySelectorAll("[data-cybercall-thread-id]").forEach((o) => {
    o.addEventListener("click", async (f) => {
      $t(f.currentTarget.dataset.cybercallThreadId), await $n(), await Qe();
    });
  }), n.querySelectorAll("[data-cybercall-message-action]").forEach((o) => {
    o.addEventListener("click", async (f) => {
      var g;
      const m = f.currentTarget.dataset.cybercallMessageAction;
      if (m === "back") {
        $t(), e.contact = null, await Qe();
        return;
      }
      if (m === "refresh") {
        hn(), await Qe();
        return;
      }
      if (m === "open-calls") {
        await Is();
        return;
      }
      if (m === "new") {
        $t("", "message"), e.contact = null, await Qe({ composerState: null });
        return;
      }
      if (m === "new-group") {
        $t("", "group"), vt && (vt.contact = null), (Z == null ? void 0 : Z.mode) === "messages" && (Z.contact = null), await Qe();
        return;
      }
      if (m === "delete-thread") {
        f.preventDefault(), f.stopPropagation();
        const p = n.querySelector("[data-cybercall-active-thread]"), x = Ct || ((g = p == null ? void 0 : p.dataset) == null ? void 0 : g.cybercallActiveThread) || "";
        if (!x) return;
        if (e._cybercallPendingDeleteThreadId !== x) {
          e._cybercallPendingDeleteThreadId = x, f.currentTarget.classList.add("confirming"), f.currentTarget.textContent = "Confirm Delete", f.currentTarget.setAttribute("aria-label", "Confirm delete thread"), f.currentTarget.title = "Click again to delete this thread";
          return;
        }
        e._cybercallPendingDeleteThreadId = "", await fo(x);
      }
    });
  });
  const a = n.querySelector("form[data-cybercall-group-form]");
  a == null || a.addEventListener("submit", async (o) => {
    o.preventDefault(), await $o(a, e);
  });
  const s = n.querySelector("form[data-cybercall-message-form]"), u = Hn;
  s == null || s.addEventListener("submit", async (o) => {
    var X, oe, pe, ne, $e, Se, De, ce, Ie, Ue, Ke;
    if (o.preventDefault(), u !== Hn) return;
    const f = dr(), m = !s.elements.namedItem("contactId"), g = m ? f.activeThread : null;
    if (m && (!g || Pn(n) !== `thread:${g.id}`)) return;
    const p = (g == null ? void 0 : g.contact) ?? So(s, f), x = ((X = s.elements.body) == null ? void 0 : X.value) ?? "", P = g != null && g.isGroup ? (oe = s.elements.replyAs) == null ? void 0 : oe.value : "", U = P ? { key: Pn(n), replyAs: P } : null, B = Io(s, g), W = (g == null ? void 0 : g.isGroup) || !!(g != null && g.contact && !g.contact.userId && (g.contact.managedByGM || g.contact.isNpc)), S = g ? bs(g, { excludeGMs: ((pe = game.user) == null ? void 0 : pe.isGM) === !0 && !W }) : null;
    if (!p) {
      ($e = (ne = ui.notifications) == null ? void 0 : ne.warn) == null || $e.call(ne, "Select a contact before sending a message.");
      return;
    }
    const j = (g == null ? void 0 : g.id) ?? Bn(p, (Se = game.user) == null ? void 0 : Se.id, B);
    if (await jr(p, x, {
      ...B,
      threadId: j,
      recipientUserIds: g != null && g.isGroup || S != null && S.length ? S : void 0,
      recipientNumbers: B.senderNumber ? [] : void 0,
      conversationType: g != null && g.isGroup ? "group" : "direct",
      groupId: (g == null ? void 0 : g.groupId) ?? "",
      groupName: (g == null ? void 0 : g.groupName) ?? "",
      groupMemberUserIds: (g == null ? void 0 : g.groupMemberUserIds) ?? [],
      groupMemberNames: (g == null ? void 0 : g.groupMemberNames) ?? [],
      groupNpcMembers: (g == null ? void 0 : g.groupNpcMembers) ?? []
    })) {
      if ((De = game.user) != null && De.isGM && !g && B.senderActorId && !Un()[j]) {
        const Ae = (Ie = (ce = game.actors) == null ? void 0 : ce.get) == null ? void 0 : Ie.call(ce, B.senderActorId);
        Ae && await Wn(j, {
          actorId: Ae.id,
          actorUuid: Ae.uuid ?? `Actor.${Ae.id}`,
          actorName: Ae.name,
          image: B.senderImage || ((Ke = (Ue = Ae.prototypeToken) == null ? void 0 : Ue.texture) == null ? void 0 : Ke.src) || Ae.img || "",
          revealPortrait: !1,
          linkedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
      u === Hn && ($t(j), e && (e.contact = p), (Z == null ? void 0 : Z.mode) === "messages" && (Z.contact = p), s.elements.body.value = "", await $n(), await Qe({ scrollToBottom: !0, composerState: U }));
    }
  }), $n();
}
function To() {
  const e = /* @__PURE__ */ new Set(["outgoing", "connected", "ended", "missed"]), t = game.settings.get(C, "showMessageTimestamps") === !0;
  return ur().filter((n) => n.messageType === "event" && e.has(n.eventType)).sort((n, a) => a.createdAt.localeCompare(n.createdAt)).map((n) => ({
    body: n.body,
    eventType: n.eventType,
    createdAtLabel: t ? ys(n.createdAt) : ""
  }));
}
function Uo(e, t = null) {
  const n = wt(e, t);
  rr(n == null ? void 0 : n.closest(".cybercall-phone-app")), n == null || n.querySelectorAll("[data-cybercall-screen]").forEach((a) => {
    a.addEventListener("click", () => {
      const s = a.dataset.cybercallScreen;
      s !== e.mode && (s === "messages" ? gn() : Qr(s));
    });
  });
}
const { CyberCallApplication: Po, CyberCallComposer: Go, CyberCallPhone: vs } = Zs({
  moduleId: C,
  templatePath: Qs,
  composerTemplatePath: Xs,
  contactsTemplatePath: ei,
  messagesTemplatePath: ti,
  phoneTemplatePath: ni,
  escapeHTML: Ea,
  getDefaultComposerData: ro,
  getActorChoices: ao,
  getPlayerChoices: cs,
  getContacts: fr,
  getGroupContacts: Ft,
  getMessageContext: dr,
  getCallHistory: To,
  messageHistoryStatus: es,
  bindPhoneNavigation: Uo,
  getRingtoneChoices: _s,
  getMessageSoundOptions: gi,
  getSoundPath: ea,
  getActiveContactsTab: () => Ot,
  getContactsPlayerChoices: ls,
  getSelectedContactsPlayerId: Ln,
  getPlayerContacts: ts,
  canEditContactImages: Nn,
  bindCallControls: bo,
  bindComposerControls: xo,
  bindContactsControls: Co,
  bindMessagesControls: _o,
  stopRinging: Gn,
  clearActiveCall: (e) => {
    z === e && (z = null);
  },
  clearActiveComposer: (e) => {
    ct === e && (ct = null);
  },
  clearActiveContacts: (e) => {
    cn === e && (cn = null);
  },
  clearActiveMessages: (e) => {
    vt === e && (vt = null);
  },
  clearActivePhone: (e) => {
    z === e && (z = null, Gn()), Z === e && (Z = null, cn = null, vt = null);
  }
});
async function qt(e = {}) {
  var a, s, u, o;
  if (!bn())
    return (s = (a = ui.notifications) == null ? void 0 : a.warn) == null || s.call(a, "You do not have permission to open CyberCall transmissions."), null;
  await Wr();
  const t = _t(e);
  !t.fullscreen && !game.user.isGM ? (Z ?? (Z = new vs()), Ns(Z), Z.callData = t, z = Z) : z = new Po(t, t.fullscreen ? { classes: ["cybercall-app", "cybercall-fullscreen"] } : {});
  const n = z;
  return await n.render(!0), z === n && ((u = n.callData) == null ? void 0 : u.id) === t.id && (Ms(n), (o = n.bringToFront) == null || o.call(n), Vo(n.callData)), n;
}
async function Wr() {
  if (!z) return;
  const e = z;
  if (z = null, e === Z) {
    Gn(), e.callData = null, cn = e.mode === "calls" ? e : null, vt = e.mode === "messages" ? e : null, await e.render(!0);
    return;
  }
  await e.close();
}
function Ro(e) {
  var t;
  return !!((t = z == null ? void 0 : z.callData) != null && t.id) && z.callData.id === e;
}
async function Bo() {
  z && (await z.render(!0), Ms(z));
}
async function Cs(e) {
  Ro(e) && (z.callData.accepted = !0, z.callData.ringing = !1, Gn(), await Bo());
}
async function Oo(e) {
  if (!e) return;
  const t = z == null ? void 0 : z.callData;
  game.socket.emit(mt, {
    action: "acceptCall",
    callId: e
  });
  const n = Cs(e);
  As(t, "connected"), await n;
}
async function ws(e) {
  var t;
  e && ((t = z == null ? void 0 : z.callData) != null && t.id) && z.callData.id !== e || await Wr();
}
async function Ss(e) {
  const t = z == null ? void 0 : z.callData, n = t != null && t.accepted ? "ended" : "missed";
  game.socket.emit(mt, {
    action: "endCall",
    callId: e
  });
  const a = ws(e);
  As(t, n), await a;
}
function Lo(e, t = "Player") {
  var a, s, u, o, f;
  const n = ((s = (a = game.users) == null ? void 0 : a.get) == null ? void 0 : s.call(a, e)) ?? ((f = (o = (u = game.users) == null ? void 0 : u.contents) == null ? void 0 : o.find) == null ? void 0 : f.call(o, (m) => m.id === e));
  return ha(n ?? { id: e }, t);
}
function Do(e) {
  var t;
  return e ? e.contactNumber ? zr().find((a) => a.number === e.contactNumber) ?? {
    id: `contact-${e.contactNumber}`,
    name: e.contactName || e.callerName,
    number: e.contactNumber,
    image: e.contactImage || e.image,
    actorId: e.contactActorId ?? "",
    managedByGM: !0,
    isNpc: !0
  } : (t = game.user) != null && t.isGM && e.callerUserId ? Lo(e.callerUserId, e.callerName) : null : null;
}
function ko(e, t) {
  var a;
  const n = /* @__PURE__ */ new Set();
  for (const s of (t == null ? void 0 : t.userIds) ?? []) n.add(String(s));
  if (t != null && t.userId && n.add(String(t.userId)), e != null && e.callerUserId && n.add(String(e.callerUserId)), !(t != null && t.userId) && (t != null && t.managedByGM || t != null && t.isNpc || e != null && e.contactNumber))
    for (const s of hs()) n.add(s);
  return n.delete(String(((a = game.user) == null ? void 0 : a.id) ?? "")), [...n].filter(Boolean);
}
async function Ur(e, t) {
  var u;
  const n = Do(e);
  if (!n) return null;
  const a = (e == null ? void 0 : e.callerUserId) || ((u = game.user) == null ? void 0 : u.id), s = {
    outgoing: `Outgoing call to ${n.name}.`,
    connected: `Call connected with ${n.name}.`,
    ended: `Call ended with ${n.name}.`,
    missed: `Call missed or declined with ${n.name}.`
  };
  return no(n, s[t] ?? "Call event.", {
    threadId: Bn(n, a),
    eventType: t,
    senderName: "CyberCall",
    senderNumber: n.number,
    senderActorId: n.actorId,
    recipientUserIds: ko(e, n),
    recipientNumbers: n.userId ? [] : [n.number]
  });
}
function As(e, t) {
  Ur(e, t).catch((n) => {
    console.warn(`${C} | Could not save call history for ${t}.`, n);
  });
}
async function Fo(e) {
  var f, m;
  if (game.user.isGM) {
    const g = {
      callerName: e.name,
      subtitle: `Comms ${e.number}`,
      image: e.image,
      message: `Opening channel ${e.number}...`,
      signal: game.settings.get(C, "defaultSignal"),
      variant: "standard",
      contactNumber: e.number,
      ringing: !1
    };
    return await Ur(g, "outgoing"), qt(g);
  }
  if (!Hr())
    return (m = (f = ui.notifications) == null ? void 0 : f.warn) == null || m.call(f, "No GM is connected to receive the CyberCall."), null;
  const t = mn(), n = Rn(game.user), a = ut(game.user, "Unknown Caller"), s = {
    id: t,
    signal: game.settings.get(C, "defaultSignal"),
    variant: "standard",
    fullscreen: !1,
    accepted: !1,
    allowBroadcast: !1,
    callerUserId: game.user.id,
    contactNumber: e.number,
    contactName: e.name,
    contactImage: e.image,
    contactActorId: e.actorId,
    contactManagedByGM: e.managedByGM === !0,
    contactIsNpc: e.isNpc === !0
  }, u = _t({
    ...s,
    callerName: e.name,
    subtitle: `Comms ${e.number}`,
    image: e.image,
    message: `Awaiting connection to ${e.name} on ${e.number}...`,
    canAccept: !1,
    canDecline: !1,
    outgoing: !0,
    ringing: !0
  }), o = _t({
    ...s,
    callerName: a,
    subtitle: `Call request from ${a}`,
    image: n,
    message: `${a} is calling ${e.name} on ${e.number}.`,
    canAccept: !0,
    ringing: !0
  });
  return game.socket.emit(mt, {
    action: "playerCallRequest",
    callData: o
  }), await Ur(u, "outgoing"), qt(u);
}
async function Jr() {
  var e, t, n;
  return game.user.isGM ? (ct || (ct = new Go()), ct.rendered || await ct.render(!0), (n = ct.bringToFront) == null || n.call(ct), ct) : ((t = (e = ui.notifications) == null ? void 0 : e.warn) == null || t.call(e, "Only the GM can open the CyberCall composer."), null);
}
async function gr() {
  var e, t, n, a;
  return bn() ? z && !((n = game.user) != null && n.isGM) ? ((a = z.bringToFront) == null || a.call(z), z) : Qr("calls") : ((t = (e = ui.notifications) == null ? void 0 : e.warn) == null || t.call(e, "You do not have permission to use CyberCall contacts."), null);
}
async function et() {
  !Z || Z.callData || Z.mode === "messages" || await Z.render(!0);
}
async function gn(e = null) {
  var n, a;
  if (!bn())
    return (a = (n = ui.notifications) == null ? void 0 : n.warn) == null || a.call(n, "You do not have permission to use CyberCall messages."), null;
  e && $t(Bn(e)), hn();
  const t = await Qr("messages", e);
  return t != null && t.callData || await $n(), t;
}
async function Zr(e) {
  return e && $t(String(e)), gn();
}
async function Is() {
  var e;
  return (e = game.user) != null && e.isGM ? Jr() : gr();
}
async function Qe(e = {}) {
  !Z || Z.callData || Z.mode !== "messages" || (Z._cybercallMessageComposerState = e.composerState === void 0 ? ps(Z) : e.composerState, Z._cybercallMessageScrollState = {
    ...ms(Z),
    scrollToBottom: e.scrollToBottom === !0
  }, await Z.render(!0));
}
function Ns(e) {
  if (e.mode !== "messages" || e.callData) return;
  const t = ps(e);
  t && (e._cybercallMessageComposerState = t);
  const n = ms(e);
  n && (e._cybercallMessageScrollState = n);
}
async function Qr(e = "calls", t = null) {
  var a;
  e === "history" && hn(), Z ? (Ns(Z), (e !== Z.mode || t) && (Z.contact = t ?? Z.contact), Z.mode = e) : Z = new vs(e, t), cn = e === "calls" ? Z : null, vt = e === "messages" ? Z : null;
  const n = Z;
  return n.callData || await n.render(!0), (a = n.bringToFront) == null || a.call(n), n;
}
async function Xr(e = {}) {
  var n, a;
  if (!game.user.isGM)
    return (a = (n = ui.notifications) == null ? void 0 : n.warn) == null || a.call(n, "Only the GM can broadcast CyberCalls to all players."), null;
  const t = _t({
    ...e,
    fullscreen: e.fullscreen ?? !0,
    ringing: e.ringing ?? !0
  });
  return game.socket.emit(mt, {
    action: "openCall",
    callData: t,
    targetUserIds: t.targetUserIds
  }), qt({ ...t, outgoing: !0 });
}
async function qo(e) {
  var t, n, a, s, u;
  if (!(!e || Zi(e))) {
    if (e.action === "archiveChanged") {
      (Ee() || !((t = e.targetUserIds) != null && t.length) || e.targetUserIds.includes(game.user.id)) && hn();
      return;
    }
    if (e.action === "personalContactDirectories") {
      (n = game.user) != null && n.isGM && await qr();
      return;
    }
    if (!(Array.isArray(e.targetUserIds) && e.targetUserIds.length && !e.targetUserIds.includes((a = game.user) == null ? void 0 : a.id)) && !(Array.isArray((s = e.callData) == null ? void 0 : s.targetUserIds) && e.callData.targetUserIds.length && !e.callData.targetUserIds.includes((u = game.user) == null ? void 0 : u.id))) {
      if (e.action === "openCall") {
        if (!bn()) return;
        qt(e.callData);
        return;
      }
      if (e.action === "playerCallRequest") {
        if (!game.user.isGM) return;
        qt(e.callData);
        return;
      }
      if (e.action === "acceptCall") {
        Cs(e.callId);
        return;
      }
      if (e.action === "endCall") {
        ws(e.callId);
        return;
      }
      if (e.action === "groupContactAdd") {
        if (!game.user.isGM) return;
        const o = Ve({
          ...e.contact,
          image: ""
        });
        if (!o.name || !o.number) return;
        const f = Ft();
        f.push(o), await er(f), await et();
        return;
      }
      if (e.action === "groupContactRemove") {
        if (!game.user.isGM) return;
        await er(Ft().filter((o) => o.id !== e.contactId)), await et();
        return;
      }
      e.action === "groupContactsChanged" && (ln = Array.isArray(e.contacts) ? e.contacts.map(Ve) : null, await et());
    }
  }
}
function Ms(e) {
  var t, n;
  (t = e == null ? void 0 : e.callData) != null && t.fullscreen && ((n = e.setPosition) == null || n.call(e, {
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight
  }));
}
function Es() {
  const e = game.settings.get(C, "ringSoundsByWorld");
  return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function jo() {
  return /* @__PURE__ */ new Set([
    ...Object.keys(Pr),
    ...kt(game.settings.get(C, "customRingtones")).map((e) => e.path)
  ]);
}
function ea() {
  const e = Qt(), t = Es(), n = Object.prototype.hasOwnProperty.call(t, e), a = String(n ? t[e] : game.settings.get(C, "ringSound") ?? "").trim();
  return jo().has(a) ? a : Sa;
}
async function $s(e) {
  const t = Qt();
  await game.settings.set(C, "ringSoundsByWorld", {
    ...Es(),
    [t]: String(e ?? "").trim()
  });
}
function _s() {
  const e = ea(), t = kt(game.settings.get(C, "customRingtones")), n = new Map(Object.entries(Pr));
  for (const a of t)
    n.has(a.path) || n.set(a.path, a.label);
  return [...n].map(([a, s]) => ({
    value: a,
    label: s,
    selected: a === e
  }));
}
function Gn() {
  if (Tr += 1, !Dt) return;
  const e = Dt;
  Dt = null, typeof e.stop == "function" ? e.stop() : (e.pause(), e.currentTime = 0);
}
function Vo(e) {
  var u;
  if (Gn(), !e.ringing) return;
  const t = ea();
  if (!t) return;
  const a = 0.65 * (Math.max(0, Math.min(100, Number(game.settings.get(C, "ringVolume") ?? 100))) / 100), s = ((u = foundry == null ? void 0 : foundry.audio) == null ? void 0 : u.AudioHelper) ?? globalThis.AudioHelper;
  if (s != null && s.play) {
    const o = Tr;
    s.play({ src: t, volume: a, autoplay: !0, loop: !0, channel: "interface" }, !1).then((f) => {
      var m;
      o === Tr ? Dt = f : typeof (f == null ? void 0 : f.stop) == "function" ? f.stop() : (m = f == null ? void 0 : f.pause) == null || m.call(f);
    }).catch((f) => {
      console.warn(`${C} | Unable to play ringing sound.`, f);
    });
  } else {
    const o = Number(game.settings.get("core", "globalInterfaceVolume") ?? 0.5);
    Dt = new Audio(t), Dt.loop = !0, Dt.volume = a * o, Dt.play().catch((f) => {
      console.warn(`${C} | Unable to play ringing sound.`, f);
    });
  }
}
function Ko() {
  var f;
  const e = Ma();
  if (e) {
    const m = ((f = foundry == null ? void 0 : foundry.audio) == null ? void 0 : f.AudioHelper) ?? globalThis.AudioHelper;
    if (m != null && m.play)
      Promise.resolve(m.play({ src: e, volume: 0.65, loop: !1 }, !1)).catch((g) => console.warn(`${C} | Unable to play message notification sound.`, g));
    else {
      const g = new Audio(e);
      g.volume = 0.65 * Math.max(0, Math.min(1, Number(game.settings.get("core", "globalInterfaceVolume") ?? 0.5))), g.play().catch((p) => console.warn(`${C} | Unable to play message notification sound.`, p));
    }
    return;
  }
  const t = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!t) return;
  const n = new t(), a = Number(game.settings.get("core", "globalInterfaceVolume") ?? 0.5), s = Math.max(1e-4, Math.min(0.18, 0.18 * a)), u = (m, g, p) => {
    const x = n.createOscillator(), P = n.createGain(), U = n.currentTime + g, B = U + p;
    x.type = "sine", x.frequency.setValueAtTime(m, U), x.frequency.exponentialRampToValueAtTime(m * 1.18, B), P.gain.setValueAtTime(1e-4, U), P.gain.exponentialRampToValueAtTime(s, U + 0.025), P.gain.exponentialRampToValueAtTime(1e-4, B), x.connect(P), P.connect(n.destination), x.start(U), x.stop(B);
  };
  (async () => {
    n.state === "suspended" && await n.resume(), u(620, 0, 0.16), u(930, 0.11, 0.2), window.setTimeout(() => {
      var m;
      return (m = n.close) == null ? void 0 : m.call(n);
    }, 500);
  })().catch(() => {
    var m;
    return (m = n.close) == null ? void 0 : m.call(n);
  });
}
function zo(e) {
  var n, a, s, u, o;
  if (e.senderImage) return String(e.senderImage);
  if (e.contactIsNpc && e.senderNumber) return "";
  const t = ((a = (n = game.users) == null ? void 0 : n.get) == null ? void 0 : a.call(n, e.senderUserId)) ?? ((o = (u = (s = game.users) == null ? void 0 : s.contents) == null ? void 0 : u.find) == null ? void 0 : o.call(u, (f) => f.id === e.senderUserId));
  return (t == null ? void 0 : t.isGM) === !0 ? "" : Rn(t);
}
function pa(e) {
  e != null && e.isConnected && (e.classList.add("leaving"), window.setTimeout(() => e.remove(), 220));
}
function Yo(e) {
  let t = document.querySelector("[data-cybercall-message-notifications]");
  t || (t = document.createElement("div"), t.className = "cybercall-message-notifications", t.dataset.cybercallMessageNotifications = "", t.setAttribute("aria-live", "polite"), document.body.append(t));
  const n = String(e.senderName || "New message").trim(), a = String(e.groupName || "").trim(), s = document.createElement("button");
  s.type = "button", s.className = "cybercall-incoming-message", s.title = "Open CyberCall conversation";
  const u = document.createElement("span");
  u.className = `cybercall-incoming-avatar ${$a(e.senderUserId || n)}`;
  const o = zo(e);
  if (o) {
    const x = document.createElement("img");
    x.src = o, x.alt = "", u.append(x);
  } else
    u.textContent = xt(n);
  const f = document.createElement("i");
  f.className = "fa-solid fa-message cybercall-incoming-badge", f.setAttribute("aria-hidden", "true"), u.append(f);
  const m = document.createElement("span");
  m.className = "cybercall-incoming-copy";
  const g = document.createElement("strong");
  g.textContent = a ? `${n} · ${a}` : n;
  const p = document.createElement("small");
  p.textContent = "New CyberCall message", m.append(g, p), s.append(u, m), s.addEventListener("click", () => {
    pa(s), Zr(String(e.threadId || ""));
  }), t.append(s), Ko(), window.setTimeout(() => pa(s), 4200);
}
const In = /* @__PURE__ */ new Set();
function mr(e = [], t = null) {
  if (t && game.settings.get(C, "messageNotifications") !== !1) {
    const n = new Set(t.map((a) => a.id));
    for (const a of e) {
      if (n.has(a.id) || In.has(a.id) || a.senderUserId === game.user.id || !sr(a, game.user)) continue;
      const s = Ee() && !a.contactUserId && (a.contactManagedByGM || a.contactIsNpc);
      !a.recipientUserIds.includes(game.user.id) && !s || (a.messageType === "text" || a.eventType === "group-created") && (In.add(a.id), In.size > 500 && In.delete(In.values().next().value), Yo(a));
    }
  }
  Qe(), et();
}
let Ar = null;
function hn() {
  if (!bn()) return;
  if (!Ee()) {
    Fr();
    return;
  }
  if (at()) {
    Zt();
    return;
  }
  if (Ar) return;
  const e = _r();
  Ar = Vi().then(() => mr(_r(), e)).catch((t) => console.warn("CyberCall could not read its archive.", t)).finally(() => {
    Ar = null;
  });
}
function _n() {
  if (Ee() && zi().catch((e) => console.warn("CyberCall could not initialize private history delivery.", e)), at()) {
    Zt(!0);
    return;
  }
  Ee() || (document.querySelectorAll("[data-cybercall-message-notifications]").forEach((e) => e.remove()), Hi()), hn();
}
function Ho(e) {
  var n, a, s;
  const t = ((n = e == null ? void 0 : e.flags) == null ? void 0 : n[C]) ?? ((a = e == null ? void 0 : e.getFlag) == null ? void 0 : a.call(e, C, "message"));
  return (t == null ? void 0 : t.kind) === pt ? t : ((s = t == null ? void 0 : t.message) == null ? void 0 : s.kind) === pt ? t.message : null;
}
function Ts(e, t) {
  var a, s, u, o, f, m, g;
  if (!e) return;
  const n = (a = e.matches) != null && a.call(e, ".chat-message") ? e : ((s = e.closest) == null ? void 0 : s.call(e, ".chat-message")) ?? ((u = e.querySelector) == null ? void 0 : u.call(e, ".chat-message")) ?? e;
  (f = (o = n.classList) == null ? void 0 : o.toggle) == null || f.call(o, "cybercall-chat-message-hidden", !t), t ? (m = n.removeAttribute) == null || m.call(n, "aria-hidden") : (g = n.setAttribute) == null || g.call(n, "aria-hidden", "true");
}
function Us(e, t) {
  var a, s;
  if (!((s = (a = e == null ? void 0 : e.flags) == null ? void 0 : a[C]) != null && s.archiveNotice) && !Ho(e)) return;
  const n = t instanceof HTMLElement ? t : (t == null ? void 0 : t[0]) ?? (t == null ? void 0 : t.element) ?? null;
  Ts(n, game.settings.get(C, "showChatCards") === !0);
}
function Ps() {
  const e = game.settings.get(C, "showChatCards") === !0;
  document.querySelectorAll(".cybercall-chat-card").forEach((t) => {
    Ts(t, e);
  });
}
function Gs() {
  const e = game.modules.get(C);
  e && (e.api = {
    openCall: qt,
    closeCall: Wr,
    broadcastCall: Xr,
    openComposer: Jr,
    openContacts: gr,
    openMessages: gn,
    openMessagesThread: Zr,
    openCallPanel: Is,
    getUnreadMessageCount: gs,
    get activeCall() {
      return z;
    },
    get activeComposer() {
      return ct;
    },
    get activeContacts() {
      return cn;
    },
    get activeMessages() {
      return vt;
    }
  });
}
function Wo() {
  var n;
  const e = game.modules.get("holosuite-core"), t = e != null && e.active ? e.api : null;
  return t != null && t.registerApp ? (t.registerApp({
    brandingInApp: !0,
    brandingHeader: { textFields: {
      composerHeading: { label: "Composer heading", placeholder: "CyberCall Composer" },
      contactsHeading: { label: "Contacts heading", placeholder: "CyberCall Contacts" },
      messagesHeading: { label: "Messages heading", placeholder: "Messages" },
      transmissionSubtitle: { label: "Composer subtitle", placeholder: "Transmission Console" }
    } },
    id: C,
    title: "CyberCall",
    icon: "fa-solid fa-satellite-dish",
    premium: !1,
    description: "Compose calls, contacts, and holographic broadcasts.",
    open: () => {
      var a;
      return (a = game.user) != null && a.isGM ? Jr() : gr();
    }
  }), (n = t.registerWhatsNew) == null || n.call(t, {
    moduleId: C,
    title: "CyberCall",
    tier: "free",
    version: "1.0.11",
    updated: "2026-10-03",
    icon: "fa-solid fa-satellite-dish",
    entries: [
      {
        title: "Keep writing while messages update",
        summary: "CyberCall now keeps your unfinished message, selected contact, and cursor position when the conversation refreshes, so an incoming update no longer clears what you were typing.",
        tags: ["Foundry v12-v14"]
      }
    ]
  }), !0) : !1;
}
function Jo() {
  game.settings.register(C, Nr, { scope: "world", config: !1, type: Boolean, default: !1 }), game.settings.register(C, Mr, { scope: "world", config: !1, type: Boolean, default: !1 }), game.settings.register(C, Oa, { scope: "world", config: !1, type: String, default: "" }), game.settings.register(C, "deviceEmblem", {
    name: "Device emblem",
    scope: "world",
    config: !1,
    type: String,
    default: "",
    onChange: () => Jn(document)
  }), game.settings.register(C, "phoneNumberFormat", {
    name: "Phone number format",
    hint: "Use # for digits, A for letters, or * for letters or digits. Other characters are fixed text. Leave blank for unrestricted numbers.",
    scope: "world",
    config: !1,
    type: String,
    default: "",
    onChange: () => Aa(document)
  });
  const e = CONST.USER_ROLES, t = {};
  for (const [n, a] of [
    ["NONE", "None"],
    ["LIMITED", "Limited"],
    ["OBSERVER", "Observer"],
    ["PLAYER", "Player"],
    ["TRUSTED", "Trusted Player"],
    ["ASSISTANT", "Assistant GM"]
  ])
    Number.isFinite(Number(e[n])) && (t[e[n]] = a);
  game.settings.register(C, "defaultSignal", {
    name: "Default Signal Strength",
    hint: "Signal percentage used when a call does not provide one.",
    scope: "client",
    config: !0,
    type: Number,
    default: Xe.signal,
    range: {
      min: 0,
      max: 100,
      step: 1
    }
  }), game.settings.register(C, "ringSound", {
    name: "Incoming Call Ringtone",
    hint: "Ringtone played locally while a CyberCall is ringing. This is a client setting, so each user can choose their own ringtone.",
    scope: "client",
    config: !1,
    type: String,
    default: Sa,
    choices: Pr
  }), game.settings.register(C, "ringSoundsByWorld", {
    name: "CyberCall Ringtone Selections",
    hint: "Stores this client's ringtone choice separately for each world.",
    scope: "client",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(C, "ringVolume", {
    name: "Incoming Call Volume",
    hint: "Personal CyberCall ringtone volume. This is multiplied by Foundry's Interface volume, so the global audio control still applies.",
    scope: "client",
    config: !0,
    type: Number,
    default: 100,
    range: {
      min: 0,
      max: 100,
      step: 5
    }
  }), game.settings.register(C, "customRingtones", {
    name: "Additional CyberCall Ringtones",
    hint: "GM-managed ringtone audio files available to everyone in this world.",
    scope: "world",
    config: !1,
    type: Object,
    default: [],
    onChange: () => {
      var a;
      (Z == null ? void 0 : Z.mode) === "settings" && et();
      const n = (a = wt(ct)) == null ? void 0 : a.querySelector("[data-cybercall-ringtone]");
      n instanceof HTMLSelectElement && n.replaceChildren(..._s().map(
        ({ label: s, value: u, selected: o }) => new Option(s, u, o, o)
      ));
    }
  }), game.settings.registerMenu(C, "customRingtonesMenu", {
    name: "Additional Ringtones",
    label: "Manage Ringtones",
    hint: "Add one or more audio files to the ringtone list for this world.",
    icon: "fa-solid fa-bell",
    type: Na,
    restricted: !0
  }), game.settings.register(C, "minimumRole", {
    name: "Minimum Player Role",
    hint: "Minimum role allowed to open CyberCall overlays and receive GM broadcasts.",
    scope: "world",
    config: !0,
    type: Number,
    default: e.PLAYER,
    choices: t
  }), game.settings.register(C, "contacts", {
    name: "CyberCall Contacts",
    hint: "Player contact directory stored locally for this client and isolated per world.",
    scope: "client",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(C, "groupContacts", {
    name: "CyberCall Group Contacts",
    hint: "Shared group contact directory for all players in this world.",
    scope: "world",
    config: !1,
    type: Object,
    default: []
  }), game.settings.register(C, "npcThreadBindings", {
    name: "CyberCall NPC Conversation Links",
    hint: "Stores GM-managed links between pseudo-NPC conversations and Foundry Actors.",
    scope: "world",
    config: !1,
    type: Object,
    default: {},
    onChange: () => {
      Qe(), et();
    }
  }), game.settings.register(C, "messageNotifications", {
    name: "Incoming Message Alerts",
    hint: "Show a brief sender notification and play a short tone when a new CyberCall message arrives.",
    scope: "client",
    config: !0,
    type: Boolean,
    default: !0
  }), game.settings.register(C, "customMessageSounds", {
    name: "GM Message Notification Sounds",
    scope: "world",
    config: !1,
    type: Object,
    default: [],
    onChange: () => {
      (Z == null ? void 0 : Z.mode) === "settings" && et();
    }
  }), game.settings.register(C, "shareMessageSounds", {
    name: "Allow Uploaded Notification Sounds to Be Used by Players",
    hint: "Let players select sounds from the GM message notification sound library. Turning this off restores the built-in tone for players using a shared sound. Personal uploads follow Foundry's file permissions.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    onChange: () => {
      (Z == null ? void 0 : Z.mode) === "settings" && et();
    }
  }), game.settings.registerMenu(C, "messageSoundMenu", {
    name: "Message Notification Sound",
    label: "Manage Notification Sounds",
    hint: "Add one or more audio files to the notification list for this world.",
    icon: "fa-solid fa-music",
    type: pi,
    restricted: !0
  }), game.settings.register(C, "showChatCards", {
    name: "Show CyberCall Chat Cards",
    hint: "Show CyberCall activity notices in Foundry's standard chat log.",
    scope: "client",
    config: !0,
    type: Boolean,
    default: !1,
    onChange: () => Ps()
  }), game.settings.register(C, "showMessageTimestamps", {
    name: "Show Message Timestamps",
    hint: "Display the sent date and time beneath messages in CyberCall conversations.",
    scope: "client",
    config: !0,
    type: Boolean,
    default: !1
  }), game.settings.register(C, "gmViewPlayerMessages", {
    name: "GM: View Player Conversations",
    hint: "Allow GMs to see private CyberCall conversations where no GM or GM-managed NPC is a participant. Disabled by default.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !1,
    onChange: () => {
      Qe(), et();
    }
  }), game.settings.register(C, "messageReadState", {
    name: "CyberCall Message Read State",
    hint: "Tracks which message threads this client has read.",
    scope: "client",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(C, "messageDeletedBefore", {
    name: "CyberCall Deleted Message Threads",
    hint: "Tracks locally deleted message threads for this client.",
    scope: "client",
    config: !1,
    type: Object,
    default: {}
  });
}
async function Zo() {
  const e = game.settings.get(C, "contacts");
  Array.isArray(e) && await game.settings.set(C, "contacts", {
    [Qt()]: e.map(Ve)
  });
}
Hooks.once("init", () => {
  Jo(), Gs();
});
Hooks.once("ready", async () => {
  var e;
  game.socket.on(mt, qo), game.socket.on("disconnect", () => {
    Ee() || _n();
  }), game.socket.on("connect", _n), Yi(mr), Ee() ? (window.setInterval(() => Zt(!0), 6e4), _n()) : hn(), await Zo(), Gs(), Wo(), await qr(), await us(), (e = game.user) != null && e.isGM || game.socket.emit(mt, { action: "personalContactDirectories" }), Ps(), console.log(`${C} | Ready. Use game.modules.get("${C}").api.openCall({...})`);
});
Hooks.on("renderChatMessage", (e, t) => {
  Us(e, t);
});
Hooks.on("createUser", () => qr());
Hooks.on("holosuite-core.brandingChanged", () => Jn(document));
Hooks.on("renderJournalDirectory", (e, t) => {
  const n = wt(e, t);
  n == null || n.querySelectorAll("[data-document-id], [data-entry-id]").forEach((a) => {
    var u, o;
    const s = (o = (u = game.journal) == null ? void 0 : u.get) == null ? void 0 : o.call(u, a.dataset.documentId ?? a.dataset.entryId);
    (Ka(s) || s != null && s.getFlag(C, "playerPersonalContactDirectory")) && (a.hidden = !0);
  });
});
Hooks.on("renderChatMessageHTML", (e, t) => {
  Us(e, t);
});
for (const e of ["create", "update", "delete"])
  Hooks.on(`${e}JournalEntry`, (t) => {
    Qi(t) && (e === "create" && us(), et(), Qe());
  });
Hooks.on("userConnected", (e) => {
  Ee(e) ? _n() : at() && Zt();
});
Hooks.on("updateUser", (e, t, n, a) => {
  var u;
  const s = (u = t.flags) == null ? void 0 : u[C];
  if (!Ee() && Ee(e) && Object.hasOwn(s ?? {}, Xn) && _n(), s != null && s[on] && Ji(e, t, a).catch((o) => console.warn("CyberCall history request failed.", o)), s != null && s[Ut] || Object.hasOwn(s ?? {}, `-=${Ut}`))
    if (a === e.id && at() && e.id !== game.user.id && Zt(), !Ee() && bn()) {
      const o = a === e.id ? Wa(e, (s == null ? void 0 : s[Ut]) ?? {}) : [];
      mr(o, []);
    } else e.id === game.user.id && Qe();
});
Hooks.on(Za, (e) => mr(e, []));
document.addEventListener("click", (e) => {
  var a;
  const t = e.target, n = (a = t == null ? void 0 : t.closest) == null ? void 0 : a.call(t, "[data-cybercall-open-thread]");
  n && (e.preventDefault(), Zr(n.dataset.cybercallThreadId));
});
