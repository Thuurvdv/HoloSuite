var Vs = Object.defineProperty;
var Ks = (e, t, n) => t in e ? Vs(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Le = (e, t, n) => Ks(e, typeof t != "symbol" ? t + "" : t, n);
function zs(e, t) {
  return e.image ? `<img src="${t(e.image)}" alt="${t(e.callerName)}">` : `<div class="cybercall-initials" aria-hidden="true">${t(e.initials)}</div>`;
}
function vr(e, t) {
  const n = `--cybercall-signal: ${e.signal}%; --cybercall-glitch-shift: ${e.glitchShift}px; --cybercall-glitch-interval: ${e.glitchInterval}s;`, a = e.fullscreen ? "cybercall-broadcast" : "", s = e.ringing ? "cybercall-ringing-panel" : "", f = e.accepted ? "cybercall-connected-panel" : "", l = e.showBroadcast ? '<button type="button" data-cybercall-action="broadcast">Broadcast</button>' : "", d = `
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
    `, g = e.accepted ? "" : `<blockquote>${t(e.message)}</blockquote>`, m = e.accepted || e.outgoing ? '<button type="button" data-cybercall-action="end">End Call</button>' : `
        ${e.canAccept ? '<button type="button" data-cybercall-action="accept">Accept</button>' : ""}
        <button type="button" data-cybercall-action="decline">Decline</button>
        ${l}
      `;
  return `
    <div data-cybercall-signal-quality="${e.signalQuality}" class="cybercall-panel cybercall-${e.variant} ${a} ${s} ${f}" style="${n}">
      <div class="cybercall-static" aria-hidden="true"></div>
      <div class="cybercall-reticle" aria-hidden="true"></div>
      ${d}
      <main class="cybercall-body">
        <div class="cybercall-portrait">${zs(e, t)}</div>
        <div class="cybercall-waveform" aria-hidden="true"></div>
        ${g}
      </main>
      <footer class="cybercall-actions">
        ${m}
      </footer>
    </div>
  `;
}
function ua(e, t) {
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
function Cr(e, t) {
  var g;
  const n = (m, p) => m.length ? m.map((b) => `
        <li>
          <div class="cybercall-contact-avatar">
            ${b.image ? `<img src="${t(b.image)}" alt="">` : `<span>${t(b.initials)}</span>`}
          </div>
          <div class="cybercall-contact-id">
            <strong>${t(b.name)}</strong>
            <span>${t(b.number)}</span>
          </div>
          <div class="cybercall-contact-actions">
            <button type="button" data-cybercall-contact-action="call" data-contact-scope="${p}" data-contact-id="${t(b.id)}">Call</button>
            <button type="button" data-cybercall-contact-action="message" data-contact-scope="${p}" data-contact-id="${t(b.id)}">Message</button>
            <button type="button" data-cybercall-contact-action="remove" data-contact-scope="${p}" data-contact-id="${t(b.id)}">Remove</button>
          </div>
        </li>
      `).join("") : '<li class="cybercall-contacts-empty">No contacts stored.</li>', a = e.activeTab !== "group", s = e.activeTab === "group", f = (e.actors ?? []).map((m) => `<option value="${t(m.id)}">${t(m.name)}</option>`).join(""), l = e.canEditContactImages ? `
        <label>Actor
          <select name="actorId">
            <option value="">No linked actor</option>
            ${f}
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
        ${l}
        <button type="submit">Add Contact</button>
      </form>
      <footer class="cybercall-contacts-footer">
        <label class="cybercall-ringtone-select">
          <span>Ringtone</span>
          <select data-cybercall-ringtone>
            ${(e.ringtoneChoices ?? []).map(
    (m) => `<option value="${t(m.value)}" ${m.selected ? "selected" : ""}>${t(m.label)}</option>`
  ).join("")}
          </select>
        </label>
        ${(g = e.messageSoundOptions) != null && g.length ? `
          <label class="cybercall-ringtone-select">
            <span>Notification sound</span>
            <select data-cybercall-message-sound>
              ${e.messageSoundOptions.map(
    (m) => `<option value="${t(m.value)}" ${m.selected ? "selected" : ""}>${t(m.label)}</option>`
  ).join("")}
            </select>
          </label>
        ` : ""}
      </footer>
    </section>
  `;
}
function wr(e, t) {
  var Z;
  const n = e.threads ?? [], a = e.activeThread ?? null, s = e.allContacts ?? [], f = n.length ? n.map((S) => `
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
      `).join("") : e.historyStatus ? `<p role="status" class="cybercall-messages-empty">${t(e.historyStatus)}</p>` : '<div class="cybercall-messages-empty">No messages yet.</div>', l = s.map((S) => `<option value="${t(S.id)}" ${e.selectedContactId === S.id ? "selected" : ""}>${t(S.name)} - ${t(S.number)}</option>`).join(""), d = e.canReplyAs ? `
      <label>
        <span>Reply As</span>
        <select name="replyAs">
          ${(e.replyAsChoices ?? []).map(
    (S) => `<option value="${t(S.id)}" ${S.selected ? "selected" : ""}>${t(S.label)}</option>`
  ).join("")}
        </select>
      </label>
    ` : "", g = e.canSendAs ? `
      <label>
        <span>Send As</span>
        <select name="sendAs">
          ${(e.sendAsChoices ?? []).map(
    (S) => `<option value="${t(S.id)}" ${S.selected ? "selected" : ""}>${t(S.label)}</option>`
  ).join("")}
        </select>
      </label>
    ` : "", m = e.isThreadReply ? `
      <div class="cybercall-thread-reply-target">
        <span>To</span>
        <strong>${t(e.threadReplyLabel ?? "")}</strong>
      </div>
    ` : `
      <label>
        <span>To</span>
        <select name="contactId" ${s.length ? "" : "disabled"}>
          ${l}
        </select>
      </label>
    `, p = (Z = a == null ? void 0 : a.messages) != null && Z.length ? a.messages.map((S) => `
        <article class="cybercall-message ${S.isMine ? "mine" : ""} ${S.isEvent ? "event" : ""}">
          <strong>${t(S.senderName)}</strong>
          <p>${t(S.body)}</p>
          ${e.showMessageTimestamps ? `<time>${t(S.createdAtLabel ?? S.createdAt)}</time>` : ""}
        </article>
      `).join("") : '<div class="cybercall-messages-empty">Select a thread or send a new message.</div>', b = (e.groupMemberChoices ?? []).length ? (e.groupMemberChoices ?? []).map((S) => `
        <label>
          <input type="checkbox" name="memberUserIds" value="${t(S.id)}">
          <span>${t(S.name)}${S.active ? "" : " (offline)"}</span>
        </label>
      `).join("") : "<p>No other player users are available.</p>", _ = (e.groupNpcMemberChoices ?? []).map((S) => `
        <label>
          <input type="checkbox" name="memberActorIds" value="${t(S.actorId)}">
          <span>${t(S.name)}</span>
        </label>
      `).join(""), T = `
    <form class="cybercall-group-form" data-cybercall-group-form>
      <label class="cybercall-group-name">
        <span>Group Name</span>
        <input type="text" name="groupName" maxlength="80" autocomplete="off" placeholder="Night City Crew" required>
      </label>
      <fieldset>
        <legend>Players</legend>
        <div class="cybercall-group-members">${b}</div>
      </fieldset>
      ${_ ? `<fieldset>
        <legend>NPCs</legend>
        <div class="cybercall-group-members">${_}</div>
      </fieldset>` : ""}
      <button type="submit" ${e.hasGroupMemberChoices ? "" : "disabled"}>Create Group</button>
    </form>
  `, F = a != null && a.showNpcLinkPanel ? `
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
    <section class="cybercall-messages ${e.isFoundryV13Plus ? "cybercall-modern-messages" : ""}" data-cybercall-active-thread="${t(e.activeThreadId ?? "")}" data-cybercall-character-id="${t(e.characterId ?? "")}">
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
        ${f}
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
        ${F}
        ${e.isComposingNewGroup ? T : `
          <div class="cybercall-message-log">${p}</div>
          <form class="cybercall-message-form ${e.canReplyAs ? "has-reply-as" : ""} ${e.canSendAs ? "has-send-as" : ""}" data-cybercall-message-form>
            ${m}
            ${d}
            ${g}
            <textarea name="body" rows="3" placeholder="Type message..." required></textarea>
            <button type="submit" ${s.length ? "" : "disabled"}>Send</button>
          </form>
        `}
      </main>
    </section>
  `;
}
const et = {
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
}, Ys = /* @__PURE__ */ new Set(["standard", "emergency", "corrupted"]);
function Sa(e) {
  const t = Number(e);
  return Number.isNaN(t) ? et.signal : Math.min(100, Math.max(0, Math.round(t)));
}
function Hs(e) {
  const t = Sa(e), n = (100 - t) / 100;
  return {
    signalQuality: t >= 90 ? "clear" : t >= 65 ? "weak" : t >= 35 ? "poor" : "critical",
    glitchShift: Math.round(n * 7 * 100) / 100,
    glitchInterval: Math.round((1.4 + 6.6 * (1 - n)) * 100) / 100
  };
}
function At(e) {
  return String(e).split(/\s+/).filter(Boolean).slice(0, 2).map((t) => {
    var n;
    return (n = t[0]) == null ? void 0 : n.toUpperCase();
  }).join("") || "?";
}
function wn() {
  var e;
  return (e = foundry == null ? void 0 : foundry.utils) != null && e.randomID ? foundry.utils.randomID() : crypto != null && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function Rt(e = {}) {
  var s;
  const t = Array.isArray(e.targetUserIds) ? e.targetUserIds.map((f) => String(f)).filter(Boolean) : [], n = Array.isArray(e.targetUserNames) ? e.targetUserNames.map((f) => String(f)).filter(Boolean) : [], a = {
    ...et,
    ...e,
    id: String(e.id ?? wn()),
    callerName: String(e.callerName ?? et.callerName),
    subtitle: String(e.subtitle ?? et.subtitle),
    image: String(e.image ?? et.image),
    message: String(e.message ?? et.message),
    signal: Sa(e.signal ?? et.signal),
    variant: Ys.has(e.variant) ? e.variant : et.variant,
    fullscreen: !!(e.fullscreen ?? et.fullscreen),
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
  return a.initials = At(a.callerName), Object.assign(a, Hs(a.signal)), a.showBroadcast = !!((s = game == null ? void 0 : game.user) != null && s.isGM && a.allowBroadcast), a.isStandard = a.variant === "standard", a.isEmergency = a.variant === "emergency", a.isCorrupted = a.variant === "corrupted", a.isIncoming = !a.accepted, a.hasTargets = a.targetUserIds.length > 0, a.recipientLabel = a.hasTargets ? a.targetUserNames.join(", ") : "All players", a.directionLabel = a.outgoing ? `Calling ${a.recipientLabel}` : `From ${a.callerName}`, a.kicker = a.outgoing ? "Calling" : a.isEmergency ? "Emergency transmission" : a.isCorrupted ? "Unstable transmission" : a.fullscreen ? "Incoming broadcast" : "Incoming transmission", a;
}
function Fe(e = {}) {
  const t = Array.isArray(e.userIds) ? e.userIds.map((n) => String(n)).filter(Boolean) : e.userId ? [String(e.userId)] : [];
  return {
    id: String(e.id ?? wn()),
    name: String(e.name ?? "").trim(),
    number: String(e.number ?? "").trim(),
    image: String(e.image ?? e.img ?? "").trim(),
    actorId: String(e.actorId ?? "").trim(),
    userId: String(e.userId ?? t[0] ?? "").trim(),
    userIds: t,
    managedByGM: e.managedByGM === !0,
    isNpc: e.isNpc === !0 || !!e.actorId || e.managedByGM === !0,
    initials: At(e.name)
  };
}
function Ws(e) {
  var a, s, f;
  const t = (e == null ? void 0 : e.document) ?? e, n = String(
    ((a = t == null ? void 0 : t.getTextureSrc) == null ? void 0 : a.call(t)) || ((s = t == null ? void 0 : t.texture) == null ? void 0 : s.src) || (t == null ? void 0 : t.img) || ((f = e == null ? void 0 : e.texture) == null ? void 0 : f.src) || ""
  ).trim();
  return n.includes("*") ? "" : n;
}
function qn(e) {
  return !e || /(?:^|\/)mystery-man(?:-[^/.]+)?\.svg(?:$|\?)/i.test(e);
}
function On(e) {
  var Z, S, k, R, H, oe, be, ee, $e, Ge, Ne;
  if (!e) return "";
  const t = typeof game < "u" ? game : globalThis.game, n = typeof canvas < "u" ? canvas : globalThis.canvas, a = String(e.avatar ?? ((Z = e._source) == null ? void 0 : Z.avatar) ?? "").trim();
  if (e.isGM === !0) return qn(a) ? "" : a;
  const s = Br(e), f = String((s == null ? void 0 : s.id) ?? (s == null ? void 0 : s._id) ?? ""), l = Array.isArray((S = n == null ? void 0 : n.tokens) == null ? void 0 : S.placeables) ? n.tokens.placeables : [], d = String(((k = t == null ? void 0 : t.user) == null ? void 0 : k.id) ?? "") === String(e.id ?? "") ? ((R = n == null ? void 0 : n.tokens) == null ? void 0 : R.controlled) ?? [] : [], g = ((H = s == null ? void 0 : s.getActiveTokens) == null ? void 0 : H.call(s, !0, !0)) ?? [], m = l.find((le) => {
    var Ie, Ve;
    const ke = String(((Ie = le == null ? void 0 : le.actor) == null ? void 0 : Ie.id) ?? ((Ve = le == null ? void 0 : le.document) == null ? void 0 : Ve.actorId) ?? (le == null ? void 0 : le.actorId) ?? "");
    return f && ke === f;
  }), p = l.find((le) => {
    var Ie, Ve;
    const ke = (le == null ? void 0 : le.actor) ?? ((Ie = le == null ? void 0 : le.document) == null ? void 0 : Ie.actor);
    return Number(((Ve = ke == null ? void 0 : ke.ownership) == null ? void 0 : Ve[e.id]) ?? 0) >= 3;
  }), _ = [...s ? d.filter(
    (le) => {
      var ke, Ie;
      return String(((ke = le == null ? void 0 : le.actor) == null ? void 0 : ke.id) ?? ((Ie = le == null ? void 0 : le.document) == null ? void 0 : Ie.actorId) ?? (le == null ? void 0 : le.actorId) ?? "") === f;
    }
  ) : d, ...g, m, ...s ? [] : [p]].filter(Boolean).map(Ws).find(Boolean) ?? "";
  if (_) return _;
  const T = String(
    ((be = (oe = s == null ? void 0 : s.prototypeToken) == null ? void 0 : oe.texture) == null ? void 0 : be.src) || ((Ge = ($e = (ee = s == null ? void 0 : s._source) == null ? void 0 : ee.prototypeToken) == null ? void 0 : $e.texture) == null ? void 0 : Ge.src) || ""
  ).trim();
  if (T && !T.includes("*") && !qn(T))
    return T;
  const F = String((s == null ? void 0 : s.img) ?? ((Ne = s == null ? void 0 : s._source) == null ? void 0 : Ne.img) ?? "").trim();
  return qn(F) ? qn(a) ? "" : a : F;
}
function Br(e) {
  var a, s, f;
  if (!e) return null;
  const t = typeof game < "u" ? game : globalThis.game, n = [e.character, e.characterId, (a = e._source) == null ? void 0 : a.character];
  for (const l of n) {
    const d = typeof l == "string" ? l : (l == null ? void 0 : l.id) ?? (l == null ? void 0 : l._id), g = d ? (f = (s = t == null ? void 0 : t.actors) == null ? void 0 : s.get) == null ? void 0 : f.call(s, d) : null;
    if (g) return g;
    if (l && typeof l == "object" && l.name) return l;
  }
  return null;
}
function pt(e, t = "") {
  var a;
  const n = (e == null ? void 0 : e.isGM) === !0 ? "" : String(((a = Br(e)) == null ? void 0 : a.name) ?? "").trim();
  return n || String((e == null ? void 0 : e.name) ?? "").trim() || t;
}
function tt(e) {
  var n, a;
  if (!e || e.isGM) return "";
  const t = e.character ?? ((n = e._source) == null ? void 0 : n.character) ?? e.characterId;
  return String(typeof t == "string" ? t : (t == null ? void 0 : t.id) ?? ((a = Br(e)) == null ? void 0 : a.id) ?? "");
}
function Ia(e, t = "Player") {
  const n = pt(e, t), a = String((e == null ? void 0 : e.id) ?? ""), s = tt(e);
  return {
    id: s ? `user-${a}-${s}` : `user-${a}`,
    name: n,
    number: `@${String((e == null ? void 0 : e.name) ?? "").trim() || n}`,
    image: On(e),
    userId: a,
    userIds: a ? [a] : [],
    isNpc: !1,
    managedByGM: !1
  };
}
function Aa() {
  var e, t, n;
  return ((t = (e = globalThis.foundry) == null ? void 0 : e.applications) == null ? void 0 : t.api) ?? ((n = foundry == null ? void 0 : foundry.applications) == null ? void 0 : n.api) ?? null;
}
function Na() {
  var e, t, n;
  return ((t = (e = globalThis.foundry) == null ? void 0 : e.appv1) == null ? void 0 : t.api) ?? ((n = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : n.api) ?? null;
}
function Js(e = {}, t = {}) {
  var a, s, f;
  const n = ((s = (a = globalThis.foundry) == null ? void 0 : a.utils) == null ? void 0 : s.mergeObject) ?? ((f = foundry == null ? void 0 : foundry.utils) == null ? void 0 : f.mergeObject);
  return typeof n == "function" ? n(e, t, { inplace: !1 }) : { ...e, ...t };
}
function Zs() {
  var e, t, n, a, s;
  return ((n = (t = (e = globalThis.foundry) == null ? void 0 : e.utils) == null ? void 0 : t.randomID) == null ? void 0 : n.call(t, 8)) ?? ((s = (a = foundry == null ? void 0 : foundry.utils) == null ? void 0 : a.randomID) == null ? void 0 : s.call(a, 8)) ?? Math.random().toString(36).slice(2, 10);
}
function da(e = {}) {
  return {
    id: String(e.id ?? `legacy-application-${Zs()}`),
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
function Qs() {
  var t, n, a;
  const e = Number(((n = (t = globalThis.game) == null ? void 0 : t.release) == null ? void 0 : n.generation) ?? ((a = game == null ? void 0 : game.release) == null ? void 0 : a.generation));
  return Number.isFinite(e) ? e : null;
}
function Xs() {
  const e = Qs();
  return e === null || e >= 13;
}
function Ma(e) {
  return class extends e {
    constructor(a = {}) {
      const s = Js(new.target.defaultOptions ?? {}, a);
      super(da(s));
      Le(this, "_v1Options");
      this._v1Options = s;
    }
    static get defaultOptions() {
      return {};
    }
    static get DEFAULT_OPTIONS() {
      return da(this.defaultOptions ?? {});
    }
    activateListeners(a) {
    }
    async _renderHTML(a, s) {
      var m, p, b;
      const f = typeof this.getData == "function" ? await this.getData() : {}, l = ((m = this._v1Options) == null ? void 0 : m.template) ?? ((p = this.options) == null ? void 0 : p.template) ?? ((b = this.constructor.defaultOptions) == null ? void 0 : b.template);
      if (!l) return document.createDocumentFragment();
      const d = await globalThis.renderTemplate(l, f), g = document.createElement("template");
      return g.innerHTML = d.trim(), g.content;
    }
    _activateV1Form(a) {
      var f, l;
      if (typeof this._updateObject != "function") return;
      const s = (f = a.matches) != null && f.call(a, "form") ? a : (l = a.querySelector) == null ? void 0 : l.call(a, "form");
      s instanceof HTMLFormElement && s.addEventListener("submit", async (d) => {
        var m;
        d.preventDefault(), d.stopPropagation();
        const g = new FormData(s);
        await this._updateObject(d, g), ((m = this._v1Options) == null ? void 0 : m.closeOnSubmit) === !0 && await this.close();
      });
    }
    _replaceHTML(a, s, f) {
      var p, b, _, T;
      s.replaceChildren(a);
      const l = globalThis.jQuery ?? globalThis.$, d = ((p = s.closest) == null ? void 0 : p.call(s, ".window-app, .app, .application")) ?? s, g = l ? l(d) : d;
      try {
        Object.defineProperty(this, "element", {
          value: g,
          configurable: !0,
          writable: !0
        });
      } catch {
        try {
          this.element = g;
        } catch {
        }
      }
      const m = (b = this._v1Options) == null ? void 0 : b.classes;
      Array.isArray(m) && m.length && (s.classList.add(...m), (T = (_ = s.closest) == null ? void 0 : _.call(s, ".window-app, .app, .application")) == null || T.classList.add(...m)), this._activateV1Form(s), typeof this.activateListeners == "function" && this.activateListeners(l ? l(s) : s);
    }
  };
}
function ei() {
  const e = Aa(), t = Na(), n = globalThis.Application ?? (t == null ? void 0 : t.Application) ?? (e == null ? void 0 : e.ApplicationV1) ?? globalThis.FormApplication ?? (t == null ? void 0 : t.FormApplication) ?? (e == null ? void 0 : e.FormApplication);
  if (n) return n;
  const a = e == null ? void 0 : e.ApplicationV2;
  return a ? Ma(a) : null;
}
function ti() {
  const e = Aa(), t = Na(), n = globalThis.FormApplication ?? (t == null ? void 0 : t.FormApplication) ?? (e == null ? void 0 : e.FormApplication) ?? globalThis.Application ?? (t == null ? void 0 : t.Application) ?? (e == null ? void 0 : e.ApplicationV1);
  if (n) return n;
  const a = e == null ? void 0 : e.ApplicationV2;
  return a ? Ma(a) : ei();
}
function ni() {
  var n, a, s, f, l, d;
  const e = ((a = (n = globalThis.foundry) == null ? void 0 : n.appv1) == null ? void 0 : a.api) ?? ((s = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : s.api) ?? null, t = ((l = (f = globalThis.foundry) == null ? void 0 : f.applications) == null ? void 0 : l.api) ?? ((d = foundry == null ? void 0 : foundry.applications) == null ? void 0 : d.api) ?? null;
  return globalThis.Application ?? (e == null ? void 0 : e.Application) ?? (t == null ? void 0 : t.ApplicationV1) ?? globalThis.FormApplication ?? (e == null ? void 0 : e.FormApplication) ?? (t == null ? void 0 : t.FormApplication) ?? (t == null ? void 0 : t.ApplicationV2);
}
function ri(e) {
  var qt, bt, Ut, It;
  const {
    moduleId: t,
    templatePath: n,
    composerTemplatePath: a,
    contactsTemplatePath: s,
    messagesTemplatePath: f,
    phoneTemplatePath: l,
    escapeHTML: d,
    getDefaultComposerData: g,
    getActorChoices: m,
    getPlayerChoices: p,
    getContacts: b,
    getGroupContacts: _,
    getMessageContext: T,
    getCallHistory: F,
    messageHistoryStatus: Z,
    bindPhoneNavigation: S,
    getRingtoneChoices: k,
    getMessageSoundOptions: R,
    getSoundPath: H,
    getActiveContactsTab: oe,
    getContactsPlayerChoices: be,
    getSelectedContactsPlayerId: ee,
    getPlayerContacts: $e,
    canEditContactImages: Ge,
    bindCallControls: Ne,
    bindComposerControls: le,
    bindContactsControls: ke,
    bindMessagesControls: Ie,
    stopRinging: Ve,
    clearActiveCall: ot,
    clearActiveComposer: _e,
    clearActiveContacts: Ue,
    clearActiveMessages: nt,
    clearActivePhone: ct
  } = e, Ae = (bt = (qt = foundry == null ? void 0 : foundry.applications) == null ? void 0 : qt.api) == null ? void 0 : bt.ApplicationV2, Ye = (It = (Ut = foundry == null ? void 0 : foundry.applications) == null ? void 0 : Ut.api) == null ? void 0 : It.HandlebarsApplicationMixin, yt = ni(), Xe = Xs();
  function Ke() {
    var he;
    const D = b(), ne = _(), I = oe(), U = ee(), { unreadCount: W } = T();
    return {
      contacts: D,
      groupContacts: ne,
      hasContacts: D.length > 0,
      hasGroupContacts: ne.length > 0,
      activeTab: I,
      isPersonalTab: I === "personal",
      isPlayerTab: I === "player",
      players: be(),
      playerContacts: (he = game.user) != null && he.isGM ? $e(U) : [],
      hideContactEditor: I === "player" && !U,
      isGroupTab: I === "group",
      canEditContactImages: Ge(),
      canManageNpcContacts: Ge(),
      actors: m(),
      unreadMessageCount: W,
      hasUnreadMessages: W > 0,
      ringtoneChoices: k(),
      messageSoundOptions: R(),
      currentRingtone: H()
    };
  }
  function He() {
    const D = g();
    return {
      call: D,
      previewCall: Rt({ ...D, fullscreen: !1 }),
      actors: m(),
      players: p(),
      ringtoneChoices: k(),
      phoneNumberFormat: game.settings.get(t, "phoneNumberFormat"),
      deviceEmblem: game.settings.get(t, "deviceEmblem")
    };
  }
  function me(D, ne = null, I = null) {
    if (I) return { call: I, isCallScreen: !0 };
    const U = D === "messages", W = D === "history", he = D === "settings", ft = !U && !W && !he, at = U ? T(ne) : Ke();
    return {
      ...at,
      mode: D,
      inPhone: !0,
      isMessagesMode: U,
      isHistoryMode: W,
      isSettingsMode: he,
      isContactsMode: ft,
      history: W ? F() : [],
      historyStatus: W ? Z() : at.historyStatus
    };
  }
  let qe;
  async function wt() {
    var I, U;
    const D = (I = foundry == null ? void 0 : foundry.applications) == null ? void 0 : I.handlebars, ne = ((U = D == null ? void 0 : D.loadTemplates) == null ? void 0 : U.bind(D)) ?? globalThis.loadTemplates;
    qe ?? (qe = Promise.resolve(ne([
      n,
      s,
      f
    ])).catch((W) => {
      throw qe = void 0, W;
    })), await qe;
  }
  function Ft(D) {
    return D.isCallScreen ? vr(D.call, d) : D.isMessagesMode ? wr(D, d) : Cr(D, d);
  }
  function rt(D) {
    const ne = document.createElement("template");
    ne.innerHTML = D.trim();
    const I = ne.content.firstElementChild;
    return {
      main: I instanceof HTMLElement ? I : document.createElement("div")
    };
  }
  function St(D, ne = null) {
    if (D.callData) {
      Ne(D, ne);
      return;
    }
    S(D, ne), D.mode === "messages" ? Ie(D, ne) : ke(D, ne);
  }
  class Qt extends yt {
    constructor(I, U = {}) {
      super(U);
      Le(this, "callData");
      this.callData = Rt(I);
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
    async _renderInner(I) {
      try {
        return await super._renderInner(I);
      } catch (U) {
        return console.warn(`${t} | Template render failed, using inline fallback.`, U), $(vr(this.callData, d));
      }
    }
    activateListeners(I) {
      super.activateListeners(I), Ne(this, I);
    }
    async close(I) {
      return ot(this), Ve(), super.close(I);
    }
  }
  class _t extends yt {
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
    async _renderInner(ne) {
      try {
        return await wt(), await super._renderInner(ne);
      } catch (I) {
        return console.warn(`${t} | Composer template render failed, using inline fallback.`, I), $(ua(ne, d));
      }
    }
    activateListeners(ne) {
      super.activateListeners(ne), le(this, ne);
    }
    async close(ne) {
      return _e(this), super.close(ne);
    }
  }
  class Xt extends yt {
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
      return Ke();
    }
    async _renderInner(ne) {
      try {
        return await super._renderInner(ne);
      } catch (I) {
        return console.warn(`${t} | Contacts template render failed, using inline fallback.`, I), $(Cr(ne, d));
      }
    }
    activateListeners(ne) {
      super.activateListeners(ne), ke(this, ne);
    }
    async close(ne) {
      return Ue(this), super.close(ne);
    }
  }
  class cn extends yt {
    constructor(I = "calls", U = null, W = {}) {
      super(W);
      Le(this, "mode");
      Le(this, "contact");
      Le(this, "callData", null);
      this.mode = I, this.contact = U;
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "cybercall-phone",
        title: "CyberCall",
        template: l,
        classes: ["cybercall-phone-app"],
        popOut: !0,
        resizable: !0,
        width: Math.min(444, window.innerWidth - 16),
        height: Math.min(752, window.innerHeight - 24)
      });
    }
    getData() {
      return me(this.mode, this.contact, this.callData);
    }
    async _renderInner(I) {
      try {
        return await wt(), await super._renderInner(I);
      } catch (U) {
        return console.warn(`${t} | Phone template render failed, using inline fallback.`, U), $(Ft(I));
      }
    }
    activateListeners(I) {
      super.activateListeners(I), St(this, I);
    }
    async close(I) {
      return ct(this), super.close(I);
    }
  }
  class ln extends yt {
    constructor(I = null, U = {}) {
      super(U);
      Le(this, "contact");
      this.contact = I;
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "cybercall-messages",
        title: "CyberCall Messages",
        template: f,
        classes: ["cybercall-messages-app"],
        popOut: !0,
        resizable: !0,
        width: 720,
        height: 640
      });
    }
    getData() {
      return T(this.contact);
    }
    async _renderInner(I) {
      try {
        return await super._renderInner(I);
      } catch (U) {
        return console.warn(`${t} | Messages template render failed, using inline fallback.`, U), $(wr(I, d));
      }
    }
    activateListeners(I) {
      super.activateListeners(I), Ie(this, I);
    }
    async close(I) {
      return nt(this), super.close(I);
    }
  }
  function fn() {
    var D;
    return !Xe || !Ae || !Ye ? null : (D = class extends Ye(Ae) {
      constructor(U, W = {}) {
        super(W);
        Le(this, "callData");
        this.callData = Rt(U);
      }
      async _prepareContext(U) {
        return {
          ...await super._prepareContext(U),
          call: this.callData
        };
      }
      async _renderHTML(U, W) {
        try {
          return await super._renderHTML(U, W);
        } catch (he) {
          return console.warn(`${t} | Template render failed, using inline fallback.`, he), rt(vr(this.callData, d));
        }
      }
      _onRender(U, W) {
        var he;
        (he = super._onRender) == null || he.call(this, U, W), Ne(this);
      }
      async close(U) {
        return ot(this), Ve(), super.close(U);
      }
    }, Le(D, "DEFAULT_OPTIONS", {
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
    }), Le(D, "PARTS", {
      main: {
        template: n
      }
    }), D);
  }
  function en() {
    var D;
    return !Xe || !Ae || !Ye ? null : (D = class extends Ye(Ae) {
      async _prepareContext(I) {
        return {
          ...await super._prepareContext(I),
          ...He()
        };
      }
      async _renderHTML(I, U) {
        try {
          return await wt(), await super._renderHTML(I, U);
        } catch (W) {
          return console.warn(`${t} | Composer template render failed, using inline fallback.`, W), rt(ua(I, d));
        }
      }
      _onRender(I, U) {
        var W;
        (W = super._onRender) == null || W.call(this, I, U), le(this);
      }
      async close(I) {
        return _e(this), super.close(I);
      }
    }, Le(D, "DEFAULT_OPTIONS", {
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
    }), Le(D, "PARTS", {
      main: {
        template: a
      }
    }), D);
  }
  function tn() {
    var D;
    return !Xe || !Ae || !Ye ? null : (D = class extends Ye(Ae) {
      async _prepareContext(I) {
        return {
          ...await super._prepareContext(I),
          ...Ke()
        };
      }
      async _renderHTML(I, U) {
        try {
          return await super._renderHTML(I, U);
        } catch (W) {
          return console.warn(`${t} | Contacts template render failed, using inline fallback.`, W), rt(Cr(I, d));
        }
      }
      _onRender(I, U) {
        var W;
        (W = super._onRender) == null || W.call(this, I, U), ke(this);
      }
      async close(I) {
        return Ue(this), super.close(I);
      }
    }, Le(D, "DEFAULT_OPTIONS", {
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
    }), Le(D, "PARTS", {
      main: {
        template: s
      }
    }), D);
  }
  function lt() {
    var D;
    return !Xe || !Ae || !Ye ? null : (D = class extends Ye(Ae) {
      constructor(U = "calls", W = null, he = {}) {
        super(he);
        Le(this, "mode");
        Le(this, "contact");
        Le(this, "callData", null);
        this.mode = U, this.contact = W;
      }
      async _prepareContext(U) {
        return {
          ...await super._prepareContext(U),
          ...me(this.mode, this.contact, this.callData)
        };
      }
      async _renderHTML(U, W) {
        try {
          return await wt(), await super._renderHTML(U, W);
        } catch (he) {
          return console.warn(`${t} | Phone template render failed, using inline fallback.`, he), rt(Ft(U));
        }
      }
      _onRender(U, W) {
        var he;
        (he = super._onRender) == null || he.call(this, U, W), St(this);
      }
      async close(U) {
        return ct(this), super.close(U);
      }
    }, Le(D, "DEFAULT_OPTIONS", {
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
    }), Le(D, "PARTS", {
      main: {
        template: l
      }
    }), D);
  }
  function Tt() {
    var D;
    return !Xe || !Ae || !Ye ? null : (D = class extends Ye(Ae) {
      constructor(U = null, W = {}) {
        super(W);
        Le(this, "contact");
        this.contact = U;
      }
      async _prepareContext(U) {
        return {
          ...await super._prepareContext(U),
          ...T(this.contact)
        };
      }
      async _renderHTML(U, W) {
        try {
          return await super._renderHTML(U, W);
        } catch (he) {
          return console.warn(`${t} | Messages template render failed, using inline fallback.`, he), rt(wr(U, d));
        }
      }
      _onRender(U, W) {
        var he;
        (he = super._onRender) == null || he.call(this, U, W), Ie(this);
      }
      async close(U) {
        return nt(this), super.close(U);
      }
    }, Le(D, "DEFAULT_OPTIONS", {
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
    }), Le(D, "PARTS", {
      main: {
        template: f
      }
    }), D);
  }
  return {
    CyberCallApplication: fn() ?? Qt,
    CyberCallComposer: en() ?? _t,
    CyberCallContacts: tn() ?? Xt,
    CyberCallMessages: Tt() ?? ln,
    CyberCallPhone: lt() ?? cn
  };
}
const w = "cybercall", vt = `module.${w}`, ai = `modules/${w}/templates/cybercall.hbs`, si = `modules/${w}/templates/cybercall-composer.hbs`, ii = `modules/${w}/templates/cybercall-contacts.hbs`, oi = `modules/${w}/templates/cybercall-messages.hbs`, ci = `modules/${w}/templates/cybercall-phone.hbs`, li = `modules/${w}/templates/ringtone-settings.hbs`, Ct = "phoneMessage", Ea = 3, Or = {
  "": "Silent",
  [`modules/${w}/audio/Ringtone1.ogg`]: "Ringtone 1",
  [`modules/${w}/audio/Ringtone2.ogg`]: "Ringtone 2",
  [`modules/${w}/audio/Ringtone3.ogg`]: "Ringtone 3"
}, $a = `modules/${w}/audio/Ringtone1.ogg`;
function Kn(e) {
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
function fi(e, t) {
  var n;
  for (const a of ["cybercall", "holosuite-core"])
    try {
      const s = ((n = e == null ? void 0 : e.getBranding) == null ? void 0 : n.call(e, a)) ?? {}, f = Kn(s.logo) || Kn(s.iconImage);
      if (f) return { image: f, icon: "" };
      if (typeof s.icon == "string" && /^fa-[a-z0-9-]+$/.test(s.icon)) return { image: "", icon: s.icon };
    } catch {
    }
  return { image: Kn(t), icon: "" };
}
function Zn(e) {
  var a, s, f;
  let t = "";
  try {
    t = game.settings.get("cybercall", "deviceEmblem") ?? "";
  } catch {
  }
  const n = fi((f = (s = (a = game.modules) == null ? void 0 : a.get) == null ? void 0 : s.call(a, "holosuite-core")) == null ? void 0 : f.api, t);
  e.querySelectorAll(".cybercall-hardware-emblem").forEach((l) => {
    const d = n.image || n.icon;
    if ((l.dataset.cybercallEmblem ?? "") !== d) {
      if (l.dataset.cybercallEmblem = d, l.replaceChildren(), l.classList.toggle("cybercall-custom-emblem", !!d), n.image) {
        const g = document.createElement("img");
        g.alt = "", g.src = n.image, g.addEventListener("error", () => {
          g.parentElement === l && (l.replaceChildren(), l.classList.remove("cybercall-custom-emblem"));
        }, { once: !0 }), l.append(g);
      } else if (n.icon) {
        const g = document.createElement("i");
        g.className = `fa-solid ${n.icon}`, l.append(g);
      }
    }
  });
}
function Qn() {
  return String(game.settings.get(w, "phoneNumberFormat") ?? "").trim();
}
function nr(e) {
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
function di(e) {
  if (!e) return !0;
  const t = nr(e), n = (t == null ? void 0 : t.filter((a) => a.pattern).length) ?? 0;
  return t !== null && n > 0 && n <= 32;
}
function ga(e, t) {
  if (!t) return e;
  const n = nr(t);
  if (!n) return e;
  let a = "", s = "", f = 0, l = 0;
  for (let d = 0; d < n.length; d++) {
    const g = n[d];
    if (g.literal !== void 0) {
      s += g.literal;
      const m = n.slice(d + 1).some((p) => p.pattern);
      e.startsWith(g.literal, f) && (!m || e.length - f > g.literal.length) && (f += g.literal.length);
      continue;
    }
    for (; f < e.length && !g.pattern.test(e[f]); ) f++;
    if (f >= e.length) break;
    a += s + e[f++], s = "", l++;
  }
  return l && l === n.filter((d) => d.pattern).length && (a += s), l ? a : "";
}
function gi(e, t) {
  if (!t) return !0;
  const n = nr(t);
  if (!n) return !1;
  const a = n.map((s) => {
    var f;
    return ((f = s.pattern) == null ? void 0 : f.source) ?? s.literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }).join("");
  return new RegExp(`^${a}$`).test(e);
}
function _a(e) {
  e.querySelectorAll('[data-cybercall-contacts-form] input[name="number"]').forEach((t) => {
    const n = Qn(), a = nr(n), s = a == null ? void 0 : a.some((f) => {
      var l;
      return (l = f.pattern) == null ? void 0 : l.test("A");
    });
    t.type = s ? "text" : "tel", t.inputMode = s ? "text" : n ? "numeric" : "tel", t.placeholder = n || "Phone number", t.title = n ? `Format: ${n} (# = digit, A = letter, * = letter or digit)` : "Phone number", n ? t.maxLength = (a == null ? void 0 : a.reduce((f, l) => {
      var d;
      return f + (((d = l.literal) == null ? void 0 : d.length) ?? 1);
    }, 0)) ?? n.length : t.removeAttribute("maxlength"), t.setCustomValidity(""), !t.dataset.cybercallNumberBound && (t.dataset.cybercallNumberBound = "true", t.addEventListener("input", () => {
      const f = Qn();
      if (f) {
        const l = t.selectionStart ?? t.value.length, d = ga(t.value.slice(0, l), f);
        t.value = ga(t.value, f);
        const g = Math.min(d.length, t.value.length);
        t.setSelectionRange(g, g);
      }
      t.setCustomValidity("");
    }));
  });
}
const mi = ti();
function Ta(e) {
  var n;
  const t = ((n = e.split("/").pop()) == null ? void 0 : n.replace(/\.[^.]+$/, "")) ?? "Custom ringtone";
  try {
    return decodeURIComponent(t);
  } catch {
    return t;
  }
}
function Wt(e) {
  if (!Array.isArray(e)) return [];
  const t = /* @__PURE__ */ new Set();
  return e.flatMap((n) => {
    const a = String((n == null ? void 0 : n.path) ?? "").trim();
    return !a || t.has(a) ? [] : (t.add(a), [{ label: String((n == null ? void 0 : n.label) ?? "").trim() || Ta(a), path: a }]);
  });
}
function rr() {
  var n, a, s, f, l, d, g, m, p;
  const e = globalThis.foundry;
  return [
    typeof FilePicker < "u" ? FilePicker : null,
    globalThis.FilePicker,
    (s = (a = (n = e == null ? void 0 : e.applications) == null ? void 0 : n.apps) == null ? void 0 : a.FilePicker) == null ? void 0 : s.implementation,
    (l = (f = e == null ? void 0 : e.applications) == null ? void 0 : f.apps) == null ? void 0 : l.FilePicker,
    (g = (d = e == null ? void 0 : e.applications) == null ? void 0 : d.api) == null ? void 0 : g.FilePicker,
    (p = (m = e == null ? void 0 : e.appv1) == null ? void 0 : m.api) == null ? void 0 : p.FilePicker
  ].find((b) => typeof b == "function") ?? null;
}
function pi(e, t) {
  var a;
  const n = t instanceof HTMLElement ? t : (t == null ? void 0 : t[0]) ?? ((a = e.element) == null ? void 0 : a[0]) ?? e.element ?? null;
  return n instanceof HTMLElement ? n : null;
}
function yi(e) {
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
class Ua extends mi {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "cybercall-ringtone-settings",
      title: "CyberCall Ringtones",
      template: li,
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
      ringtones: Wt(game.settings.get(w, "customRingtones"))
    };
  }
  activateListeners(t) {
    var s;
    super.activateListeners(t);
    const n = pi(this, t), a = n == null ? void 0 : n.querySelector("[data-ringtone-list]");
    !n || !a || ((s = n.querySelector("[data-ringtone-add]")) == null || s.addEventListener("click", () => {
      var l;
      const f = yi(a.querySelectorAll("[data-ringtone-row]").length);
      (l = a.querySelector("[data-ringtone-empty]")) == null || l.before(f);
    }), n.addEventListener("click", (f) => {
      var T, F, Z, S, k, R;
      const l = f.target, d = (T = l == null ? void 0 : l.closest) == null ? void 0 : T.call(l, "[data-ringtone-remove]");
      if (d) {
        (F = d.closest("[data-ringtone-row]")) == null || F.remove();
        return;
      }
      const g = (Z = l == null ? void 0 : l.closest) == null ? void 0 : Z.call(l, "[data-ringtone-browse]");
      if (!g) return;
      const m = g.closest("[data-ringtone-row]"), p = m == null ? void 0 : m.querySelector("[data-ringtone-path]"), b = rr();
      if (!p || !b) {
        (k = (S = ui.notifications) == null ? void 0 : S.warn) == null || k.call(S, "Foundry FilePicker is unavailable.");
        return;
      }
      const _ = new b({
        type: "audio",
        current: p.value,
        callback: (H) => {
          p.value = H;
          const oe = m == null ? void 0 : m.querySelector("[data-ringtone-label]");
          oe && !oe.value.trim() && (oe.value = Ta(H));
        }
      });
      typeof _.browse == "function" ? _.browse() : (R = _.render) == null || R.call(_, !0);
    }));
  }
  async _updateObject(t) {
    var s, f;
    const a = [...t.currentTarget.querySelectorAll("[data-ringtone-row]")].map((l) => {
      var d, g;
      return {
        label: ((d = l.querySelector("[data-ringtone-label]")) == null ? void 0 : d.value) ?? "",
        path: ((g = l.querySelector("[data-ringtone-path]")) == null ? void 0 : g.value) ?? ""
      };
    });
    await game.settings.set(w, "customRingtones", Wt(a)), (f = (s = ui.notifications) == null ? void 0 : s.info) == null || f.call(s, "CyberCall ringtones saved.");
  }
}
function bi(e, t) {
  var f, l;
  const n = t.querySelector('[name="phoneNumberFormat"]'), a = t.querySelector('[name="deviceEmblem"]'), s = e.querySelector("[data-cybercall-configuration-status]");
  (f = e.querySelector("[data-cybercall-emblem-browse]")) == null || f.addEventListener("click", () => {
    var m, p;
    if (!((m = game.user) != null && m.isGM)) return;
    const d = rr();
    if (!a || !d) return;
    const g = new d({
      type: "image",
      current: a.value,
      callback: (b) => {
        a.value = b, a.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    });
    typeof g.browse == "function" ? g.browse() : (p = g.render) == null || p.call(g, !0);
  }), (l = e.querySelector("[data-cybercall-save-configuration]")) == null || l.addEventListener("click", async () => {
    var m;
    if (!((m = game.user) != null && m.isGM) || !n || !a) return;
    const d = n.value.trim();
    if (!di(d)) {
      n.setCustomValidity("Use # for digits, A for letters, or * for letters or digits (maximum 32 placeholders). Other printable characters are fixed text. Escape a literal placeholder with a backslash."), n.reportValidity();
      return;
    }
    const g = a.value.trim();
    if (g && !Kn(g)) {
      a.setCustomValidity("Choose a PNG, WebP, SVG, JPEG, GIF, or AVIF image."), a.reportValidity();
      return;
    }
    await game.settings.set(w, "phoneNumberFormat", d), await game.settings.set(w, "deviceEmblem", g), s && (s.textContent = "Configuration saved.");
  });
  for (const d of [n, a])
    d == null || d.addEventListener("input", () => {
      d.setCustomValidity(""), s && (s.textContent = "");
    });
}
function ar(e) {
  if (!e) return;
  if (hi(e), e.querySelector(":scope > .cybercall-hardware")) {
    Zn(e);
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
    <span class="cybercall-hardware-light cybercall-hardware-light-br"></span>`, e.append(t), Zn(e);
}
function hi(e) {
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
    for (const [a, s, f, l] of [
      ["toggle", '[data-action="toggleControls"], [data-action="toggle-controls"]', "Toggle Controls", "fa-ellipsis-vertical"],
      ["close", '[data-action="close"], .close', "Close Window", "fa-xmark"]
    ]) {
      const d = t.querySelector(s);
      if (!d || d.hidden || d.classList.contains("hidden")) continue;
      const g = document.createElement("button");
      g.type = "button", g.dataset.cybercallWindowAction = a, a === "toggle" && (g.classList.add("header-control"), g.dataset.action = "toggleControls"), g.setAttribute("aria-label", f), g.title = f, g.innerHTML = `<i class="fa-solid ${l}" aria-hidden="true"></i>`, g.addEventListener("click", (m) => {
        if (m.preventDefault(), a === "toggle") {
          const p = e.querySelector(":scope > .controls-dropdown");
          if (p) {
            const b = e.getBoundingClientRect(), _ = g.getBoundingClientRect();
            p.style.top = `${(_.bottom - b.top) / (b.height / e.offsetHeight) + 4}px`, p.style.right = `${(b.right - _.right) / (b.width / e.offsetWidth)}px`;
          }
          return;
        }
        m.stopPropagation(), d.click();
      }), n.append(g);
    }
}
function Mr(e) {
  var g, m;
  const t = new FormData(e), n = (g = game.actors) == null ? void 0 : g.get(t.get("actorId")), a = String(t.get("image") ?? "").trim() || (n == null ? void 0 : n.img) || "", s = String(t.get("callerName") ?? "").trim() || (n == null ? void 0 : n.name) || "UNKNOWN CALLER", f = t.getAll("targetUserIds").map((p) => String(p)).filter(Boolean), l = new Map((((m = game.users) == null ? void 0 : m.contents) ?? []).map((p) => [p.id, p])), d = f.map((p) => pt(l.get(p)) || p);
  return Rt({
    callerName: s,
    subtitle: String(t.get("subtitle") ?? "").trim(),
    image: a,
    message: String(t.get("message") ?? "").trim(),
    signal: t.get("signal"),
    variant: String(t.get("variant") ?? et.variant),
    fullscreen: t.get("fullscreen") === "on",
    ringing: t.get("ringing") === "on",
    targetUserIds: f,
    targetUserNames: d
  });
}
function jn(e) {
  const t = Mr(e), n = e.querySelector("[data-cybercall-signal-output]");
  n && (n.textContent = `${t.signal}%`);
  const a = e.querySelector("[data-cybercall-live-preview]"), s = a == null ? void 0 : a.querySelector(".cybercall-panel");
  if (!s) return;
  a.classList.toggle("cybercall-preview-wide", t.fullscreen), ar(a);
  for (const m of ["standard", "emergency", "corrupted"])
    s.classList.toggle(`cybercall-${m}`, t.variant === m);
  s.classList.toggle("cybercall-broadcast", t.fullscreen), s.classList.toggle("cybercall-ringing-panel", t.ringing), s.style.setProperty("--cybercall-signal", `${t.signal}%`), s.dataset.cybercallSignalQuality = t.signalQuality, s.style.setProperty("--cybercall-glitch-shift", `${t.glitchShift}px`), s.style.setProperty("--cybercall-glitch-interval", `${t.glitchInterval}s`), s.querySelector("[data-cybercall-preview-name]").textContent = t.callerName;
  const f = s.querySelector("[data-cybercall-preview-subtitle]");
  f && (f.textContent = t.subtitle), s.querySelector("[data-cybercall-preview-message]").textContent = t.message, s.querySelector("[data-cybercall-preview-signal]").textContent = `${t.signal}%`;
  const l = s.querySelector("[data-cybercall-preview-status]");
  l.querySelector("span").textContent = t.kicker, l.querySelector("i").className = `fa-solid ${t.isEmergency ? "fa-triangle-exclamation" : "fa-satellite-dish"}`;
  const d = s.querySelector("[data-cybercall-preview-portrait]"), g = d.querySelector("img");
  if (t.image) {
    const m = g ?? document.createElement("img");
    m.getAttribute("src") !== t.image && m.setAttribute("src", t.image), m.alt = t.callerName, g || d.replaceChildren(m);
  } else {
    const m = d.querySelector(".cybercall-initials") ?? document.createElement("span");
    m.className = "cybercall-initials", m.textContent = t.initials, m.parentNode !== d && d.replaceChildren(m);
  }
}
function Lr() {
  var n, a;
  const e = ((n = game.user) == null ? void 0 : n.getFlag(w, "messageSound")) ?? {}, t = (a = game.user) != null && a.isGM || game.settings.get(w, "shareMessageSounds") !== !1 ? Wt(game.settings.get(w, "customMessageSounds")) : [];
  return Wt([
    ...e.path ? [{ label: e.label || "My uploaded sound", path: e.path }] : [],
    ...t
  ]);
}
function Pa() {
  var t, n;
  const e = (n = (t = game.user) == null ? void 0 : t.getFlag(w, "messageSound")) == null ? void 0 : n.selected;
  return Lr().some((a) => a.path === e) ? e : "";
}
function xi() {
  const e = Pa();
  return [
    { value: "", label: "Built-in notification tone", selected: !e },
    ...Lr().map(({ path: t, label: n }) => ({ value: t, label: n, selected: t === e }))
  ];
}
async function vi(e) {
  if (e && !Lr().some((n) => n.path === e)) return;
  const t = game.user.getFlag(w, "messageSound") ?? {};
  await game.user.setFlag(w, "messageSound", { ...t, selected: e });
}
class Ci extends Ua {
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
      shareSounds: game.settings.get(w, "shareMessageSounds") !== !1,
      ringtones: Wt(game.settings.get(w, "customMessageSounds"))
    };
  }
  async _updateObject(t) {
    var s, f, l, d;
    if (!((s = game.user) != null && s.isGM)) return;
    const n = t.currentTarget, a = [...n.querySelectorAll("[data-ringtone-row]")].map((g) => {
      var m, p;
      return {
        label: ((m = g.querySelector("[data-ringtone-label]")) == null ? void 0 : m.value) ?? "",
        path: ((p = g.querySelector("[data-ringtone-path]")) == null ? void 0 : p.value) ?? ""
      };
    });
    await game.settings.set(w, "customMessageSounds", Wt(a)), await game.settings.set(w, "shareMessageSounds", ((f = n.querySelector("[data-share-message-sounds]")) == null ? void 0 : f.checked) === !0), (d = (l = ui.notifications) == null ? void 0 : l.info) == null || d.call(l, "CyberCall notification sound library saved.");
  }
}
function Ga(e) {
  var n;
  if ((n = foundry == null ? void 0 : foundry.utils) != null && n.escapeHTML) return foundry.utils.escapeHTML(String(e));
  const t = document.createElement("div");
  return t.innerText = String(e), t.innerHTML;
}
function Te(e, t = "") {
  return String(e ?? t).trim();
}
function gn(e) {
  return [...new Set(e.map((t) => Te(t)).filter(Boolean))];
}
function wi() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function Ra(e) {
  const t = Te(e, "cybercall");
  let n = 0;
  for (let a = 0; a < t.length; a += 1)
    n = (n << 5) - n + t.charCodeAt(a) | 0;
  return `tone-${Math.abs(n) % 8 + 1}`;
}
function ma(e, t) {
  return ["direct", ...[e, t].sort()].join(":");
}
function Ba(e, t) {
  var s;
  const n = t == null ? void 0 : t.id;
  if (!n || e.senderUserId !== n && !e.recipientUserIds.includes(n)) return !1;
  const a = tt(t);
  return (((s = e.participantActorIds) == null ? void 0 : s[n]) ?? "") === a;
}
function Si() {
  return `msg-${wn()}`;
}
function Ii(e = wn()) {
  return `group:${Te(e)}`;
}
function Ln(e, t = ((a) => (a = game == null ? void 0 : game.user) == null ? void 0 : a.id)(), n = {}) {
  const s = Fe(e), f = (m) => {
    var b, _, T;
    const p = ((b = n.participantActorIds) == null ? void 0 : b[m]) ?? tt((T = (_ = game == null ? void 0 : game.users) == null ? void 0 : _.get) == null ? void 0 : T.call(_, m));
    return p ? `actor:${m}:${p}` : `user:${Te(m, "unknown")}`;
  }, l = Te(n.senderNumber) || Te(n.senderActorId), d = l ? `contact:${l}` : f(t);
  if (e != null && e.userId)
    return ma(d, f(e.userId));
  const g = s.number || s.actorId || s.id || s.name;
  return ma(d, `contact:${g}`);
}
function Lt(e = {}) {
  var t;
  return {
    id: Te(e.id) || Si(),
    threadId: Te(e.threadId) || Ln({ number: ((t = e.recipientNumbers) == null ? void 0 : t[0]) ?? e.senderNumber }),
    senderUserId: Te(e.senderUserId),
    senderActorId: Te(e.senderActorId),
    senderName: Te(e.senderName, "Unknown Sender"),
    senderNumber: Te(e.senderNumber),
    senderImage: Te(e.senderImage),
    recipientUserIds: gn(e.recipientUserIds ?? []),
    recipientActorIds: gn(e.recipientActorIds ?? []),
    ...e.participantActorIds && typeof e.participantActorIds == "object" && !Array.isArray(e.participantActorIds) ? { participantActorIds: Object.fromEntries(Object.entries(e.participantActorIds).filter(([, n]) => typeof n == "string")) } : {},
    recipientNumbers: gn(e.recipientNumbers ?? []),
    contactName: Te(e.contactName),
    contactImage: Te(e.contactImage),
    contactUserId: Te(e.contactUserId),
    contactManagedByGM: e.contactManagedByGM === !0,
    contactIsNpc: e.contactIsNpc === !0,
    body: Te(e.body),
    messageType: Te(e.messageType, "text") || "text",
    eventType: Te(e.eventType),
    conversationType: Te(e.conversationType, e.groupId ? "group" : "direct") || "direct",
    groupId: Te(e.groupId),
    groupName: Te(e.groupName),
    groupMemberUserIds: gn(e.groupMemberUserIds ?? []),
    groupMemberNames: gn(e.groupMemberNames ?? []),
    groupNpcMembers: Array.isArray(e.groupNpcMembers) ? e.groupNpcMembers.map((n) => ({
      actorId: Te(n == null ? void 0 : n.actorId),
      name: Te(n == null ? void 0 : n.name),
      number: Te(n == null ? void 0 : n.number)
    })).filter((n) => n.actorId && n.name) : [],
    createdAt: Te(e.createdAt) || wi(),
    chatMessageId: Te(e.chatMessageId),
    schemaVersion: Number(e.schemaVersion ?? Ea)
  };
}
function Oa(e, t = [], n = "", a = {}) {
  const s = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map();
  for (const d of t) {
    const g = Fe(d), m = { ...g, userId: d == null ? void 0 : d.userId, userIds: (d == null ? void 0 : d.userIds) ?? g.userIds };
    g.number && s.set(g.number, m), d != null && d.userId && f.set(String(d.userId), m);
  }
  const l = /* @__PURE__ */ new Map();
  for (const d of e.map(Lt).filter((g) => g.body)) {
    const g = l.get(d.threadId) ?? [];
    g.push(d), l.set(d.threadId, g);
  }
  return [...l.entries()].map(([d, g]) => {
    var wt, Ft, rt, St, Qt, _t, Xt, cn, ln, fn, en, tn, lt, Tt, qt, bt, Ut, It, D, ne;
    const m = g.sort((I, U) => I.createdAt.localeCompare(U.createdAt)), p = m[m.length - 1] ?? null, b = [...m].reverse().find((I) => I.conversationType === "group" || I.groupId), _ = !!b, T = (b == null ? void 0 : b.groupId) || (_ ? d.replace(/^group:/, "") : ""), F = (b == null ? void 0 : b.groupName) || (_ ? "Group Chat" : ""), Z = (b == null ? void 0 : b.groupNpcMembers) ?? [], S = Z.length ? b.groupMemberUserIds : b ? gn([b.senderUserId, ...b.recipientUserIds]) : [], k = S.length + Z.length, R = (b == null ? void 0 : b.groupMemberNames) ?? [], H = R.length ? R : S.map((I) => {
      var U, W;
      return pt((W = (U = game.users) == null ? void 0 : U.get) == null ? void 0 : W.call(U, I));
    }).filter(Boolean), oe = (p == null ? void 0 : p.senderUserId) === ((wt = game == null ? void 0 : game.user) == null ? void 0 : wt.id) ? (Ft = p == null ? void 0 : p.recipientUserIds) == null ? void 0 : Ft.find((I) => {
      var U;
      return I !== ((U = game == null ? void 0 : game.user) == null ? void 0 : U.id);
    }) : p == null ? void 0 : p.senderUserId, be = (I) => {
      var jt, ht, Vt, Pt, Kt;
      const U = f.get(I), W = (jt = p == null ? void 0 : p.participantActorIds) == null ? void 0 : jt[I];
      if (!W || W === tt((Vt = (ht = game.users) == null ? void 0 : ht.get) == null ? void 0 : Vt.call(ht, I))) return U;
      const he = (Kt = (Pt = game.actors) == null ? void 0 : Pt.get) == null ? void 0 : Kt.call(Pt, W), ft = m.find((ut) => ut.senderUserId === I && ut.messageType === "text" && !ut.senderNumber), at = m.find((ut) => ut.contactUserId === I && !ut.contactIsNpc), un = (he == null ? void 0 : he.name) || (ft == null ? void 0 : ft.senderName) || (at == null ? void 0 : at.contactName) || "Previous character";
      return Fe({
        ...U,
        id: `user-${I}-${W}`,
        userId: I,
        userIds: [I],
        name: un,
        image: (ft == null ? void 0 : ft.senderImage) || (he == null ? void 0 : he.img) || (at == null ? void 0 : at.contactImage) || ""
      });
    }, ee = (p == null ? void 0 : p.senderUserId) === ((rt = game == null ? void 0 : game.user) == null ? void 0 : rt.id) ? ((St = p == null ? void 0 : p.recipientNumbers) == null ? void 0 : St[0]) || "" : (p == null ? void 0 : p.senderNumber) || ((Qt = p == null ? void 0 : p.recipientNumbers) == null ? void 0 : Qt[0]) || "", $e = p != null && p.contactName && !(p != null && p.contactUserId) && (p.contactIsNpc || p.contactManagedByGM) ? {
      id: `contact-${((_t = p.recipientNumbers) == null ? void 0 : _t[0]) || p.senderNumber || d}`,
      name: p.contactName,
      number: ((Xt = p.recipientNumbers) == null ? void 0 : Xt[0]) || p.senderNumber || "",
      image: p.contactImage || "",
      actorId: ((cn = p.recipientActorIds) == null ? void 0 : cn[0]) ?? p.senderActorId ?? "",
      userId: "",
      userIds: [],
      managedByGM: !0,
      isNpc: !0,
      initials: At(p.contactName)
    } : null, Ge = (p == null ? void 0 : p.senderUserId) !== ((ln = game == null ? void 0 : game.user) == null ? void 0 : ln.id) && (p != null && p.senderNumber) && (p != null && p.contactName) ? {
      id: `contact-${p.senderNumber || d}`,
      name: p.contactName,
      number: p.senderNumber,
      image: p.contactImage || "",
      actorId: p.senderActorId ?? "",
      userId: "",
      userIds: [],
      managedByGM: !0,
      isNpc: !0,
      initials: At(p.contactName)
    } : null, Ne = _ ? null : [...m].reverse().find(
      (I) => {
        var U, W, he;
        return ((he = (W = (U = game.users) == null ? void 0 : U.get) == null ? void 0 : W.call(U, I.senderUserId)) == null ? void 0 : he.isGM) === !0 && I.contactIsNpc && I.senderNumber && I.senderName === I.contactName && I.contactUserId;
      }
    ), le = Ne ? Fe({
      id: `contact-${Ne.senderNumber}`,
      name: Ne.senderName,
      number: Ne.senderNumber,
      image: Ne.senderImage,
      actorId: Ne.senderActorId,
      managedByGM: !0,
      isNpc: !0
    }) : null, Ie = (_ ? {
      id: `group-${T || d}`,
      name: F,
      number: `${k} member${k === 1 ? "" : "s"}`,
      image: "",
      actorId: "",
      userId: "",
      userIds: S.filter((I) => {
        var U;
        return I !== ((U = game == null ? void 0 : game.user) == null ? void 0 : U.id);
      }),
      managedByGM: !1,
      isNpc: !1,
      isGroup: !0,
      initials: At(F)
    } : null) ?? $e ?? le ?? Ge ?? be(oe) ?? s.get(ee) ?? {
      id: `contact-${ee || d}`,
      name: (p == null ? void 0 : p.contactName) || ((p == null ? void 0 : p.senderUserId) === ((fn = game == null ? void 0 : game.user) == null ? void 0 : fn.id) ? ee || "Unknown Contact" : (p == null ? void 0 : p.senderName) || ee || "Unknown Contact"),
      number: ee,
      image: (p == null ? void 0 : p.contactImage) || "",
      actorId: ((en = p == null ? void 0 : p.recipientActorIds) == null ? void 0 : en[0]) ?? "",
      userId: "",
      userIds: [],
      managedByGM: !!(p != null && p.contactName || (tn = p == null ? void 0 : p.recipientActorIds) != null && tn[0]),
      isNpc: !!(p != null && p.contactName || (lt = p == null ? void 0 : p.recipientActorIds) != null && lt[0]),
      initials: At((p == null ? void 0 : p.contactName) || (p == null ? void 0 : p.senderName) || ee)
    }, Ve = _ ? null : [...m].reverse().find(
      (I) => I.senderUserId === oe && I.senderImage
    ), ot = _ ? null : [...m].reverse().find((I) => {
      var W, he;
      const U = (he = (W = game.users) == null ? void 0 : W.get) == null ? void 0 : he.call(W, I.senderUserId);
      return I.senderUserId && (U == null ? void 0 : U.isGM) !== !0 && !I.contactUserId && !!I.contactName && (I.contactIsNpc || I.contactManagedByGM);
    }) ?? null, _e = ((Tt = game == null ? void 0 : game.user) == null ? void 0 : Tt.isGM) === !0 ? ot : null, Ue = ((qt = game == null ? void 0 : game.user) == null ? void 0 : qt.isGM) === !0 ? Ne == null ? void 0 : Ne.contactUserId : "", nt = be(Ue), ct = _e || Ue ? `Replying as: ${Ie.name}` : "", Ae = _e ? be(_e.senderUserId) : null, Ye = (_e == null ? void 0 : _e.senderName) || (Ae == null ? void 0 : Ae.name) || (nt == null ? void 0 : nt.name) || (Ue ? pt((Ut = (bt = game.users) == null ? void 0 : bt.get) == null ? void 0 : Ut.call(bt, Ue)) : "") || Ie.name || (p == null ? void 0 : p.senderName) || "Unknown Contact", yt = _e ? (Ae == null ? void 0 : Ae.number) || `@${_e.senderName}` : Ie.number || (p == null ? void 0 : p.senderNumber) || "", Xe = !_ && ((It = game == null ? void 0 : game.user) != null && It.isGM) ? (_e == null ? void 0 : _e.senderUserId) || Ue : "", Ke = Xe ? At(Ye) : Ie.initials || At(Ie.name || (p == null ? void 0 : p.senderName)), He = Xe ? (_e == null ? void 0 : _e.senderImage) || (Ae == null ? void 0 : Ae.image) || (nt == null ? void 0 : nt.image) || On((ne = (D = game.users) == null ? void 0 : D.get) == null ? void 0 : ne.call(D, Xe)) || "" : (_e == null ? void 0 : _e.senderImage) || (Ae == null ? void 0 : Ae.image) || (Ve == null ? void 0 : Ve.senderImage) || Ie.image || "", me = a[d] ?? "", qe = m.filter(
      (I) => {
        var U;
        return I.senderUserId !== ((U = game == null ? void 0 : game.user) == null ? void 0 : U.id) && I.createdAt > me;
      }
    );
    return {
      id: d,
      title: Ye,
      subtitle: /^NPC:/i.test(yt) ? "Direct message" : yt,
      initials: Ke,
      image: He,
      avatarTone: Ra(_ ? T || d : Xe || Ie.userId || Ie.number || d),
      routeLabel: ct,
      hasRouteLabel: !!ct,
      isNpcRouted: !!(ot || Ne),
      contact: Ie,
      messages: m.map((I) => {
        var U;
        return {
          ...I,
          isMine: I.senderUserId === ((U = game == null ? void 0 : game.user) == null ? void 0 : U.id),
          isEvent: I.messageType !== "text"
        };
      }),
      lastMessage: p,
      lastPreview: (p == null ? void 0 : p.body) ?? "",
      updatedAt: (p == null ? void 0 : p.createdAt) ?? "",
      unread: qe.length > 0,
      unreadCount: qe.length,
      active: d === n,
      isGroup: _,
      groupId: T,
      groupName: F,
      groupMemberUserIds: S,
      groupMemberNames: H,
      groupNpcMembers: Z
    };
  }).sort((d, g) => g.updatedAt.localeCompare(d.updatedAt));
}
const Ai = 100, Ni = /* @__PURE__ */ new Set(["outgoing", "connected", "ended", "missed"]);
function La(e) {
  var n, a;
  const t = ((n = e == null ? void 0 : e.flags) == null ? void 0 : n[w]) ?? ((a = e == null ? void 0 : e.getFlag) == null ? void 0 : a.call(e, w, "message"));
  return (t == null ? void 0 : t.kind) === Ct ? t : t == null ? void 0 : t.message;
}
function kr(e) {
  const t = La(e);
  return (t == null ? void 0 : t.kind) === Ct && t.messageType === "event" && Ni.has(t.eventType);
}
function Mi(e) {
  return e.filter(kr).map((t) => {
    var n;
    return {
      id: t.id,
      time: Date.parse((n = La(t)) == null ? void 0 : n.createdAt) || Number(t.timestamp) || 0
    };
  }).sort((t, n) => n.time - t.time || String(n.id).localeCompare(String(t.id))).slice(Ai).map((t) => t.id);
}
function Ei(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
function $i(e) {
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
function _i(e) {
  throw new Error('Could not dynamically require "' + e + '". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.');
}
var ka = { exports: {} };
const Ti = {}, Ui = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: Ti
}, Symbol.toStringTag, { value: "Module" })), Pi = /* @__PURE__ */ $i(Ui);
(function(e) {
  (function(t) {
    var n = function(i) {
      var c, o = new Float64Array(16);
      if (i) for (c = 0; c < i.length; c++) o[c] = i[c];
      return o;
    }, a = function() {
      throw new Error("no PRNG");
    }, s = new Uint8Array(16), f = new Uint8Array(32);
    f[0] = 9;
    var l = n(), d = n([1]), g = n([56129, 1]), m = n([30883, 4953, 19914, 30187, 55467, 16705, 2637, 112, 59544, 30585, 16505, 36039, 65139, 11119, 27886, 20995]), p = n([61785, 9906, 39828, 60374, 45398, 33411, 5274, 224, 53552, 61171, 33010, 6542, 64743, 22239, 55772, 9222]), b = n([54554, 36645, 11616, 51542, 42930, 38181, 51040, 26924, 56412, 64982, 57905, 49316, 21502, 52590, 14035, 8553]), _ = n([26200, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214]), T = n([41136, 18958, 6951, 50414, 58488, 44335, 6150, 12099, 55207, 15867, 153, 11085, 57099, 20417, 9344, 11139]);
    function F(i, c, o, r) {
      i[c] = o >> 24 & 255, i[c + 1] = o >> 16 & 255, i[c + 2] = o >> 8 & 255, i[c + 3] = o & 255, i[c + 4] = r >> 24 & 255, i[c + 5] = r >> 16 & 255, i[c + 6] = r >> 8 & 255, i[c + 7] = r & 255;
    }
    function Z(i, c, o, r, u) {
      var h, x = 0;
      for (h = 0; h < u; h++) x |= i[c + h] ^ o[r + h];
      return (1 & x - 1 >>> 8) - 1;
    }
    function S(i, c, o, r) {
      return Z(i, c, o, r, 16);
    }
    function k(i, c, o, r) {
      return Z(i, c, o, r, 32);
    }
    function R(i, c, o, r) {
      for (var u = r[0] & 255 | (r[1] & 255) << 8 | (r[2] & 255) << 16 | (r[3] & 255) << 24, h = o[0] & 255 | (o[1] & 255) << 8 | (o[2] & 255) << 16 | (o[3] & 255) << 24, x = o[4] & 255 | (o[5] & 255) << 8 | (o[6] & 255) << 16 | (o[7] & 255) << 24, N = o[8] & 255 | (o[9] & 255) << 8 | (o[10] & 255) << 16 | (o[11] & 255) << 24, G = o[12] & 255 | (o[13] & 255) << 8 | (o[14] & 255) << 16 | (o[15] & 255) << 24, Y = r[4] & 255 | (r[5] & 255) << 8 | (r[6] & 255) << 16 | (r[7] & 255) << 24, O = c[0] & 255 | (c[1] & 255) << 8 | (c[2] & 255) << 16 | (c[3] & 255) << 24, Ce = c[4] & 255 | (c[5] & 255) << 8 | (c[6] & 255) << 16 | (c[7] & 255) << 24, q = c[8] & 255 | (c[9] & 255) << 8 | (c[10] & 255) << 16 | (c[11] & 255) << 24, te = c[12] & 255 | (c[13] & 255) << 8 | (c[14] & 255) << 16 | (c[15] & 255) << 24, re = r[8] & 255 | (r[9] & 255) << 8 | (r[10] & 255) << 16 | (r[11] & 255) << 24, fe = o[16] & 255 | (o[17] & 255) << 8 | (o[18] & 255) << 16 | (o[19] & 255) << 24, ce = o[20] & 255 | (o[21] & 255) << 8 | (o[22] & 255) << 16 | (o[23] & 255) << 24, ae = o[24] & 255 | (o[25] & 255) << 8 | (o[26] & 255) << 16 | (o[27] & 255) << 24, ie = o[28] & 255 | (o[29] & 255) << 8 | (o[30] & 255) << 16 | (o[31] & 255) << 24, se = r[12] & 255 | (r[13] & 255) << 8 | (r[14] & 255) << 16 | (r[15] & 255) << 24, j = u, J = h, L = x, V = N, z = G, B = Y, v = O, C = Ce, E = q, A = te, M = re, P = fe, X = ce, ue = ae, ge = ie, de = se, y, ye = 0; ye < 20; ye += 2)
        y = j + X | 0, z ^= y << 7 | y >>> 25, y = z + j | 0, E ^= y << 9 | y >>> 23, y = E + z | 0, X ^= y << 13 | y >>> 19, y = X + E | 0, j ^= y << 18 | y >>> 14, y = B + J | 0, A ^= y << 7 | y >>> 25, y = A + B | 0, ue ^= y << 9 | y >>> 23, y = ue + A | 0, J ^= y << 13 | y >>> 19, y = J + ue | 0, B ^= y << 18 | y >>> 14, y = M + v | 0, ge ^= y << 7 | y >>> 25, y = ge + M | 0, L ^= y << 9 | y >>> 23, y = L + ge | 0, v ^= y << 13 | y >>> 19, y = v + L | 0, M ^= y << 18 | y >>> 14, y = de + P | 0, V ^= y << 7 | y >>> 25, y = V + de | 0, C ^= y << 9 | y >>> 23, y = C + V | 0, P ^= y << 13 | y >>> 19, y = P + C | 0, de ^= y << 18 | y >>> 14, y = j + V | 0, J ^= y << 7 | y >>> 25, y = J + j | 0, L ^= y << 9 | y >>> 23, y = L + J | 0, V ^= y << 13 | y >>> 19, y = V + L | 0, j ^= y << 18 | y >>> 14, y = B + z | 0, v ^= y << 7 | y >>> 25, y = v + B | 0, C ^= y << 9 | y >>> 23, y = C + v | 0, z ^= y << 13 | y >>> 19, y = z + C | 0, B ^= y << 18 | y >>> 14, y = M + A | 0, P ^= y << 7 | y >>> 25, y = P + M | 0, E ^= y << 9 | y >>> 23, y = E + P | 0, A ^= y << 13 | y >>> 19, y = A + E | 0, M ^= y << 18 | y >>> 14, y = de + ge | 0, X ^= y << 7 | y >>> 25, y = X + de | 0, ue ^= y << 9 | y >>> 23, y = ue + X | 0, ge ^= y << 13 | y >>> 19, y = ge + ue | 0, de ^= y << 18 | y >>> 14;
      j = j + u | 0, J = J + h | 0, L = L + x | 0, V = V + N | 0, z = z + G | 0, B = B + Y | 0, v = v + O | 0, C = C + Ce | 0, E = E + q | 0, A = A + te | 0, M = M + re | 0, P = P + fe | 0, X = X + ce | 0, ue = ue + ae | 0, ge = ge + ie | 0, de = de + se | 0, i[0] = j >>> 0 & 255, i[1] = j >>> 8 & 255, i[2] = j >>> 16 & 255, i[3] = j >>> 24 & 255, i[4] = J >>> 0 & 255, i[5] = J >>> 8 & 255, i[6] = J >>> 16 & 255, i[7] = J >>> 24 & 255, i[8] = L >>> 0 & 255, i[9] = L >>> 8 & 255, i[10] = L >>> 16 & 255, i[11] = L >>> 24 & 255, i[12] = V >>> 0 & 255, i[13] = V >>> 8 & 255, i[14] = V >>> 16 & 255, i[15] = V >>> 24 & 255, i[16] = z >>> 0 & 255, i[17] = z >>> 8 & 255, i[18] = z >>> 16 & 255, i[19] = z >>> 24 & 255, i[20] = B >>> 0 & 255, i[21] = B >>> 8 & 255, i[22] = B >>> 16 & 255, i[23] = B >>> 24 & 255, i[24] = v >>> 0 & 255, i[25] = v >>> 8 & 255, i[26] = v >>> 16 & 255, i[27] = v >>> 24 & 255, i[28] = C >>> 0 & 255, i[29] = C >>> 8 & 255, i[30] = C >>> 16 & 255, i[31] = C >>> 24 & 255, i[32] = E >>> 0 & 255, i[33] = E >>> 8 & 255, i[34] = E >>> 16 & 255, i[35] = E >>> 24 & 255, i[36] = A >>> 0 & 255, i[37] = A >>> 8 & 255, i[38] = A >>> 16 & 255, i[39] = A >>> 24 & 255, i[40] = M >>> 0 & 255, i[41] = M >>> 8 & 255, i[42] = M >>> 16 & 255, i[43] = M >>> 24 & 255, i[44] = P >>> 0 & 255, i[45] = P >>> 8 & 255, i[46] = P >>> 16 & 255, i[47] = P >>> 24 & 255, i[48] = X >>> 0 & 255, i[49] = X >>> 8 & 255, i[50] = X >>> 16 & 255, i[51] = X >>> 24 & 255, i[52] = ue >>> 0 & 255, i[53] = ue >>> 8 & 255, i[54] = ue >>> 16 & 255, i[55] = ue >>> 24 & 255, i[56] = ge >>> 0 & 255, i[57] = ge >>> 8 & 255, i[58] = ge >>> 16 & 255, i[59] = ge >>> 24 & 255, i[60] = de >>> 0 & 255, i[61] = de >>> 8 & 255, i[62] = de >>> 16 & 255, i[63] = de >>> 24 & 255;
    }
    function H(i, c, o, r) {
      for (var u = r[0] & 255 | (r[1] & 255) << 8 | (r[2] & 255) << 16 | (r[3] & 255) << 24, h = o[0] & 255 | (o[1] & 255) << 8 | (o[2] & 255) << 16 | (o[3] & 255) << 24, x = o[4] & 255 | (o[5] & 255) << 8 | (o[6] & 255) << 16 | (o[7] & 255) << 24, N = o[8] & 255 | (o[9] & 255) << 8 | (o[10] & 255) << 16 | (o[11] & 255) << 24, G = o[12] & 255 | (o[13] & 255) << 8 | (o[14] & 255) << 16 | (o[15] & 255) << 24, Y = r[4] & 255 | (r[5] & 255) << 8 | (r[6] & 255) << 16 | (r[7] & 255) << 24, O = c[0] & 255 | (c[1] & 255) << 8 | (c[2] & 255) << 16 | (c[3] & 255) << 24, Ce = c[4] & 255 | (c[5] & 255) << 8 | (c[6] & 255) << 16 | (c[7] & 255) << 24, q = c[8] & 255 | (c[9] & 255) << 8 | (c[10] & 255) << 16 | (c[11] & 255) << 24, te = c[12] & 255 | (c[13] & 255) << 8 | (c[14] & 255) << 16 | (c[15] & 255) << 24, re = r[8] & 255 | (r[9] & 255) << 8 | (r[10] & 255) << 16 | (r[11] & 255) << 24, fe = o[16] & 255 | (o[17] & 255) << 8 | (o[18] & 255) << 16 | (o[19] & 255) << 24, ce = o[20] & 255 | (o[21] & 255) << 8 | (o[22] & 255) << 16 | (o[23] & 255) << 24, ae = o[24] & 255 | (o[25] & 255) << 8 | (o[26] & 255) << 16 | (o[27] & 255) << 24, ie = o[28] & 255 | (o[29] & 255) << 8 | (o[30] & 255) << 16 | (o[31] & 255) << 24, se = r[12] & 255 | (r[13] & 255) << 8 | (r[14] & 255) << 16 | (r[15] & 255) << 24, j = u, J = h, L = x, V = N, z = G, B = Y, v = O, C = Ce, E = q, A = te, M = re, P = fe, X = ce, ue = ae, ge = ie, de = se, y, ye = 0; ye < 20; ye += 2)
        y = j + X | 0, z ^= y << 7 | y >>> 25, y = z + j | 0, E ^= y << 9 | y >>> 23, y = E + z | 0, X ^= y << 13 | y >>> 19, y = X + E | 0, j ^= y << 18 | y >>> 14, y = B + J | 0, A ^= y << 7 | y >>> 25, y = A + B | 0, ue ^= y << 9 | y >>> 23, y = ue + A | 0, J ^= y << 13 | y >>> 19, y = J + ue | 0, B ^= y << 18 | y >>> 14, y = M + v | 0, ge ^= y << 7 | y >>> 25, y = ge + M | 0, L ^= y << 9 | y >>> 23, y = L + ge | 0, v ^= y << 13 | y >>> 19, y = v + L | 0, M ^= y << 18 | y >>> 14, y = de + P | 0, V ^= y << 7 | y >>> 25, y = V + de | 0, C ^= y << 9 | y >>> 23, y = C + V | 0, P ^= y << 13 | y >>> 19, y = P + C | 0, de ^= y << 18 | y >>> 14, y = j + V | 0, J ^= y << 7 | y >>> 25, y = J + j | 0, L ^= y << 9 | y >>> 23, y = L + J | 0, V ^= y << 13 | y >>> 19, y = V + L | 0, j ^= y << 18 | y >>> 14, y = B + z | 0, v ^= y << 7 | y >>> 25, y = v + B | 0, C ^= y << 9 | y >>> 23, y = C + v | 0, z ^= y << 13 | y >>> 19, y = z + C | 0, B ^= y << 18 | y >>> 14, y = M + A | 0, P ^= y << 7 | y >>> 25, y = P + M | 0, E ^= y << 9 | y >>> 23, y = E + P | 0, A ^= y << 13 | y >>> 19, y = A + E | 0, M ^= y << 18 | y >>> 14, y = de + ge | 0, X ^= y << 7 | y >>> 25, y = X + de | 0, ue ^= y << 9 | y >>> 23, y = ue + X | 0, ge ^= y << 13 | y >>> 19, y = ge + ue | 0, de ^= y << 18 | y >>> 14;
      i[0] = j >>> 0 & 255, i[1] = j >>> 8 & 255, i[2] = j >>> 16 & 255, i[3] = j >>> 24 & 255, i[4] = B >>> 0 & 255, i[5] = B >>> 8 & 255, i[6] = B >>> 16 & 255, i[7] = B >>> 24 & 255, i[8] = M >>> 0 & 255, i[9] = M >>> 8 & 255, i[10] = M >>> 16 & 255, i[11] = M >>> 24 & 255, i[12] = de >>> 0 & 255, i[13] = de >>> 8 & 255, i[14] = de >>> 16 & 255, i[15] = de >>> 24 & 255, i[16] = v >>> 0 & 255, i[17] = v >>> 8 & 255, i[18] = v >>> 16 & 255, i[19] = v >>> 24 & 255, i[20] = C >>> 0 & 255, i[21] = C >>> 8 & 255, i[22] = C >>> 16 & 255, i[23] = C >>> 24 & 255, i[24] = E >>> 0 & 255, i[25] = E >>> 8 & 255, i[26] = E >>> 16 & 255, i[27] = E >>> 24 & 255, i[28] = A >>> 0 & 255, i[29] = A >>> 8 & 255, i[30] = A >>> 16 & 255, i[31] = A >>> 24 & 255;
    }
    function oe(i, c, o, r) {
      R(i, c, o, r);
    }
    function be(i, c, o, r) {
      H(i, c, o, r);
    }
    var ee = new Uint8Array([101, 120, 112, 97, 110, 100, 32, 51, 50, 45, 98, 121, 116, 101, 32, 107]);
    function $e(i, c, o, r, u, h, x) {
      var N = new Uint8Array(16), G = new Uint8Array(64), Y, O;
      for (O = 0; O < 16; O++) N[O] = 0;
      for (O = 0; O < 8; O++) N[O] = h[O];
      for (; u >= 64; ) {
        for (oe(G, N, x, ee), O = 0; O < 64; O++) i[c + O] = o[r + O] ^ G[O];
        for (Y = 1, O = 8; O < 16; O++)
          Y = Y + (N[O] & 255) | 0, N[O] = Y & 255, Y >>>= 8;
        u -= 64, c += 64, r += 64;
      }
      if (u > 0)
        for (oe(G, N, x, ee), O = 0; O < u; O++) i[c + O] = o[r + O] ^ G[O];
      return 0;
    }
    function Ge(i, c, o, r, u) {
      var h = new Uint8Array(16), x = new Uint8Array(64), N, G;
      for (G = 0; G < 16; G++) h[G] = 0;
      for (G = 0; G < 8; G++) h[G] = r[G];
      for (; o >= 64; ) {
        for (oe(x, h, u, ee), G = 0; G < 64; G++) i[c + G] = x[G];
        for (N = 1, G = 8; G < 16; G++)
          N = N + (h[G] & 255) | 0, h[G] = N & 255, N >>>= 8;
        o -= 64, c += 64;
      }
      if (o > 0)
        for (oe(x, h, u, ee), G = 0; G < o; G++) i[c + G] = x[G];
      return 0;
    }
    function Ne(i, c, o, r, u) {
      var h = new Uint8Array(32);
      be(h, r, u, ee);
      for (var x = new Uint8Array(8), N = 0; N < 8; N++) x[N] = r[N + 16];
      return Ge(i, c, o, x, h);
    }
    function le(i, c, o, r, u, h, x) {
      var N = new Uint8Array(32);
      be(N, h, x, ee);
      for (var G = new Uint8Array(8), Y = 0; Y < 8; Y++) G[Y] = h[Y + 16];
      return $e(i, c, o, r, u, G, N);
    }
    var ke = function(i) {
      this.buffer = new Uint8Array(16), this.r = new Uint16Array(10), this.h = new Uint16Array(10), this.pad = new Uint16Array(8), this.leftover = 0, this.fin = 0;
      var c, o, r, u, h, x, N, G;
      c = i[0] & 255 | (i[1] & 255) << 8, this.r[0] = c & 8191, o = i[2] & 255 | (i[3] & 255) << 8, this.r[1] = (c >>> 13 | o << 3) & 8191, r = i[4] & 255 | (i[5] & 255) << 8, this.r[2] = (o >>> 10 | r << 6) & 7939, u = i[6] & 255 | (i[7] & 255) << 8, this.r[3] = (r >>> 7 | u << 9) & 8191, h = i[8] & 255 | (i[9] & 255) << 8, this.r[4] = (u >>> 4 | h << 12) & 255, this.r[5] = h >>> 1 & 8190, x = i[10] & 255 | (i[11] & 255) << 8, this.r[6] = (h >>> 14 | x << 2) & 8191, N = i[12] & 255 | (i[13] & 255) << 8, this.r[7] = (x >>> 11 | N << 5) & 8065, G = i[14] & 255 | (i[15] & 255) << 8, this.r[8] = (N >>> 8 | G << 8) & 8191, this.r[9] = G >>> 5 & 127, this.pad[0] = i[16] & 255 | (i[17] & 255) << 8, this.pad[1] = i[18] & 255 | (i[19] & 255) << 8, this.pad[2] = i[20] & 255 | (i[21] & 255) << 8, this.pad[3] = i[22] & 255 | (i[23] & 255) << 8, this.pad[4] = i[24] & 255 | (i[25] & 255) << 8, this.pad[5] = i[26] & 255 | (i[27] & 255) << 8, this.pad[6] = i[28] & 255 | (i[29] & 255) << 8, this.pad[7] = i[30] & 255 | (i[31] & 255) << 8;
    };
    ke.prototype.blocks = function(i, c, o) {
      for (var r = this.fin ? 0 : 2048, u, h, x, N, G, Y, O, Ce, q, te, re, fe, ce, ae, ie, se, j, J, L, V = this.h[0], z = this.h[1], B = this.h[2], v = this.h[3], C = this.h[4], E = this.h[5], A = this.h[6], M = this.h[7], P = this.h[8], X = this.h[9], ue = this.r[0], ge = this.r[1], de = this.r[2], y = this.r[3], ye = this.r[4], we = this.r[5], Se = this.r[6], pe = this.r[7], xe = this.r[8], ve = this.r[9]; o >= 16; )
        u = i[c + 0] & 255 | (i[c + 1] & 255) << 8, V += u & 8191, h = i[c + 2] & 255 | (i[c + 3] & 255) << 8, z += (u >>> 13 | h << 3) & 8191, x = i[c + 4] & 255 | (i[c + 5] & 255) << 8, B += (h >>> 10 | x << 6) & 8191, N = i[c + 6] & 255 | (i[c + 7] & 255) << 8, v += (x >>> 7 | N << 9) & 8191, G = i[c + 8] & 255 | (i[c + 9] & 255) << 8, C += (N >>> 4 | G << 12) & 8191, E += G >>> 1 & 8191, Y = i[c + 10] & 255 | (i[c + 11] & 255) << 8, A += (G >>> 14 | Y << 2) & 8191, O = i[c + 12] & 255 | (i[c + 13] & 255) << 8, M += (Y >>> 11 | O << 5) & 8191, Ce = i[c + 14] & 255 | (i[c + 15] & 255) << 8, P += (O >>> 8 | Ce << 8) & 8191, X += Ce >>> 5 | r, q = 0, te = q, te += V * ue, te += z * (5 * ve), te += B * (5 * xe), te += v * (5 * pe), te += C * (5 * Se), q = te >>> 13, te &= 8191, te += E * (5 * we), te += A * (5 * ye), te += M * (5 * y), te += P * (5 * de), te += X * (5 * ge), q += te >>> 13, te &= 8191, re = q, re += V * ge, re += z * ue, re += B * (5 * ve), re += v * (5 * xe), re += C * (5 * pe), q = re >>> 13, re &= 8191, re += E * (5 * Se), re += A * (5 * we), re += M * (5 * ye), re += P * (5 * y), re += X * (5 * de), q += re >>> 13, re &= 8191, fe = q, fe += V * de, fe += z * ge, fe += B * ue, fe += v * (5 * ve), fe += C * (5 * xe), q = fe >>> 13, fe &= 8191, fe += E * (5 * pe), fe += A * (5 * Se), fe += M * (5 * we), fe += P * (5 * ye), fe += X * (5 * y), q += fe >>> 13, fe &= 8191, ce = q, ce += V * y, ce += z * de, ce += B * ge, ce += v * ue, ce += C * (5 * ve), q = ce >>> 13, ce &= 8191, ce += E * (5 * xe), ce += A * (5 * pe), ce += M * (5 * Se), ce += P * (5 * we), ce += X * (5 * ye), q += ce >>> 13, ce &= 8191, ae = q, ae += V * ye, ae += z * y, ae += B * de, ae += v * ge, ae += C * ue, q = ae >>> 13, ae &= 8191, ae += E * (5 * ve), ae += A * (5 * xe), ae += M * (5 * pe), ae += P * (5 * Se), ae += X * (5 * we), q += ae >>> 13, ae &= 8191, ie = q, ie += V * we, ie += z * ye, ie += B * y, ie += v * de, ie += C * ge, q = ie >>> 13, ie &= 8191, ie += E * ue, ie += A * (5 * ve), ie += M * (5 * xe), ie += P * (5 * pe), ie += X * (5 * Se), q += ie >>> 13, ie &= 8191, se = q, se += V * Se, se += z * we, se += B * ye, se += v * y, se += C * de, q = se >>> 13, se &= 8191, se += E * ge, se += A * ue, se += M * (5 * ve), se += P * (5 * xe), se += X * (5 * pe), q += se >>> 13, se &= 8191, j = q, j += V * pe, j += z * Se, j += B * we, j += v * ye, j += C * y, q = j >>> 13, j &= 8191, j += E * de, j += A * ge, j += M * ue, j += P * (5 * ve), j += X * (5 * xe), q += j >>> 13, j &= 8191, J = q, J += V * xe, J += z * pe, J += B * Se, J += v * we, J += C * ye, q = J >>> 13, J &= 8191, J += E * y, J += A * de, J += M * ge, J += P * ue, J += X * (5 * ve), q += J >>> 13, J &= 8191, L = q, L += V * ve, L += z * xe, L += B * pe, L += v * Se, L += C * we, q = L >>> 13, L &= 8191, L += E * ye, L += A * y, L += M * de, L += P * ge, L += X * ue, q += L >>> 13, L &= 8191, q = (q << 2) + q | 0, q = q + te | 0, te = q & 8191, q = q >>> 13, re += q, V = te, z = re, B = fe, v = ce, C = ae, E = ie, A = se, M = j, P = J, X = L, c += 16, o -= 16;
      this.h[0] = V, this.h[1] = z, this.h[2] = B, this.h[3] = v, this.h[4] = C, this.h[5] = E, this.h[6] = A, this.h[7] = M, this.h[8] = P, this.h[9] = X;
    }, ke.prototype.finish = function(i, c) {
      var o = new Uint16Array(10), r, u, h, x;
      if (this.leftover) {
        for (x = this.leftover, this.buffer[x++] = 1; x < 16; x++) this.buffer[x] = 0;
        this.fin = 1, this.blocks(this.buffer, 0, 16);
      }
      for (r = this.h[1] >>> 13, this.h[1] &= 8191, x = 2; x < 10; x++)
        this.h[x] += r, r = this.h[x] >>> 13, this.h[x] &= 8191;
      for (this.h[0] += r * 5, r = this.h[0] >>> 13, this.h[0] &= 8191, this.h[1] += r, r = this.h[1] >>> 13, this.h[1] &= 8191, this.h[2] += r, o[0] = this.h[0] + 5, r = o[0] >>> 13, o[0] &= 8191, x = 1; x < 10; x++)
        o[x] = this.h[x] + r, r = o[x] >>> 13, o[x] &= 8191;
      for (o[9] -= 8192, u = (r ^ 1) - 1, x = 0; x < 10; x++) o[x] &= u;
      for (u = ~u, x = 0; x < 10; x++) this.h[x] = this.h[x] & u | o[x];
      for (this.h[0] = (this.h[0] | this.h[1] << 13) & 65535, this.h[1] = (this.h[1] >>> 3 | this.h[2] << 10) & 65535, this.h[2] = (this.h[2] >>> 6 | this.h[3] << 7) & 65535, this.h[3] = (this.h[3] >>> 9 | this.h[4] << 4) & 65535, this.h[4] = (this.h[4] >>> 12 | this.h[5] << 1 | this.h[6] << 14) & 65535, this.h[5] = (this.h[6] >>> 2 | this.h[7] << 11) & 65535, this.h[6] = (this.h[7] >>> 5 | this.h[8] << 8) & 65535, this.h[7] = (this.h[8] >>> 8 | this.h[9] << 5) & 65535, h = this.h[0] + this.pad[0], this.h[0] = h & 65535, x = 1; x < 8; x++)
        h = (this.h[x] + this.pad[x] | 0) + (h >>> 16) | 0, this.h[x] = h & 65535;
      i[c + 0] = this.h[0] >>> 0 & 255, i[c + 1] = this.h[0] >>> 8 & 255, i[c + 2] = this.h[1] >>> 0 & 255, i[c + 3] = this.h[1] >>> 8 & 255, i[c + 4] = this.h[2] >>> 0 & 255, i[c + 5] = this.h[2] >>> 8 & 255, i[c + 6] = this.h[3] >>> 0 & 255, i[c + 7] = this.h[3] >>> 8 & 255, i[c + 8] = this.h[4] >>> 0 & 255, i[c + 9] = this.h[4] >>> 8 & 255, i[c + 10] = this.h[5] >>> 0 & 255, i[c + 11] = this.h[5] >>> 8 & 255, i[c + 12] = this.h[6] >>> 0 & 255, i[c + 13] = this.h[6] >>> 8 & 255, i[c + 14] = this.h[7] >>> 0 & 255, i[c + 15] = this.h[7] >>> 8 & 255;
    }, ke.prototype.update = function(i, c, o) {
      var r, u;
      if (this.leftover) {
        for (u = 16 - this.leftover, u > o && (u = o), r = 0; r < u; r++)
          this.buffer[this.leftover + r] = i[c + r];
        if (o -= u, c += u, this.leftover += u, this.leftover < 16)
          return;
        this.blocks(this.buffer, 0, 16), this.leftover = 0;
      }
      if (o >= 16 && (u = o - o % 16, this.blocks(i, c, u), c += u, o -= u), o) {
        for (r = 0; r < o; r++)
          this.buffer[this.leftover + r] = i[c + r];
        this.leftover += o;
      }
    };
    function Ie(i, c, o, r, u, h) {
      var x = new ke(h);
      return x.update(o, r, u), x.finish(i, c), 0;
    }
    function Ve(i, c, o, r, u, h) {
      var x = new Uint8Array(16);
      return Ie(x, 0, o, r, u, h), S(i, c, x, 0);
    }
    function ot(i, c, o, r, u) {
      var h;
      if (o < 32) return -1;
      for (le(i, 0, c, 0, o, r, u), Ie(i, 16, i, 32, o - 32, i), h = 0; h < 16; h++) i[h] = 0;
      return 0;
    }
    function _e(i, c, o, r, u) {
      var h, x = new Uint8Array(32);
      if (o < 32 || (Ne(x, 0, 32, r, u), Ve(c, 16, c, 32, o - 32, x) !== 0)) return -1;
      for (le(i, 0, c, 0, o, r, u), h = 0; h < 32; h++) i[h] = 0;
      return 0;
    }
    function Ue(i, c) {
      var o;
      for (o = 0; o < 16; o++) i[o] = c[o] | 0;
    }
    function nt(i) {
      var c, o, r = 1;
      for (c = 0; c < 16; c++)
        o = i[c] + r + 65535, r = Math.floor(o / 65536), i[c] = o - r * 65536;
      i[0] += r - 1 + 37 * (r - 1);
    }
    function ct(i, c, o) {
      for (var r, u = ~(o - 1), h = 0; h < 16; h++)
        r = u & (i[h] ^ c[h]), i[h] ^= r, c[h] ^= r;
    }
    function Ae(i, c) {
      var o, r, u, h = n(), x = n();
      for (o = 0; o < 16; o++) x[o] = c[o];
      for (nt(x), nt(x), nt(x), r = 0; r < 2; r++) {
        for (h[0] = x[0] - 65517, o = 1; o < 15; o++)
          h[o] = x[o] - 65535 - (h[o - 1] >> 16 & 1), h[o - 1] &= 65535;
        h[15] = x[15] - 32767 - (h[14] >> 16 & 1), u = h[15] >> 16 & 1, h[14] &= 65535, ct(x, h, 1 - u);
      }
      for (o = 0; o < 16; o++)
        i[2 * o] = x[o] & 255, i[2 * o + 1] = x[o] >> 8;
    }
    function Ye(i, c) {
      var o = new Uint8Array(32), r = new Uint8Array(32);
      return Ae(o, i), Ae(r, c), k(o, 0, r, 0);
    }
    function yt(i) {
      var c = new Uint8Array(32);
      return Ae(c, i), c[0] & 1;
    }
    function Xe(i, c) {
      var o;
      for (o = 0; o < 16; o++) i[o] = c[2 * o] + (c[2 * o + 1] << 8);
      i[15] &= 32767;
    }
    function Ke(i, c, o) {
      for (var r = 0; r < 16; r++) i[r] = c[r] + o[r];
    }
    function He(i, c, o) {
      for (var r = 0; r < 16; r++) i[r] = c[r] - o[r];
    }
    function me(i, c, o) {
      var r, u, h = 0, x = 0, N = 0, G = 0, Y = 0, O = 0, Ce = 0, q = 0, te = 0, re = 0, fe = 0, ce = 0, ae = 0, ie = 0, se = 0, j = 0, J = 0, L = 0, V = 0, z = 0, B = 0, v = 0, C = 0, E = 0, A = 0, M = 0, P = 0, X = 0, ue = 0, ge = 0, de = 0, y = o[0], ye = o[1], we = o[2], Se = o[3], pe = o[4], xe = o[5], ve = o[6], De = o[7], Me = o[8], Re = o[9], Be = o[10], Oe = o[11], je = o[12], We = o[13], Je = o[14], Ze = o[15];
      r = c[0], h += r * y, x += r * ye, N += r * we, G += r * Se, Y += r * pe, O += r * xe, Ce += r * ve, q += r * De, te += r * Me, re += r * Re, fe += r * Be, ce += r * Oe, ae += r * je, ie += r * We, se += r * Je, j += r * Ze, r = c[1], x += r * y, N += r * ye, G += r * we, Y += r * Se, O += r * pe, Ce += r * xe, q += r * ve, te += r * De, re += r * Me, fe += r * Re, ce += r * Be, ae += r * Oe, ie += r * je, se += r * We, j += r * Je, J += r * Ze, r = c[2], N += r * y, G += r * ye, Y += r * we, O += r * Se, Ce += r * pe, q += r * xe, te += r * ve, re += r * De, fe += r * Me, ce += r * Re, ae += r * Be, ie += r * Oe, se += r * je, j += r * We, J += r * Je, L += r * Ze, r = c[3], G += r * y, Y += r * ye, O += r * we, Ce += r * Se, q += r * pe, te += r * xe, re += r * ve, fe += r * De, ce += r * Me, ae += r * Re, ie += r * Be, se += r * Oe, j += r * je, J += r * We, L += r * Je, V += r * Ze, r = c[4], Y += r * y, O += r * ye, Ce += r * we, q += r * Se, te += r * pe, re += r * xe, fe += r * ve, ce += r * De, ae += r * Me, ie += r * Re, se += r * Be, j += r * Oe, J += r * je, L += r * We, V += r * Je, z += r * Ze, r = c[5], O += r * y, Ce += r * ye, q += r * we, te += r * Se, re += r * pe, fe += r * xe, ce += r * ve, ae += r * De, ie += r * Me, se += r * Re, j += r * Be, J += r * Oe, L += r * je, V += r * We, z += r * Je, B += r * Ze, r = c[6], Ce += r * y, q += r * ye, te += r * we, re += r * Se, fe += r * pe, ce += r * xe, ae += r * ve, ie += r * De, se += r * Me, j += r * Re, J += r * Be, L += r * Oe, V += r * je, z += r * We, B += r * Je, v += r * Ze, r = c[7], q += r * y, te += r * ye, re += r * we, fe += r * Se, ce += r * pe, ae += r * xe, ie += r * ve, se += r * De, j += r * Me, J += r * Re, L += r * Be, V += r * Oe, z += r * je, B += r * We, v += r * Je, C += r * Ze, r = c[8], te += r * y, re += r * ye, fe += r * we, ce += r * Se, ae += r * pe, ie += r * xe, se += r * ve, j += r * De, J += r * Me, L += r * Re, V += r * Be, z += r * Oe, B += r * je, v += r * We, C += r * Je, E += r * Ze, r = c[9], re += r * y, fe += r * ye, ce += r * we, ae += r * Se, ie += r * pe, se += r * xe, j += r * ve, J += r * De, L += r * Me, V += r * Re, z += r * Be, B += r * Oe, v += r * je, C += r * We, E += r * Je, A += r * Ze, r = c[10], fe += r * y, ce += r * ye, ae += r * we, ie += r * Se, se += r * pe, j += r * xe, J += r * ve, L += r * De, V += r * Me, z += r * Re, B += r * Be, v += r * Oe, C += r * je, E += r * We, A += r * Je, M += r * Ze, r = c[11], ce += r * y, ae += r * ye, ie += r * we, se += r * Se, j += r * pe, J += r * xe, L += r * ve, V += r * De, z += r * Me, B += r * Re, v += r * Be, C += r * Oe, E += r * je, A += r * We, M += r * Je, P += r * Ze, r = c[12], ae += r * y, ie += r * ye, se += r * we, j += r * Se, J += r * pe, L += r * xe, V += r * ve, z += r * De, B += r * Me, v += r * Re, C += r * Be, E += r * Oe, A += r * je, M += r * We, P += r * Je, X += r * Ze, r = c[13], ie += r * y, se += r * ye, j += r * we, J += r * Se, L += r * pe, V += r * xe, z += r * ve, B += r * De, v += r * Me, C += r * Re, E += r * Be, A += r * Oe, M += r * je, P += r * We, X += r * Je, ue += r * Ze, r = c[14], se += r * y, j += r * ye, J += r * we, L += r * Se, V += r * pe, z += r * xe, B += r * ve, v += r * De, C += r * Me, E += r * Re, A += r * Be, M += r * Oe, P += r * je, X += r * We, ue += r * Je, ge += r * Ze, r = c[15], j += r * y, J += r * ye, L += r * we, V += r * Se, z += r * pe, B += r * xe, v += r * ve, C += r * De, E += r * Me, A += r * Re, M += r * Be, P += r * Oe, X += r * je, ue += r * We, ge += r * Je, de += r * Ze, h += 38 * J, x += 38 * L, N += 38 * V, G += 38 * z, Y += 38 * B, O += 38 * v, Ce += 38 * C, q += 38 * E, te += 38 * A, re += 38 * M, fe += 38 * P, ce += 38 * X, ae += 38 * ue, ie += 38 * ge, se += 38 * de, u = 1, r = h + u + 65535, u = Math.floor(r / 65536), h = r - u * 65536, r = x + u + 65535, u = Math.floor(r / 65536), x = r - u * 65536, r = N + u + 65535, u = Math.floor(r / 65536), N = r - u * 65536, r = G + u + 65535, u = Math.floor(r / 65536), G = r - u * 65536, r = Y + u + 65535, u = Math.floor(r / 65536), Y = r - u * 65536, r = O + u + 65535, u = Math.floor(r / 65536), O = r - u * 65536, r = Ce + u + 65535, u = Math.floor(r / 65536), Ce = r - u * 65536, r = q + u + 65535, u = Math.floor(r / 65536), q = r - u * 65536, r = te + u + 65535, u = Math.floor(r / 65536), te = r - u * 65536, r = re + u + 65535, u = Math.floor(r / 65536), re = r - u * 65536, r = fe + u + 65535, u = Math.floor(r / 65536), fe = r - u * 65536, r = ce + u + 65535, u = Math.floor(r / 65536), ce = r - u * 65536, r = ae + u + 65535, u = Math.floor(r / 65536), ae = r - u * 65536, r = ie + u + 65535, u = Math.floor(r / 65536), ie = r - u * 65536, r = se + u + 65535, u = Math.floor(r / 65536), se = r - u * 65536, r = j + u + 65535, u = Math.floor(r / 65536), j = r - u * 65536, h += u - 1 + 37 * (u - 1), u = 1, r = h + u + 65535, u = Math.floor(r / 65536), h = r - u * 65536, r = x + u + 65535, u = Math.floor(r / 65536), x = r - u * 65536, r = N + u + 65535, u = Math.floor(r / 65536), N = r - u * 65536, r = G + u + 65535, u = Math.floor(r / 65536), G = r - u * 65536, r = Y + u + 65535, u = Math.floor(r / 65536), Y = r - u * 65536, r = O + u + 65535, u = Math.floor(r / 65536), O = r - u * 65536, r = Ce + u + 65535, u = Math.floor(r / 65536), Ce = r - u * 65536, r = q + u + 65535, u = Math.floor(r / 65536), q = r - u * 65536, r = te + u + 65535, u = Math.floor(r / 65536), te = r - u * 65536, r = re + u + 65535, u = Math.floor(r / 65536), re = r - u * 65536, r = fe + u + 65535, u = Math.floor(r / 65536), fe = r - u * 65536, r = ce + u + 65535, u = Math.floor(r / 65536), ce = r - u * 65536, r = ae + u + 65535, u = Math.floor(r / 65536), ae = r - u * 65536, r = ie + u + 65535, u = Math.floor(r / 65536), ie = r - u * 65536, r = se + u + 65535, u = Math.floor(r / 65536), se = r - u * 65536, r = j + u + 65535, u = Math.floor(r / 65536), j = r - u * 65536, h += u - 1 + 37 * (u - 1), i[0] = h, i[1] = x, i[2] = N, i[3] = G, i[4] = Y, i[5] = O, i[6] = Ce, i[7] = q, i[8] = te, i[9] = re, i[10] = fe, i[11] = ce, i[12] = ae, i[13] = ie, i[14] = se, i[15] = j;
    }
    function qe(i, c) {
      me(i, c, c);
    }
    function wt(i, c) {
      var o = n(), r;
      for (r = 0; r < 16; r++) o[r] = c[r];
      for (r = 253; r >= 0; r--)
        qe(o, o), r !== 2 && r !== 4 && me(o, o, c);
      for (r = 0; r < 16; r++) i[r] = o[r];
    }
    function Ft(i, c) {
      var o = n(), r;
      for (r = 0; r < 16; r++) o[r] = c[r];
      for (r = 250; r >= 0; r--)
        qe(o, o), r !== 1 && me(o, o, c);
      for (r = 0; r < 16; r++) i[r] = o[r];
    }
    function rt(i, c, o) {
      var r = new Uint8Array(32), u = new Float64Array(80), h, x, N = n(), G = n(), Y = n(), O = n(), Ce = n(), q = n();
      for (x = 0; x < 31; x++) r[x] = c[x];
      for (r[31] = c[31] & 127 | 64, r[0] &= 248, Xe(u, o), x = 0; x < 16; x++)
        G[x] = u[x], O[x] = N[x] = Y[x] = 0;
      for (N[0] = O[0] = 1, x = 254; x >= 0; --x)
        h = r[x >>> 3] >>> (x & 7) & 1, ct(N, G, h), ct(Y, O, h), Ke(Ce, N, Y), He(N, N, Y), Ke(Y, G, O), He(G, G, O), qe(O, Ce), qe(q, N), me(N, Y, N), me(Y, G, Ce), Ke(Ce, N, Y), He(N, N, Y), qe(G, N), He(Y, O, q), me(N, Y, g), Ke(N, N, O), me(Y, Y, N), me(N, O, q), me(O, G, u), qe(G, Ce), ct(N, G, h), ct(Y, O, h);
      for (x = 0; x < 16; x++)
        u[x + 16] = N[x], u[x + 32] = Y[x], u[x + 48] = G[x], u[x + 64] = O[x];
      var te = u.subarray(32), re = u.subarray(16);
      return wt(te, te), me(re, re, te), Ae(i, re), 0;
    }
    function St(i, c) {
      return rt(i, c, f);
    }
    function Qt(i, c) {
      return a(c, 32), St(i, c);
    }
    function _t(i, c, o) {
      var r = new Uint8Array(32);
      return rt(r, o, c), be(i, s, r, ee);
    }
    var Xt = ot, cn = _e;
    function ln(i, c, o, r, u, h) {
      var x = new Uint8Array(32);
      return _t(x, u, h), Xt(i, c, o, r, x);
    }
    function fn(i, c, o, r, u, h) {
      var x = new Uint8Array(32);
      return _t(x, u, h), cn(i, c, o, r, x);
    }
    var en = [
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
    function tn(i, c, o, r) {
      for (var u = new Int32Array(16), h = new Int32Array(16), x, N, G, Y, O, Ce, q, te, re, fe, ce, ae, ie, se, j, J, L, V, z, B, v, C, E, A, M, P, X = i[0], ue = i[1], ge = i[2], de = i[3], y = i[4], ye = i[5], we = i[6], Se = i[7], pe = c[0], xe = c[1], ve = c[2], De = c[3], Me = c[4], Re = c[5], Be = c[6], Oe = c[7], je = 0; r >= 128; ) {
        for (z = 0; z < 16; z++)
          B = 8 * z + je, u[z] = o[B + 0] << 24 | o[B + 1] << 16 | o[B + 2] << 8 | o[B + 3], h[z] = o[B + 4] << 24 | o[B + 5] << 16 | o[B + 6] << 8 | o[B + 7];
        for (z = 0; z < 80; z++)
          if (x = X, N = ue, G = ge, Y = de, O = y, Ce = ye, q = we, te = Se, re = pe, fe = xe, ce = ve, ae = De, ie = Me, se = Re, j = Be, J = Oe, v = Se, C = Oe, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = (y >>> 14 | Me << 18) ^ (y >>> 18 | Me << 14) ^ (Me >>> 9 | y << 23), C = (Me >>> 14 | y << 18) ^ (Me >>> 18 | y << 14) ^ (y >>> 9 | Me << 23), E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, v = y & ye ^ ~y & we, C = Me & Re ^ ~Me & Be, E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, v = en[z * 2], C = en[z * 2 + 1], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, v = u[z % 16], C = h[z % 16], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, L = M & 65535 | P << 16, V = E & 65535 | A << 16, v = L, C = V, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = (X >>> 28 | pe << 4) ^ (pe >>> 2 | X << 30) ^ (pe >>> 7 | X << 25), C = (pe >>> 28 | X << 4) ^ (X >>> 2 | pe << 30) ^ (X >>> 7 | pe << 25), E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, v = X & ue ^ X & ge ^ ue & ge, C = pe & xe ^ pe & ve ^ xe & ve, E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, te = M & 65535 | P << 16, J = E & 65535 | A << 16, v = Y, C = ae, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = L, C = V, E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, Y = M & 65535 | P << 16, ae = E & 65535 | A << 16, ue = x, ge = N, de = G, y = Y, ye = O, we = Ce, Se = q, X = te, xe = re, ve = fe, De = ce, Me = ae, Re = ie, Be = se, Oe = j, pe = J, z % 16 === 15)
            for (B = 0; B < 16; B++)
              v = u[B], C = h[B], E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = u[(B + 9) % 16], C = h[(B + 9) % 16], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, L = u[(B + 1) % 16], V = h[(B + 1) % 16], v = (L >>> 1 | V << 31) ^ (L >>> 8 | V << 24) ^ L >>> 7, C = (V >>> 1 | L << 31) ^ (V >>> 8 | L << 24) ^ (V >>> 7 | L << 25), E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, L = u[(B + 14) % 16], V = h[(B + 14) % 16], v = (L >>> 19 | V << 13) ^ (V >>> 29 | L << 3) ^ L >>> 6, C = (V >>> 19 | L << 13) ^ (L >>> 29 | V << 3) ^ (V >>> 6 | L << 26), E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, u[B] = M & 65535 | P << 16, h[B] = E & 65535 | A << 16;
        v = X, C = pe, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = i[0], C = c[0], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, i[0] = X = M & 65535 | P << 16, c[0] = pe = E & 65535 | A << 16, v = ue, C = xe, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = i[1], C = c[1], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, i[1] = ue = M & 65535 | P << 16, c[1] = xe = E & 65535 | A << 16, v = ge, C = ve, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = i[2], C = c[2], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, i[2] = ge = M & 65535 | P << 16, c[2] = ve = E & 65535 | A << 16, v = de, C = De, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = i[3], C = c[3], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, i[3] = de = M & 65535 | P << 16, c[3] = De = E & 65535 | A << 16, v = y, C = Me, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = i[4], C = c[4], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, i[4] = y = M & 65535 | P << 16, c[4] = Me = E & 65535 | A << 16, v = ye, C = Re, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = i[5], C = c[5], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, i[5] = ye = M & 65535 | P << 16, c[5] = Re = E & 65535 | A << 16, v = we, C = Be, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = i[6], C = c[6], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, i[6] = we = M & 65535 | P << 16, c[6] = Be = E & 65535 | A << 16, v = Se, C = Oe, E = C & 65535, A = C >>> 16, M = v & 65535, P = v >>> 16, v = i[7], C = c[7], E += C & 65535, A += C >>> 16, M += v & 65535, P += v >>> 16, A += E >>> 16, M += A >>> 16, P += M >>> 16, i[7] = Se = M & 65535 | P << 16, c[7] = Oe = E & 65535 | A << 16, je += 128, r -= 128;
      }
      return r;
    }
    function lt(i, c, o) {
      var r = new Int32Array(8), u = new Int32Array(8), h = new Uint8Array(256), x, N = o;
      for (r[0] = 1779033703, r[1] = 3144134277, r[2] = 1013904242, r[3] = 2773480762, r[4] = 1359893119, r[5] = 2600822924, r[6] = 528734635, r[7] = 1541459225, u[0] = 4089235720, u[1] = 2227873595, u[2] = 4271175723, u[3] = 1595750129, u[4] = 2917565137, u[5] = 725511199, u[6] = 4215389547, u[7] = 327033209, tn(r, u, c, o), o %= 128, x = 0; x < o; x++) h[x] = c[N - o + x];
      for (h[o] = 128, o = 256 - 128 * (o < 112 ? 1 : 0), h[o - 9] = 0, F(h, o - 8, N / 536870912 | 0, N << 3), tn(r, u, h, o), x = 0; x < 8; x++) F(i, 8 * x, r[x], u[x]);
      return 0;
    }
    function Tt(i, c) {
      var o = n(), r = n(), u = n(), h = n(), x = n(), N = n(), G = n(), Y = n(), O = n();
      He(o, i[1], i[0]), He(O, c[1], c[0]), me(o, o, O), Ke(r, i[0], i[1]), Ke(O, c[0], c[1]), me(r, r, O), me(u, i[3], c[3]), me(u, u, p), me(h, i[2], c[2]), Ke(h, h, h), He(x, r, o), He(N, h, u), Ke(G, h, u), Ke(Y, r, o), me(i[0], x, N), me(i[1], Y, G), me(i[2], G, N), me(i[3], x, Y);
    }
    function qt(i, c, o) {
      var r;
      for (r = 0; r < 4; r++)
        ct(i[r], c[r], o);
    }
    function bt(i, c) {
      var o = n(), r = n(), u = n();
      wt(u, c[2]), me(o, c[0], u), me(r, c[1], u), Ae(i, r), i[31] ^= yt(o) << 7;
    }
    function Ut(i, c, o) {
      var r, u;
      for (Ue(i[0], l), Ue(i[1], d), Ue(i[2], d), Ue(i[3], l), u = 255; u >= 0; --u)
        r = o[u / 8 | 0] >> (u & 7) & 1, qt(i, c, r), Tt(c, i), Tt(i, i), qt(i, c, r);
    }
    function It(i, c) {
      var o = [n(), n(), n(), n()];
      Ue(o[0], b), Ue(o[1], _), Ue(o[2], d), me(o[3], b, _), Ut(i, o, c);
    }
    function D(i, c, o) {
      var r = new Uint8Array(64), u = [n(), n(), n(), n()], h;
      for (o || a(c, 32), lt(r, c, 32), r[0] &= 248, r[31] &= 127, r[31] |= 64, It(u, r), bt(i, u), h = 0; h < 32; h++) c[h + 32] = i[h];
      return 0;
    }
    var ne = new Float64Array([237, 211, 245, 92, 26, 99, 18, 88, 214, 156, 247, 162, 222, 249, 222, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 16]);
    function I(i, c) {
      var o, r, u, h;
      for (r = 63; r >= 32; --r) {
        for (o = 0, u = r - 32, h = r - 12; u < h; ++u)
          c[u] += o - 16 * c[r] * ne[u - (r - 32)], o = Math.floor((c[u] + 128) / 256), c[u] -= o * 256;
        c[u] += o, c[r] = 0;
      }
      for (o = 0, u = 0; u < 32; u++)
        c[u] += o - (c[31] >> 4) * ne[u], o = c[u] >> 8, c[u] &= 255;
      for (u = 0; u < 32; u++) c[u] -= o * ne[u];
      for (r = 0; r < 32; r++)
        c[r + 1] += c[r] >> 8, i[r] = c[r] & 255;
    }
    function U(i) {
      var c = new Float64Array(64), o;
      for (o = 0; o < 64; o++) c[o] = i[o];
      for (o = 0; o < 64; o++) i[o] = 0;
      I(i, c);
    }
    function W(i, c, o, r) {
      var u = new Uint8Array(64), h = new Uint8Array(64), x = new Uint8Array(64), N, G, Y = new Float64Array(64), O = [n(), n(), n(), n()];
      lt(u, r, 32), u[0] &= 248, u[31] &= 127, u[31] |= 64;
      var Ce = o + 64;
      for (N = 0; N < o; N++) i[64 + N] = c[N];
      for (N = 0; N < 32; N++) i[32 + N] = u[32 + N];
      for (lt(x, i.subarray(32), o + 32), U(x), It(O, x), bt(i, O), N = 32; N < 64; N++) i[N] = r[N];
      for (lt(h, i, o + 64), U(h), N = 0; N < 64; N++) Y[N] = 0;
      for (N = 0; N < 32; N++) Y[N] = x[N];
      for (N = 0; N < 32; N++)
        for (G = 0; G < 32; G++)
          Y[N + G] += h[N] * u[G];
      return I(i.subarray(32), Y), Ce;
    }
    function he(i, c) {
      var o = n(), r = n(), u = n(), h = n(), x = n(), N = n(), G = n();
      return Ue(i[2], d), Xe(i[1], c), qe(u, i[1]), me(h, u, m), He(u, u, i[2]), Ke(h, i[2], h), qe(x, h), qe(N, x), me(G, N, x), me(o, G, u), me(o, o, h), Ft(o, o), me(o, o, u), me(o, o, h), me(o, o, h), me(i[0], o, h), qe(r, i[0]), me(r, r, h), Ye(r, u) && me(i[0], i[0], T), qe(r, i[0]), me(r, r, h), Ye(r, u) ? -1 : (yt(i[0]) === c[31] >> 7 && He(i[0], l, i[0]), me(i[3], i[0], i[1]), 0);
    }
    function ft(i, c, o, r) {
      var u, h = new Uint8Array(32), x = new Uint8Array(64), N = [n(), n(), n(), n()], G = [n(), n(), n(), n()];
      if (o < 64 || he(G, r)) return -1;
      for (u = 0; u < o; u++) i[u] = c[u];
      for (u = 0; u < 32; u++) i[u + 32] = r[u];
      if (lt(x, i, o), U(x), Ut(N, G, x), It(G, c.subarray(32)), Tt(N, G), bt(h, N), o -= 64, k(c, 0, h, 0)) {
        for (u = 0; u < o; u++) i[u] = 0;
        return -1;
      }
      for (u = 0; u < o; u++) i[u] = c[u + 64];
      return o;
    }
    var at = 32, un = 24, jt = 32, ht = 16, Vt = 32, Pt = 32, Kt = 32, ut = 32, br = 32, ca = un, Fs = jt, qs = ht, Gt = 64, nn = 32, dn = 64, hr = 32, xr = 64;
    t.lowlevel = {
      crypto_core_hsalsa20: be,
      crypto_stream_xor: le,
      crypto_stream: Ne,
      crypto_stream_salsa20_xor: $e,
      crypto_stream_salsa20: Ge,
      crypto_onetimeauth: Ie,
      crypto_onetimeauth_verify: Ve,
      crypto_verify_16: S,
      crypto_verify_32: k,
      crypto_secretbox: ot,
      crypto_secretbox_open: _e,
      crypto_scalarmult: rt,
      crypto_scalarmult_base: St,
      crypto_box_beforenm: _t,
      crypto_box_afternm: Xt,
      crypto_box: ln,
      crypto_box_open: fn,
      crypto_box_keypair: Qt,
      crypto_hash: lt,
      crypto_sign: W,
      crypto_sign_keypair: D,
      crypto_sign_open: ft,
      crypto_secretbox_KEYBYTES: at,
      crypto_secretbox_NONCEBYTES: un,
      crypto_secretbox_ZEROBYTES: jt,
      crypto_secretbox_BOXZEROBYTES: ht,
      crypto_scalarmult_BYTES: Vt,
      crypto_scalarmult_SCALARBYTES: Pt,
      crypto_box_PUBLICKEYBYTES: Kt,
      crypto_box_SECRETKEYBYTES: ut,
      crypto_box_BEFORENMBYTES: br,
      crypto_box_NONCEBYTES: ca,
      crypto_box_ZEROBYTES: Fs,
      crypto_box_BOXZEROBYTES: qs,
      crypto_sign_BYTES: Gt,
      crypto_sign_PUBLICKEYBYTES: nn,
      crypto_sign_SECRETKEYBYTES: dn,
      crypto_sign_SEEDBYTES: hr,
      crypto_hash_BYTES: xr,
      gf: n,
      D: m,
      L: ne,
      pack25519: Ae,
      unpack25519: Xe,
      M: me,
      A: Ke,
      S: qe,
      Z: He,
      pow2523: Ft,
      add: Tt,
      set25519: Ue,
      modL: I,
      scalarmult: Ut,
      scalarbase: It
    };
    function la(i, c) {
      if (i.length !== at) throw new Error("bad key size");
      if (c.length !== un) throw new Error("bad nonce size");
    }
    function js(i, c) {
      if (i.length !== Kt) throw new Error("bad public key size");
      if (c.length !== ut) throw new Error("bad secret key size");
    }
    function st() {
      for (var i = 0; i < arguments.length; i++)
        if (!(arguments[i] instanceof Uint8Array))
          throw new TypeError("unexpected type, use Uint8Array");
    }
    function fa(i) {
      for (var c = 0; c < i.length; c++) i[c] = 0;
    }
    t.randomBytes = function(i) {
      var c = new Uint8Array(i);
      return a(c, i), c;
    }, t.secretbox = function(i, c, o) {
      st(i, c, o), la(o, c);
      for (var r = new Uint8Array(jt + i.length), u = new Uint8Array(r.length), h = 0; h < i.length; h++) r[h + jt] = i[h];
      return ot(u, r, r.length, c, o), u.subarray(ht);
    }, t.secretbox.open = function(i, c, o) {
      st(i, c, o), la(o, c);
      for (var r = new Uint8Array(ht + i.length), u = new Uint8Array(r.length), h = 0; h < i.length; h++) r[h + ht] = i[h];
      return r.length < 32 || _e(u, r, r.length, c, o) !== 0 ? null : u.subarray(jt);
    }, t.secretbox.keyLength = at, t.secretbox.nonceLength = un, t.secretbox.overheadLength = ht, t.scalarMult = function(i, c) {
      if (st(i, c), i.length !== Pt) throw new Error("bad n size");
      if (c.length !== Vt) throw new Error("bad p size");
      var o = new Uint8Array(Vt);
      return rt(o, i, c), o;
    }, t.scalarMult.base = function(i) {
      if (st(i), i.length !== Pt) throw new Error("bad n size");
      var c = new Uint8Array(Vt);
      return St(c, i), c;
    }, t.scalarMult.scalarLength = Pt, t.scalarMult.groupElementLength = Vt, t.box = function(i, c, o, r) {
      var u = t.box.before(o, r);
      return t.secretbox(i, c, u);
    }, t.box.before = function(i, c) {
      st(i, c), js(i, c);
      var o = new Uint8Array(br);
      return _t(o, i, c), o;
    }, t.box.after = t.secretbox, t.box.open = function(i, c, o, r) {
      var u = t.box.before(o, r);
      return t.secretbox.open(i, c, u);
    }, t.box.open.after = t.secretbox.open, t.box.keyPair = function() {
      var i = new Uint8Array(Kt), c = new Uint8Array(ut);
      return Qt(i, c), { publicKey: i, secretKey: c };
    }, t.box.keyPair.fromSecretKey = function(i) {
      if (st(i), i.length !== ut)
        throw new Error("bad secret key size");
      var c = new Uint8Array(Kt);
      return St(c, i), { publicKey: c, secretKey: new Uint8Array(i) };
    }, t.box.publicKeyLength = Kt, t.box.secretKeyLength = ut, t.box.sharedKeyLength = br, t.box.nonceLength = ca, t.box.overheadLength = t.secretbox.overheadLength, t.sign = function(i, c) {
      if (st(i, c), c.length !== dn)
        throw new Error("bad secret key size");
      var o = new Uint8Array(Gt + i.length);
      return W(o, i, i.length, c), o;
    }, t.sign.open = function(i, c) {
      if (st(i, c), c.length !== nn)
        throw new Error("bad public key size");
      var o = new Uint8Array(i.length), r = ft(o, i, i.length, c);
      if (r < 0) return null;
      for (var u = new Uint8Array(r), h = 0; h < u.length; h++) u[h] = o[h];
      return u;
    }, t.sign.detached = function(i, c) {
      for (var o = t.sign(i, c), r = new Uint8Array(Gt), u = 0; u < r.length; u++) r[u] = o[u];
      return r;
    }, t.sign.detached.verify = function(i, c, o) {
      if (st(i, c, o), c.length !== Gt)
        throw new Error("bad signature size");
      if (o.length !== nn)
        throw new Error("bad public key size");
      var r = new Uint8Array(Gt + i.length), u = new Uint8Array(Gt + i.length), h;
      for (h = 0; h < Gt; h++) r[h] = c[h];
      for (h = 0; h < i.length; h++) r[h + Gt] = i[h];
      return ft(u, r, r.length, o) >= 0;
    }, t.sign.keyPair = function() {
      var i = new Uint8Array(nn), c = new Uint8Array(dn);
      return D(i, c), { publicKey: i, secretKey: c };
    }, t.sign.keyPair.fromSecretKey = function(i) {
      if (st(i), i.length !== dn)
        throw new Error("bad secret key size");
      for (var c = new Uint8Array(nn), o = 0; o < c.length; o++) c[o] = i[32 + o];
      return { publicKey: c, secretKey: new Uint8Array(i) };
    }, t.sign.keyPair.fromSeed = function(i) {
      if (st(i), i.length !== hr)
        throw new Error("bad seed size");
      for (var c = new Uint8Array(nn), o = new Uint8Array(dn), r = 0; r < 32; r++) o[r] = i[r];
      return D(c, o, !0), { publicKey: c, secretKey: o };
    }, t.sign.publicKeyLength = nn, t.sign.secretKeyLength = dn, t.sign.seedLength = hr, t.sign.signatureLength = Gt, t.hash = function(i) {
      st(i);
      var c = new Uint8Array(xr);
      return lt(c, i, i.length), c;
    }, t.hash.hashLength = xr, t.verify = function(i, c) {
      return st(i, c), i.length === 0 || c.length === 0 || i.length !== c.length ? !1 : Z(i, 0, c, 0, i.length) === 0;
    }, t.setPRNG = function(i) {
      a = i;
    }, function() {
      var i = typeof self < "u" ? self.crypto || self.msCrypto : null;
      if (i && i.getRandomValues) {
        var c = 65536;
        t.setPRNG(function(o, r) {
          var u, h = new Uint8Array(r);
          for (u = 0; u < r; u += c)
            i.getRandomValues(h.subarray(u, u + Math.min(r - u, c)));
          for (u = 0; u < r; u++) o[u] = h[u];
          fa(h);
        });
      } else typeof _i < "u" && (i = Pi, i && i.randomBytes && t.setPRNG(function(o, r) {
        var u, h = i.randomBytes(r);
        for (u = 0; u < r; u++) o[u] = h[u];
        fa(h);
      }));
    }();
  })(e.exports ? e.exports : self.nacl = self.nacl || {});
})(ka);
var Gi = ka.exports;
const gt = /* @__PURE__ */ Ei(Gi), Da = new TextEncoder(), Fa = new TextDecoder("utf-8", { fatal: !0 });
function hn(e) {
  let t = "";
  for (let n = 0; n < e.length; n += 8192)
    t += String.fromCharCode(...e.subarray(n, n + 8192));
  return btoa(t);
}
function Bt(e) {
  return Uint8Array.from(atob(e), (t) => t.charCodeAt(0));
}
function xn(e) {
  return typeof e == "string" && /^[A-Za-z0-9+/]{43}=$/.test(e) && Bt(e).some((t) => t !== 0);
}
function qa() {
  const e = gt.box.keyPair();
  return { publicKey: hn(e.publicKey), secretKey: e.secretKey };
}
function Ri(e) {
  return hn(gt.box.keyPair.fromSecretKey(e).publicKey);
}
function Bi() {
  return hn(gt.randomBytes(18));
}
function Oi(e, t, n) {
  const a = gt.randomBytes(gt.box.nonceLength), s = gt.box(Da.encode(JSON.stringify(e)), a, Bt(t), n);
  return { nonce: hn(a), ciphertext: hn(s) };
}
function ja(e, t, n) {
  try {
    if (!xn(t) || typeof (e == null ? void 0 : e.nonce) != "string" || e.nonce.length !== 32 || typeof e.ciphertext != "string") return null;
    const a = gt.box.open(Bt(e.ciphertext), Bt(e.nonce), Bt(t), n);
    return a ? JSON.parse(Fa.decode(a)) : null;
  } catch {
    return null;
  }
}
function Li(e) {
  const t = gt.box.keyPair.fromSecretKey(e).publicKey, n = gt.box.before(t, e), a = Da.encode("CyberCall archive records v1"), s = new Uint8Array(a.length + n.length);
  s.set(a), s.set(n, a.length);
  const f = gt.hash(s).slice(0, gt.secretbox.keyLength);
  return s.fill(0), n.fill(0), f;
}
function ki(e, t) {
  try {
    if (typeof (e == null ? void 0 : e.nonce) != "string" || e.nonce.length !== 32 || typeof e.ciphertext != "string") return null;
    const n = gt.secretbox.open(Bt(e.ciphertext), Bt(e.nonce), t);
    return n ? JSON.parse(Fa.decode(n)) : null;
  } catch {
    return null;
  }
}
const Va = "messageArchivePublicKey", Ee = (e = game.user) => (e == null ? void 0 : e.isGM) === !0 && e.role === CONST.USER_ROLES.GAMEMASTER, kt = () => {
  var e, t;
  return ((e = game.socket) == null ? void 0 : e.connected) !== !1 && Ee((t = game.users) == null ? void 0 : t.activeGM) ? game.users.activeGM : null;
}, it = () => {
  var e;
  return Ee() && ((e = kt()) == null ? void 0 : e.id) === game.user.id;
};
function Ka() {
  if (!Ee()) return null;
  const e = game.settings.get(w, Va);
  if (!xn(e)) return null;
  try {
    const t = localStorage.getItem(`${w}.archive-key.${game.world.id}.${game.user.id}`);
    if (!xn(t)) return null;
    const n = Bt(t);
    return Ri(n) === e ? { secretKey: n, recordKey: Li(n) } : null;
  } catch {
    return null;
  }
}
const za = "world.cybercall-archive", Sr = { PLAYER: "NONE", TRUSTED: "NONE", ASSISTANT: "NONE", GAMEMASTER: "OWNER" }, Xn = (e) => {
  var t;
  return ((t = e == null ? void 0 : e.flags) == null ? void 0 : t[w]) ?? {};
};
function sr(e) {
  let t = 2166136261, n = 5381;
  for (let a = 0; a < e.length; a++)
    t = Math.imul(t ^ e.charCodeAt(a), 16777619), n = Math.imul(n, 33) ^ e.charCodeAt(a);
  return [t, n].map((a) => (a >>> 0).toString(16).padStart(8, "0")).join("");
}
function Ya(e, t) {
  var n;
  return typeof (t == null ? void 0 : t.origin) == "string" && sr(t.origin) === e.id && ((n = t.message) == null ? void 0 : n.kind) === Ct ? t : null;
}
function an(e) {
  return !e || !Ee() ? null : Ya(e, Xn(e).archiveRecord);
}
function ir(e, t) {
  return t != null && t.id ? Ba(e, t) ? !0 : Ee(t) ? !e.contactUserId && (e.contactManagedByGM || e.contactIsNpc) ? !0 : game.settings.get(w, "gmViewPlayerMessages") === !0 : !1 : !1;
}
let Dt = /* @__PURE__ */ new Map(), pa = !1;
async function Di(e) {
  var s, f, l;
  const t = [...Dt.values()].filter((d) => {
    var g;
    return ((g = Xn(d).archiveRecord) == null ? void 0 : g.version) === 1;
  });
  if (!t.length || !it()) return !1;
  const n = (s = Ka()) == null ? void 0 : s.recordKey, a = [];
  for (const d of t) {
    const g = n && Ya(d, ki(Xn(d).archiveRecord, n));
    g && a.push({ _id: d.id, [`flags.${w}.archiveRecord`]: {
      version: 2,
      origin: g.origin,
      message: g.message,
      "-=nonce": null,
      "-=ciphertext": null
    } });
  }
  t.length !== a.length && !pa && (pa = !0, (l = (f = ui.notifications) == null ? void 0 : f.warn) == null || l.call(f, "CyberCall kept archive records from the encrypted build. Connect with the GM browser that originally opened them to migrate them."));
  for (let d = 0; d < a.length && it(); d += 40) {
    const g = a.slice(d, d + 40), m = await game.journal.documentClass.updateDocuments(g, { pack: e.collection, diff: !1 });
    if (m.length !== g.length || m.some((p) => !an(p))) throw new Error("Could not verify converted CyberCall archive records.");
    for (const p of m) Dt.set(p.id, p);
  }
  return !!a.length;
}
async function Ha(e = !1) {
  var n, a;
  if (!Ee()) return null;
  let t = game.packs.get(za);
  if (!t && e && it() && (t = await (((a = (n = foundry.documents) == null ? void 0 : n.collections) == null ? void 0 : a.CompendiumCollection) ?? (typeof CompendiumCollection < "u" ? CompendiumCollection : null)).createCompendium({ name: "cybercall-archive", label: "CyberCall Archive", type: "JournalEntry", ownership: Sr }), await t.configure({ ownership: Sr, locked: !1 })), t && (t.documentName !== "JournalEntry" || !Object.entries(Sr).every(([s, f]) => {
    var l;
    return ((l = t.ownership) == null ? void 0 : l[s]) === f;
  })))
    throw new Error("Restore GM-only access to the CyberCall Archive in Compendium Packs.");
  return t;
}
async function Wa(e) {
  if (!Ee()) return;
  const t = await (e == null ? void 0 : e.getDocuments()) ?? [];
  Dt = new Map(t.map((n) => [n.id, n]));
}
function Ja() {
  return Ee() ? [...Dt.values()].flatMap((e) => {
    const t = an(e);
    return t ? [t.message] : [];
  }) : [];
}
function Dr(e) {
  const t = Dt.get(sr(e)), n = an(t);
  if (t && (n == null ? void 0 : n.origin) !== e) throw new Error("CyberCall archive record ID conflict.");
  return n;
}
async function Fr(e, t) {
  if (!it()) throw new Error("CyberCall lost its active GM.");
  const n = /* @__PURE__ */ new Map();
  for (const { origin: s, message: f } of t) {
    if (Dr(s)) continue;
    const d = sr(s);
    if (n.has(d) && n.get(d).origin !== s) throw new Error("CyberCall archive record ID conflict.");
    n.set(d, { origin: s, message: f });
  }
  const a = [...n];
  for (let s = 0; s < a.length; s += 40) {
    if (!it()) throw new Error("CyberCall lost its active GM.");
    const f = a.slice(s, s + 40), l = f.map(([g, m]) => ({
      _id: g,
      name: "CyberCall Message Record",
      ownership: { default: 0 },
      flags: { [w]: { archiveRecord: { version: 2, origin: m.origin, message: { ...m.message, kind: Ct } } } }
    })), d = await game.journal.documentClass.createDocuments(l, { pack: e.collection, keepId: !0, renderSheet: !1 });
    for (const g of d) {
      const m = n.get(g.id), p = an(g);
      if (!m || g.pack !== e.collection || (p == null ? void 0 : p.origin) !== m.origin || JSON.stringify(Lt(p.message)) !== JSON.stringify(Lt(m.message)))
        throw new Error("Could not verify a saved CyberCall archive record.");
      Dt.set(g.id, g);
    }
    if (d.length !== l.length || f.some(([g]) => !Dt.has(g))) throw new Error("CyberCall archive write was incomplete.");
  }
  return n.size;
}
function Fi() {
  return Ee() ? [...Dt.values()].filter(an) : [];
}
async function qi(e, t) {
  if (!t.length || !it()) return;
  const n = await game.journal.documentClass.deleteDocuments(t, { pack: e.collection });
  for (const a of n) Dt.delete(a.id);
}
const Za = "conversationArchive", Ot = "pendingMessages", Er = "messageArchiveMigrated", $r = "messageArchiveChatCleaned", sn = Xn, Qa = (e) => typeof sn(e)[Za] == "string", ji = () => {
  var e;
  return (((e = game.journal) == null ? void 0 : e.contents) ?? []).filter(Qa);
}, qr = (e) => [.../* @__PURE__ */ new Set([e.senderUserId, ...e.recipientUserIds])].sort(), Xa = sr, mt = it, jr = (e) => ["recipientActorIds", "recipientNumbers", "groupMemberUserIds", "groupMemberNames"].every((t) => e[t] == null || Array.isArray(e[t]));
function es(e, t, n) {
  return (e == null ? void 0 : e.senderUserId) !== t || typeof e.id != "string" || !e.id || Xa(e.id) !== n || !Array.isArray(e.recipientUserIds) || !jr(e) || !e.body || !e.threadId ? null : Lt({ ...e, chatMessageId: "" });
}
function ts(e) {
  return (e.messageType === "text" || e.eventType === "group-created") && (e.conversationType === "group" || !!e.contactUserId) && e.recipientUserIds.some((t) => {
    const n = game.users.get(t);
    return (n == null ? void 0 : n.isGM) === !1 && t !== e.senderUserId;
  });
}
function ns(e, t = e.getFlag(w, Ot) ?? {}) {
  return Object.entries(t).flatMap(([n, a]) => {
    const s = es(a, e.id, n);
    return !s || !ts(s) ? [] : Ba(s, game.user) ? [s] : [];
  });
}
function _r(e) {
  var d, g, m, p;
  const t = sn(e), n = t.kind === Ct ? t : t.message;
  if ((n == null ? void 0 : n.kind) !== Ct || t.archiveNotice) return null;
  const a = ((d = e.author) == null ? void 0 : d.id) ?? ((g = e.user) == null ? void 0 : g.id) ?? e.user ?? ((m = e._source) == null ? void 0 : m.author) ?? ((p = e._source) == null ? void 0 : p.user);
  if (!Array.isArray(e.whisper)) return null;
  const s = new Set(e.whisper.map((b) => (b == null ? void 0 : b.id) ?? b));
  if (!a || a !== n.senderUserId || !s.size || !Array.isArray(n.recipientUserIds)) return null;
  const f = /* @__PURE__ */ new Set([a, ...n.recipientUserIds]);
  if (n.recipientUserIds.some((b) => b !== a && !s.has(b)) || [...s].some((b) => !f.has(b))) return null;
  const l = new Date(n.createdAt || e.timestamp);
  return !Number.isFinite(l.getTime()) || !n.threadId || !n.body || !jr(n) ? null : Lt({ ...n, id: n.id || e.id, chatMessageId: e.id, createdAt: l.toISOString() });
}
async function Vi(e) {
  var s, f, l, d, g;
  const t = Xa(e.id), n = game.user;
  try {
    await n.setFlag(w, `${Ot}.${t}`, e);
  } catch (m) {
    throw (f = (s = ui.notifications) == null ? void 0 : s.error) == null || f.call(s, "CyberCall could not save the message to your outbox."), m;
  }
  return mt() && await on(), ((l = n.getFlag(w, Ot)) == null ? void 0 : l[t]) && !kt() && !ts(e) && (e.messageType === "text" || e.eventType === "group-created") && ((g = (d = ui.notifications) == null ? void 0 : d.info) == null || g.call(d, "Message queued. A GM will deliver it when they connect.")), e;
}
function ya(e) {
  const { origin: t, message: n } = sn(e);
  if (typeof t != "string" || (n == null ? void 0 : n.kind) !== Ct || !n.id || !n.threadId || !n.senderUserId || !Array.isArray(n.recipientUserIds) || !jr(n) || !Number.isFinite(Date.parse(n.createdAt))) return null;
  const a = Lt(n);
  return sn(e.parent)[Za] !== JSON.stringify([a.threadId, qr(a)]) ? null : { origin: t, message: a };
}
async function Ki(e) {
  var n, a;
  let t = !1;
  for (const s of ji()) {
    if (!mt()) break;
    const l = s.pages.contents.map((m) => ({ page: m, record: ya(m) })).filter((m) => m.record), d = l.map((m) => m.record);
    await Fr(e, d);
    for (const m of d) {
      const p = Dr(m.origin);
      if (!p || JSON.stringify(Lt(p.message)) !== JSON.stringify(m.message))
        throw new Error("A migrated CyberCall message could not be verified.");
    }
    if (!mt()) break;
    const g = l.filter(({ page: m, record: p }) => {
      const b = ya(s.pages.get(m.id));
      return (b == null ? void 0 : b.origin) === p.origin && JSON.stringify(b.message) === JSON.stringify(p.message);
    });
    if (g.length && await s.deleteEmbeddedDocuments("JournalEntryPage", g.map((m) => m.page.id)), !mt()) break;
    s.pages.contents.length ? ba.has(s.id) || (ba.add(s.id), console.warn("CyberCall preserved unrecognized pages in journal", s.id), (a = (n = ui.notifications) == null ? void 0 : n.warn) == null || a.call(n, "CyberCall kept unrecognized legacy journal pages for GM review. The journal ID is in the console.")) : await s.delete(), t || (t = !!g.length);
  }
  return t;
}
function rs(e) {
  return `<div class="cybercall-chat-card">New CyberCall activity. <button type="button" data-cybercall-open-thread data-cybercall-thread-id="${Ga(e)}">Open CyberCall</button></div>`;
}
async function zi(e) {
  var m, p, b, _;
  if (game.settings.get(w, $r)) return !1;
  const t = game.messages.documentClass, n = (m = t.database) != null && m.get ? await t.database.get(t, { query: {} }) : game.messages.contents, a = game.settings.get(w, Er), s = [], f = [], l = [];
  for (const T of n) {
    const F = sn(T);
    if (F.archiveNotice) {
      typeof F.archiveOrigin == "string" && l.push({ doc: T, origin: F.archiveOrigin, legacy: !1 });
      continue;
    }
    if (F.kind !== Ct && ((p = F.message) == null ? void 0 : p.kind) !== Ct) continue;
    const Z = _r(T);
    if (!Z) {
      s.push(T.id);
      continue;
    }
    const S = `chat:${T.id}`;
    a || f.push({ origin: S, message: Z }), l.push({ doc: T, origin: S, legacy: !0 });
  }
  if (!mt()) return !1;
  const d = await Fr(e, f), g = [];
  for (const { doc: T, origin: F, legacy: Z } of l) {
    const S = Dr(F);
    if (!S) {
      (!a || !Z || !kr(T)) && s.push(T.id);
      continue;
    }
    if (Z && JSON.stringify(Lt(S.message)) !== JSON.stringify(_r(T))) {
      s.push(T.id);
      continue;
    }
    const k = {
      _id: T.id,
      content: rs(S.message.threadId),
      [`flags.${w}.archiveNotice`]: !0,
      [`flags.${w}.archiveOrigin`]: F
    };
    for (const R of Object.keys(sn(T)))
      ["archiveNotice", "archiveOrigin"].includes(R) || (k[`flags.${w}.-=${R}`] = null);
    g.push(k);
  }
  for (let T = 0; T < g.length && mt(); T += 40) {
    const F = g.slice(T, T + 40);
    if ((await t.updateDocuments(F, { diff: !1, renderSheet: !1 })).length !== F.length) throw new Error("CyberCall could not update all legacy chat cards.");
  }
  return mt() && (await game.settings.set(w, Er, !0), await game.settings.set(w, $r, !0), s.length && (console.warn("CyberCall preserved legacy chat records awaiting review:", s), (_ = (b = ui.notifications) == null ? void 0 : b.warn) == null || _.call(b, `CyberCall kept ${s.length} unverified chat records for GM review. Their IDs are in the console.`))), !!d;
}
async function Yi(e, t, n, a) {
  var g, m, p;
  let s = a;
  if ((a == null ? void 0 : a.version) === 1) {
    const b = (g = Ka()) == null ? void 0 : g.secretKey, _ = b && ja(a, a.publicKey, b);
    if ((_ == null ? void 0 : _.kind) !== "outbox") {
      ha || (ha = !0, (p = (m = ui.notifications) == null ? void 0 : m.warn) == null || p.call(m, "CyberCall kept messages queued by the encrypted build. Connect with the GM browser that originally opened that archive to deliver them."));
      return;
    }
    s = _.message;
  }
  const f = es(s, t.id, n);
  if (!f) return;
  const l = JSON.stringify([t.id, f.id]), d = await Fr(e, [{ origin: l, message: f }]);
  try {
    await t.unsetFlag(w, `${Ot}.${n}`);
  } catch (b) {
    console.warn("CyberCall saved the message and will retry clearing its outbox entry.", b);
  }
  if (d) {
    try {
      const b = game.messages.documentClass;
      await b.create({
        speaker: b.getSpeaker({ alias: "CyberCall" }),
        whisper: qr(f),
        content: rs(f.threadId),
        flags: { [w]: { archiveNotice: !0, archiveOrigin: l } }
      });
    } catch (b) {
      console.warn("CyberCall saved the message but could not create its chat card.", b);
    }
    return f;
  }
}
async function Hi(e) {
  const t = Fi(), n = Mi(t.map((l) => ({ id: l.id, flags: { [w]: { message: an(l).message } } })));
  if (!n.length) return !1;
  const a = new Set(n), s = new Set(t.filter((l) => a.has(l.id)).map((l) => an(l).origin)), f = game.messages.contents.filter((l) => {
    const d = sn(l);
    return d.archiveNotice ? s.has(d.archiveOrigin) : s.has(`chat:${l.id}`) && kr(l) && _r(l);
  });
  return f.length && mt() && await game.messages.documentClass.deleteDocuments(f.map((l) => l.id)), await qi(e, n), !0;
}
const ba = /* @__PURE__ */ new Set();
let ha = !1, _n, Yt, Ir = !1, Ar = !1;
const as = "cybercall.archiveChanged";
function Wi() {
  return Yt ?? (_n && _n === game.packs.get(za) ? Promise.resolve() : on());
}
async function Ji() {
  if (Ee()) {
    if (Yt) return Yt;
    await Wa(await Ha());
  }
}
function on(e = !1) {
  return mt() ? (Ar || (Ar = e), Ir = !0, Yt || (Yt = Promise.resolve().then(async () => {
    var n;
    const t = await Ha(!0);
    if (!(!t || !mt()))
      for (; Ir && mt(); ) {
        Ir = !1;
        let a = !1;
        (t !== _n || Ar) && (Ar = !1, await Wa(t), a = await Di(t), _n = t);
        const s = await Ki(t), f = await zi(t), l = [];
        for (const m of game.users.contents) {
          const p = m.getFlag(w, Ot) ?? {};
          for (const [b, _] of Object.entries(p)) {
            if (!mt()) return;
            try {
              const T = await Yi(t, m, b, _);
              T && l.push(T);
            } catch (T) {
              console.warn("CyberCall will retry the queued message.", T);
            }
          }
        }
        const d = await Hi(t), g = a || s || f || d;
        if (g || l.length) {
          const m = g ? [] : [...new Set(l.flatMap(qr))];
          (n = game.socket) == null || n.emit(vt, { action: "archiveChanged", targetUserIds: m }), typeof Hooks < "u" && Hooks.callAll(as, l);
        }
      }
  }).catch((t) => {
    _n = void 0, console.warn("CyberCall archive maintenance will retry.", t);
  }).finally(() => {
    Yt = void 0;
  }), Yt)) : Promise.resolve();
}
const mn = "messageHistoryRequest", er = "messageHistoryTransport", zn = 24e3, Zi = 15e3, ss = "archiveHistory";
let xt = null, Pe = null, or = () => {
}, Tn, vn = !1, cr = !1;
const xa = /* @__PURE__ */ new Map();
let Yn;
function kn() {
  var e;
  return (e = kt()) == null ? void 0 : e.getFlag(w, er);
}
async function Qi() {
  Ee() && (Yn ?? (Yn = qa()), game.user.getFlag(w, er) !== Yn.publicKey && await game.user.setFlag(w, er, Yn.publicKey));
}
function is() {
  var e;
  return !xt || xt.gmId !== ((e = kt()) == null ? void 0 : e.id) || xt.publicKey !== kn() ? [] : xt.messages.filter((t) => ir(t, game.user));
}
function os() {
  var e;
  return Ee() ? "" : kt() ? cr ? "CyberCall could not load messages. Use Refresh to try again." : !xt || xt.gmId !== ((e = kt()) == null ? void 0 : e.id) ? "Loading CyberCall messages…" : "" : "You can message other players. Archived history loads when a GM connects.";
}
function Xi(e) {
  or = e;
}
function Vr() {
  Pe && (clearTimeout(Pe.timeout), Pe.secretKey.fill(0)), Pe = null;
}
function eo() {
  Ee() || (clearTimeout(Tn), Tn = void 0, Vr(), xt = null, vn = !1, cr = !1, or([], null));
}
function Kr() {
  if (!(Ee() || !kt() || !xn(kn()))) {
    if (Pe) {
      vn = !0;
      return;
    }
    Tn || (Tn = setTimeout(() => {
      Tn = void 0, to();
    }, 250));
  }
}
async function to() {
  var f;
  const e = (f = kt()) == null ? void 0 : f.id, t = kn();
  if (!e || !xn(t) || Ee()) return;
  const n = qa(), a = { id: Bi(), gmId: e, publicKey: n.publicKey }, s = { request: a, gmPublicKey: t, secretKey: n.secretKey, chunks: /* @__PURE__ */ new Map() };
  Pe = s, s.timeout = setTimeout(() => Tr(s), Zi);
  try {
    await game.user.setFlag(w, mn, a);
  } catch {
    Tr(s);
  }
}
function Tr(e) {
  Pe === e && (Vr(), cr = !0, or(is(), null), vn && (vn = !1, Kr()));
}
async function no(e, t, n) {
  var p, b, _, T;
  if (!it() || n !== e.id || !e.active || Ee(e) || Number(e.role) < Number(game.settings.get(w, "minimumRole"))) return;
  const a = (b = (p = t.flags) == null ? void 0 : p[w]) == null ? void 0 : b[mn], s = e.getFlag(w, mn);
  if ((s == null ? void 0 : s.gmId) !== game.user.id || typeof s.id != "string" || !/^[A-Za-z0-9+/]{24}$/.test(s.id) || !xn(s.publicKey) || (a == null ? void 0 : a.id) !== s.id) return;
  const f = Date.now();
  if (f - (xa.get(e.id) ?? 0) < 200) return;
  xa.set(e.id, f), await Wi();
  const l = Yn;
  if (!l || l.publicKey !== kn() || !e.active || ((_ = e.getFlag(w, mn)) == null ? void 0 : _.id) !== s.id) return;
  const d = Ja().filter((F) => ir(F, e)), g = hn(new TextEncoder().encode(JSON.stringify(d))), m = Math.ceil(g.length / zn);
  for (let F = 0; F < m; F++) {
    if (!it() || !e.active || ((T = e.getFlag(w, mn)) == null ? void 0 : T.id) !== s.id) return;
    const Z = g.slice(F * zn, (F + 1) * zn), S = Oi({ kind: "history", requestId: s.id, index: F, total: m, chunk: Z }, s.publicKey, l.secretKey);
    game.socket.emit(vt, { action: ss, userId: e.id, requestId: s.id, envelope: S });
  }
}
function ro(e) {
  var a, s;
  if ((e == null ? void 0 : e.action) !== ss) return !1;
  if (e.userId !== game.user.id || !Pe || e.requestId !== Pe.request.id || Pe.request.gmId !== ((a = kt()) == null ? void 0 : a.id) || Pe.gmPublicKey !== kn() || typeof ((s = e.envelope) == null ? void 0 : s.ciphertext) != "string" || e.envelope.ciphertext.length > 34e3) return !0;
  const t = ja(e.envelope, Pe.gmPublicKey, Pe.secretKey);
  if ((t == null ? void 0 : t.kind) !== "history" || t.requestId !== Pe.request.id || !Number.isSafeInteger(t.index) || !Number.isSafeInteger(t.total) || t.index < 0 || t.index >= t.total || typeof t.chunk != "string" || t.chunk.length > zn || Pe.total !== void 0 && Pe.total !== t.total || (Pe.total = t.total, Pe.chunks.set(t.index, t.chunk), Pe.chunks.size !== Pe.total)) return !0;
  const n = Array.from({ length: Pe.total }, (f, l) => Pe.chunks.get(l));
  try {
    const f = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(Bt(n.join(""))));
    if (!Array.isArray(f)) throw new Error("Invalid CyberCall history.");
    const l = (xt == null ? void 0 : xt.messages) ?? null;
    xt = { gmId: Pe.request.gmId, publicKey: Pe.gmPublicKey, messages: f }, Vr(), cr = !1, or(f, l), vn && (vn = !1, Kr());
  } catch {
    Pe && Tr(Pe);
  }
  return !0;
}
const Pn = "playerContactDirectory", Sn = "playerPersonalContactDirectory";
function lr(e) {
  var t, n;
  return tt((n = (t = game.users) == null ? void 0 : t.get) == null ? void 0 : n.call(t, e));
}
function cs(e, t, n) {
  var s;
  const a = e == null ? void 0 : e.getFlag(w, t);
  return n ? (s = a == null ? void 0 : a.characters) == null ? void 0 : s[n] : a;
}
function zr(e, t) {
  return `flags.${w}.${e}${t ? `.characters.${t}` : ""}`;
}
function ao(e) {
  var n, a, s, f;
  const t = ((n = e.getFlag(w, Pn)) == null ? void 0 : n.playerId) ?? ((a = e.getFlag(w, Sn)) == null ? void 0 : a.playerId);
  return !!(t && ((s = game.user) != null && s.isGM || ((f = game.user) == null ? void 0 : f.id) === t));
}
function fr(e) {
  var t, n, a, s;
  return !e || !((t = game.user) != null && t.isGM) && ((n = game.user) == null ? void 0 : n.id) !== e ? null : ((s = (a = game.journal) == null ? void 0 : a.contents) == null ? void 0 : s.find(
    (f) => {
      var l;
      return ((l = f.getFlag(w, Sn)) == null ? void 0 : l.playerId) === e && f.testUserPermission(game.user, "OBSERVER");
    }
  )) ?? null;
}
function In(e) {
  const t = cs(fr(e), Sn, lr(e));
  return t != null && t.initialized ? Object.values(t.contacts ?? {}).map(Fe).filter((n) => n.name && n.number).sort((n, a) => n.name.localeCompare(a.name)) : null;
}
function ls(e) {
  const t = new Map((In(e) ?? []).map((n) => [n.id, n]));
  for (const n of ur(e)) t.set(n.id, n);
  return [...t.values()].sort((n, a) => n.name.localeCompare(a.name));
}
let Mn = null;
async function Yr() {
  var n, a;
  if (!((n = game.user) != null && n.isGM)) return;
  const e = (((a = game.users) == null ? void 0 : a.contents) ?? []).filter((s) => s.isGM && s.active).sort((s, f) => s.id.localeCompare(f.id))[0];
  if (e && e.id !== game.user.id) return;
  if (Mn) return Mn;
  const t = CONST.DOCUMENT_OWNERSHIP_LEVELS;
  Mn = (async () => {
    var s;
    for (const f of ((s = game.users) == null ? void 0 : s.contents) ?? [])
      f.isGM || fr(f.id) || await game.journal.documentClass.create({
        name: `CyberCall Personal Contacts · ${f.name}`,
        ownership: { default: t.NONE, [f.id]: t.OWNER },
        flags: { [w]: { [Sn]: { playerId: f.id, initialized: !1, contacts: {} } } }
      }, { render: !1 });
  })();
  try {
    await Mn;
  } finally {
    Mn = null;
  }
}
async function fs(e, t, n = null) {
  const a = fr(e);
  if (!a || !t) return !1;
  const s = zr(Sn, lr(e));
  return await a.update({
    [`${s}.initialized`]: !0,
    [`${s}.contacts.${n ? t : `-=${t}`}`]: n
  }, { render: !1 }), !0;
}
async function us(e, t) {
  const n = fr(e);
  if (!n) return !1;
  const a = In(e) ?? [], s = zr(Sn, lr(e)), f = { [`${s}.initialized`]: !0 }, l = new Set(t.map((d) => d.id));
  for (const d of t) f[`${s}.contacts.${d.id}`] = Fe(d);
  for (const d of a) l.has(d.id) || (f[`${s}.contacts.-=${d.id}`] = null);
  return await n.update(f, { render: !1 }), !0;
}
function ds(e) {
  var t, n, a, s;
  return !e || !((t = game.user) != null && t.isGM) && ((n = game.user) == null ? void 0 : n.id) !== e ? null : ((s = (a = game.journal) == null ? void 0 : a.contents) == null ? void 0 : s.find(
    (f) => {
      var l;
      return ((l = f.getFlag(w, Pn)) == null ? void 0 : l.playerId) === e && f.testUserPermission(game.user, "OBSERVER");
    }
  )) ?? null;
}
function ur(e) {
  var n;
  const t = ((n = cs(ds(e), Pn, lr(e))) == null ? void 0 : n.contacts) ?? {};
  return Object.values(t).map(Fe).filter((a) => a.name && a.number).sort((a, s) => a.name.localeCompare(s.name));
}
async function gs(e, t, n = null) {
  var g, m;
  if (!((g = game.user) != null && g.isGM)) return;
  const a = (m = game.users) == null ? void 0 : m.get(e);
  if (!a || a.isGM) return;
  const s = tt(a), f = ds(e);
  if (!f) {
    if (!n) return;
    const p = game.journal.documentClass, b = CONST.DOCUMENT_OWNERSHIP_LEVELS, _ = { contacts: { [t]: n } };
    await p.create({
      name: `CyberCall Contacts · ${a.name}`,
      ownership: { default: b.NONE, [e]: b.OBSERVER },
      flags: { [w]: { [Pn]: { playerId: e, ...s ? { characters: { [s]: _ } } : _ } } }
    }, { render: !1 });
    return;
  }
  const l = `${zr(Pn, s)}.contacts`, d = n ? t : `-=${t}`;
  await f.update({ [`${l}.${d}`]: n }, { render: !1 });
}
function so() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => t.isGM).map((t) => t.id);
}
function Ur(e) {
  return [...new Set(e.map((t) => String(t ?? "").trim()).filter(Boolean))];
}
function io(e) {
  const t = Array.isArray(e == null ? void 0 : e.userIds) ? e.userIds : e != null && e.userId ? [e.userId] : [], n = Ur(t);
  return n.length ? n : so();
}
function oo(e) {
  return !!(e != null && e.userId || Array.isArray(e == null ? void 0 : e.userIds) && e.userIds.length);
}
function Pr() {
  if (Ee()) return Ja().filter((t) => ir(t, game.user));
  const e = /* @__PURE__ */ new Map();
  for (const t of game.users.contents)
    for (const n of ns(t)) e.set(n.id, n);
  for (const t of is()) e.set(t.id, t);
  return [...e.values()];
}
async function Hr(e, t, n = {}) {
  var S;
  const a = Fe(e), s = String(t ?? "").trim();
  if (!s) return null;
  const f = game.user, l = n.recipientUserIds ? Ur(n.recipientUserIds) : io(e), d = !oo(e), g = n.conversationType === "group", m = Object.fromEntries(Ur([f == null ? void 0 : f.id, ...l]).map((k) => {
    var R, H, oe;
    return [
      k,
      ((R = n.participantActorIds) == null ? void 0 : R[k]) ?? tt((oe = (H = game.users) == null ? void 0 : H.get) == null ? void 0 : oe.call(H, k))
    ];
  })), p = String(n.threadId ?? Ln(e, f == null ? void 0 : f.id, { ...n, participantActorIds: m })), b = String(n.senderName ?? "").trim() || pt(f, "Unknown Sender"), _ = (f == null ? void 0 : f.isGM) === !0 ? "" : (S = f == null ? void 0 : f.character) == null ? void 0 : S.id, T = String(n.senderActorId ?? _ ?? "").trim(), F = String(n.senderNumber ?? "").trim(), Z = Lt({
    threadId: p,
    senderUserId: (f == null ? void 0 : f.id) ?? "",
    senderActorId: T,
    senderName: b,
    senderNumber: F,
    senderImage: String(n.senderImage ?? On(f)).trim(),
    recipientUserIds: l,
    participantActorIds: m,
    recipientActorIds: a.actorId ? [a.actorId] : [],
    recipientNumbers: n.recipientNumbers ?? (a.number ? [a.number] : []),
    contactName: String(n.contactName ?? a.name ?? ""),
    contactImage: String(n.contactImage ?? a.image ?? ""),
    contactUserId: String(n.contactUserId ?? a.userId ?? ""),
    contactManagedByGM: !g && (n.contactManagedByGM ?? (a.managedByGM === !0 || d)),
    contactIsNpc: !g && (n.contactIsNpc ?? (a.isNpc === !0 || d)),
    body: s,
    messageType: String(n.messageType ?? "text"),
    eventType: String(n.eventType ?? ""),
    conversationType: String(n.conversationType ?? "direct"),
    groupId: String(n.groupId ?? ""),
    groupName: String(n.groupName ?? ""),
    groupMemberUserIds: n.groupMemberUserIds ?? [],
    groupMemberNames: n.groupMemberNames ?? [],
    groupNpcMembers: n.groupNpcMembers ?? [],
    schemaVersion: Ea
  });
  return Vi(Z);
}
async function co(e, t, n = {}) {
  return Hr(e, t, {
    ...n,
    messageType: n.messageType ?? "event"
  });
}
let K = null, Q = null, dt = null, pn = null, Mt = null, zt = "personal", ms = "", Et = "", Hn = !1, rn = !1, Wn = 0, Ht = null, Gr = 0, yn = null;
function Nt(e = "", t = null) {
  Et = e, Hn = t === "message", rn = t === "group", Wn += 1;
}
function lo() {
  var e, t, n, a, s, f, l, d;
  return Rt({
    callerName: ((e = K == null ? void 0 : K.callData) == null ? void 0 : e.callerName) ?? et.callerName,
    subtitle: ((t = K == null ? void 0 : K.callData) == null ? void 0 : t.subtitle) ?? et.subtitle,
    image: ((n = K == null ? void 0 : K.callData) == null ? void 0 : n.image) ?? "",
    message: ((a = K == null ? void 0 : K.callData) == null ? void 0 : a.message) ?? et.message,
    signal: ((s = K == null ? void 0 : K.callData) == null ? void 0 : s.signal) ?? game.settings.get(w, "defaultSignal"),
    variant: ((f = K == null ? void 0 : K.callData) == null ? void 0 : f.variant) ?? "standard",
    fullscreen: ((l = K == null ? void 0 : K.callData) == null ? void 0 : l.fullscreen) ?? !1,
    ringing: ((d = K == null ? void 0 : K.callData) == null ? void 0 : d.ringing) ?? !0
  });
}
function fo() {
  var e;
  return (((e = game.actors) == null ? void 0 : e.contents) ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    img: t.img ?? ""
  })).sort((t, n) => t.name.localeCompare(n.name));
}
function ps() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => !t.isGM).map((t) => ({
    id: t.id,
    name: pt(t, "Unknown Player"),
    active: t.active === !0
  })).sort((t, n) => t.name.localeCompare(n.name));
}
function uo() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => {
    var n;
    return !t.isGM && t.id !== ((n = game.user) == null ? void 0 : n.id);
  }).map((t) => ({
    id: String(t.id),
    name: pt(t, "Unknown Player"),
    active: t.active === !0
  })).sort((t, n) => t.name.localeCompare(n.name));
}
function go(e, t) {
  var f, l, d;
  const n = /* @__PURE__ */ new Map(), a = Gn(), s = [...e, ...t.filter((g) => !g.isGroup && !g.contact.userId && (g.contact.isNpc || g.isNpcRouted)).map((g) => {
    var m;
    return {
      ...g.contact,
      actorId: (m = a[g.id]) == null ? void 0 : m.actorId
    };
  })];
  for (const g of s) {
    const { actorId: m, name: p, number: b } = g;
    !m || !p || g.userId || n.has(m) || (f = game.user) != null && f.isGM && !((d = (l = game.actors) == null ? void 0 : l.get) != null && d.call(l, m)) || n.set(m, { actorId: m, name: p, number: b });
  }
  return [...n.values()].sort((g, m) => g.name.localeCompare(m.name));
}
function mo() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => {
    var n;
    return t.id !== ((n = game.user) == null ? void 0 : n.id);
  }).map((t) => Ia(t, "Unknown Player")).sort((t, n) => t.name.localeCompare(n.name));
}
function Dn() {
  var e, t;
  return String(((e = game.world) == null ? void 0 : e.id) ?? ((t = game.world) == null ? void 0 : t.title) ?? "default");
}
function Wr() {
  const e = Dn(), t = tt(game.user);
  return t ? `${e}:actor:${t}` : e;
}
function Jr() {
  const e = game.settings.get(w, "contacts");
  return Array.isArray(e) ? { [Dn()]: e } : !e || typeof e != "object" ? {} : e;
}
function Zr() {
  var t, n;
  if (!((t = game.user) != null && t.isGM)) {
    const a = In((n = game.user) == null ? void 0 : n.id);
    if (a !== null) return a;
  }
  const e = Jr()[Wr()];
  return Array.isArray(e) ? e.map(Fe).filter((a) => a.name && a.number).sort((a, s) => a.name.localeCompare(s.name)) : [];
}
function dr() {
  var t, n;
  const e = (t = game.user) != null && t.isGM ? [] : ur((n = game.user) == null ? void 0 : n.id);
  return [
    ...Zr(),
    ...e.map((a) => ({ ...a, assignedToPlayer: !0 }))
  ].sort((a, s) => a.name.localeCompare(s.name));
}
function ys() {
  var n;
  if (!((n = game.user) != null && n.isGM)) return [];
  const e = ps(), t = e.find((a) => a.id === ms) ?? e[0];
  return e.map((a) => ({ ...a, selected: a.id === (t == null ? void 0 : t.id) }));
}
function Fn() {
  var e;
  return ((e = ys().find((t) => t.selected)) == null ? void 0 : e.id) ?? "";
}
function po(e) {
  return e === "player" ? ls(Fn()) : e === "group" ? Jt() : dr();
}
function Jt() {
  if (Array.isArray(yn))
    return yn.map(Fe).filter((t) => t.name && t.number).sort((t, n) => t.name.localeCompare(n.name));
  const e = game.settings.get(w, "groupContacts");
  return Array.isArray(e) ? e.map(Fe).filter((t) => t.name && t.number).sort((t, n) => t.name.localeCompare(n.name)) : [];
}
function Qr() {
  const e = /* @__PURE__ */ new Map();
  for (const t of [...mo(), ...Jt(), ...dr()]) {
    const n = t.userId ? `user:${t.userId}` : `number:${t.number || t.id}`;
    e.has(n) || e.set(n, t);
  }
  return [...e.values()].sort((t, n) => t.name.localeCompare(n.name));
}
async function bs(e) {
  var n;
  const t = Wr();
  (n = game.user) != null && n.isGM || await us(game.user.id, e), await game.settings.set(w, "contacts", {
    ...Jr(),
    [t]: e.map(Fe)
  });
}
let Vn = null;
async function Xr() {
  var t, n;
  if ((t = game.user) != null && t.isGM || Vn || In((n = game.user) == null ? void 0 : n.id) !== null) return;
  const e = Jr()[Wr()];
  Vn = us(game.user.id, Array.isArray(e) ? e : []);
  try {
    await Vn;
  } finally {
    Vn = null;
  }
}
async function tr(e) {
  yn = e.map(Fe), await game.settings.set(w, "groupContacts", yn), game.socket.emit(vt, {
    action: "groupContactsChanged",
    contacts: yn
  });
}
function ea() {
  const e = game.settings.get(w, "messageReadState");
  return !e || typeof e != "object" || Array.isArray(e) ? {} : e;
}
function hs() {
  const e = game.settings.get(w, "messageDeletedBefore");
  return !e || typeof e != "object" || Array.isArray(e) ? {} : e;
}
function Gn() {
  const e = game.settings.get(w, "npcThreadBindings");
  return !e || typeof e != "object" || Array.isArray(e) ? {} : e;
}
async function Jn(e, t) {
  var a;
  if (!((a = game.user) != null && a.isGM) || !e) return;
  const n = { ...Gn() };
  t === null ? delete n[e] : n[e] = { ...n[e] ?? {}, ...t }, await game.settings.set(w, "npcThreadBindings", n);
}
function gr() {
  const e = hs();
  return Pr().filter((t) => {
    const n = e[t.threadId];
    return !n || t.createdAt > n;
  });
}
function xs() {
  return Oa(gr(), Qr(), "", ea()).reduce((e, t) => e + Number(t.unreadCount ?? 0), 0);
}
async function yo(e, t = (/* @__PURE__ */ new Date()).toISOString()) {
  e && await game.settings.set(w, "messageReadState", {
    ...ea(),
    [e]: t
  });
}
async function Un() {
  !Et || !gr().some((e) => e.threadId === Et) || await yo(Et);
}
async function bo(e) {
  e && (await game.settings.set(w, "messageDeletedBefore", {
    ...hs(),
    [e]: (/* @__PURE__ */ new Date()).toISOString()
  }), Et === e && (Nt(), Mt && (Mt.contact = null), (Q == null ? void 0 : Q.mode) === "messages" && (Q.contact = null)), await ze(), await Qe());
}
async function ho(e, t, n = "personal", a = "", s = {}) {
  var m, p, b, _, T, F, Z, S, k, R;
  if (n === "player" && !((m = game.user) != null && m.isGM)) return !1;
  const f = s.actorId ? (p = game.actors) == null ? void 0 : p.get(s.actorId) : null, l = Fe({
    id: s.id || void 0,
    name: String(e ?? "").trim() || (f == null ? void 0 : f.name),
    number: t,
    image: $n() && (String(a ?? "").trim() || (f == null ? void 0 : f.img)) || "",
    actorId: $n() ? s.actorId : "",
    managedByGM: $n() ? s.managedByGM === !0 : !1,
    isNpc: $n() ? s.isNpc === !0 || s.managedByGM === !0 || !!s.actorId : !1
  });
  if (!l.name || !l.number)
    return (_ = (b = ui.notifications) == null ? void 0 : b.warn) == null || _.call(b, "Contact name and number are required."), !1;
  if (!gi(l.number, Qn()))
    return (F = (T = ui.notifications) == null ? void 0 : T.warn) == null || F.call(T, `Enter a phone number matching ${Qn()} (# = digit, A = letter, * = letter or digit).`), !1;
  if (n === "player") {
    const H = Fn();
    if (!H) return !1;
    const oe = In(H) ?? [];
    return !ur(H).some((ee) => ee.id === l.id) && oe.some((ee) => ee.id === l.id) ? await fs(H, l.id, l) : await gs(H, l.id, l), !0;
  }
  if (n === "group" && !game.user.isGM)
    return s.id ? !1 : ta() ? (game.socket.emit(vt, {
      action: "groupContactAdd",
      contact: l
    }), (R = (k = ui.notifications) == null ? void 0 : k.info) == null || R.call(k, "Group contact update sent to the GM."), !0) : ((S = (Z = ui.notifications) == null ? void 0 : Z.warn) == null || S.call(Z, "A GM must be connected to update group contacts."), !1);
  const d = n === "group" ? Jt() : Zr(), g = d.findIndex((H) => H.id === l.id);
  return g === -1 ? d.push(l) : d[g] = { ...d[g], ...l }, n === "group" ? await tr(d) : await bs(d), await Qe(), !0;
}
async function xo(e, t = "personal") {
  var n, a, s, f;
  if (t === "player") {
    const l = Fn(), d = ur(l).some((m) => m.id === e), g = (In(l) ?? []).some((m) => m.id === e);
    !d && g ? await fs(l, e) : await gs(l, e);
    return;
  } else if (t === "group") {
    if (!game.user.isGM) {
      if (!ta()) {
        (a = (n = ui.notifications) == null ? void 0 : n.warn) == null || a.call(n, "A GM must be connected to update group contacts.");
        return;
      }
      game.socket.emit(vt, {
        action: "groupContactRemove",
        contactId: e
      }), (f = (s = ui.notifications) == null ? void 0 : s.info) == null || f.call(s, "Group contact removal sent to the GM.");
      return;
    }
    await tr(Jt().filter((l) => l.id !== e));
  } else
    await bs(Zr().filter((l) => l.id !== e));
  await Qe();
}
function ta() {
  var e;
  return ((e = game.users) == null ? void 0 : e.some((t) => t.isGM && t.active)) ?? !1;
}
function An(e = game.user) {
  if (e != null && e.isGM) return !0;
  let t = CONST.USER_ROLES.PLAYER;
  try {
    t = game.settings.get(w, "minimumRole");
  } catch (n) {
    console.warn(`${w} | Permission setting unavailable, using Player role fallback.`, n);
  }
  return Number((e == null ? void 0 : e.role) ?? 0) >= Number(t);
}
function $n(e = game.user) {
  return !!(e != null && e.isGM);
}
function $t(e, t = null) {
  var n;
  return t != null && t[0] ? t[0] : t instanceof HTMLElement ? t : (n = e == null ? void 0 : e.element) != null && n[0] ? e.element[0] : (e == null ? void 0 : e.element) ?? null;
}
const vo = 24;
function vs(e) {
  var f, l, d;
  const t = $t(e), n = (f = t == null ? void 0 : t.querySelector) == null ? void 0 : f.call(t, ".cybercall-message-log");
  if (!(n instanceof HTMLElement)) return null;
  const a = (l = t.querySelector) == null ? void 0 : l.call(t, "[data-cybercall-active-thread]"), s = n.scrollHeight - n.clientHeight - n.scrollTop;
  return {
    threadId: String(((d = a == null ? void 0 : a.dataset) == null ? void 0 : d.cybercallActiveThread) ?? ""),
    scrollTop: n.scrollTop,
    stickToBottom: s <= vo
  };
}
function Co(e, t) {
  var m;
  const n = t.querySelector(".cybercall-message-log");
  if (!(n instanceof HTMLElement)) return;
  const a = e == null ? void 0 : e._cybercallMessageScrollState, s = t.querySelector("[data-cybercall-active-thread]"), f = String(((m = s == null ? void 0 : s.dataset) == null ? void 0 : m.cybercallActiveThread) ?? ""), l = !a || a.scrollToBottom === !0 || a.stickToBottom === !0 || a.threadId !== f;
  delete e._cybercallMessageScrollState;
  const d = {};
  e._cybercallMessageScrollRestoreToken = d;
  const g = () => {
    if (e._cybercallMessageScrollRestoreToken !== d || !n.isConnected) return;
    const p = Math.max(0, n.scrollHeight - n.clientHeight);
    n.scrollTop = l ? p : Math.min(a.scrollTop, p);
  };
  g(), requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      g(), e._cybercallMessageScrollRestoreToken === d && delete e._cybercallMessageScrollRestoreToken;
    });
  });
}
function Rn(e) {
  var a;
  const t = e.querySelector("[data-cybercall-active-thread]"), n = String(((a = t == null ? void 0 : t.dataset) == null ? void 0 : a.cybercallActiveThread) ?? "");
  return n ? `thread:${n}` : e.querySelector("form[data-cybercall-group-form]") ? "new-group" : "new-message";
}
function Cs(e) {
  var d;
  const t = $t(e);
  if (!(t instanceof HTMLElement)) return null;
  const n = ((d = t.querySelector("[data-cybercall-active-thread]")) == null ? void 0 : d.dataset.cybercallCharacterId) ?? "", a = t.querySelector("form[data-cybercall-group-form]");
  if (a) {
    const g = a.elements.namedItem("groupName");
    return {
      key: Rn(t),
      characterId: n,
      groupName: (g == null ? void 0 : g.value) ?? "",
      groupMembers: [...a.querySelectorAll('input[type="checkbox"]:checked')].map((m) => `${m.name}:${m.value}`)
    };
  }
  const s = t.querySelector("form[data-cybercall-message-form]");
  if (!s) return null;
  const f = s.elements.namedItem("body"), l = (g) => {
    var m;
    return ((m = s.elements.namedItem(g)) == null ? void 0 : m.value) ?? "";
  };
  return {
    key: Rn(t),
    characterId: n,
    body: (f == null ? void 0 : f.value) ?? "",
    contactId: l("contactId"),
    replyAs: l("replyAs"),
    sendAs: l("sendAs"),
    bodyWasFocused: document.activeElement === f,
    selectionStart: (f == null ? void 0 : f.selectionStart) ?? null,
    selectionEnd: (f == null ? void 0 : f.selectionEnd) ?? null
  };
}
function wo(e, t) {
  const n = e == null ? void 0 : e._cybercallMessageComposerState;
  if (delete e._cybercallMessageComposerState, !n || n.key !== Rn(t) || n.characterId !== tt(game.user)) return;
  const a = t.querySelector("form[data-cybercall-group-form]");
  if (a) {
    const d = a.elements.namedItem("groupName");
    d && (d.value = n.groupName ?? "");
    const g = new Set(n.groupMembers ?? []);
    a.querySelectorAll('input[type="checkbox"]').forEach((m) => {
      m.checked = g.has(`${m.name}:${m.value}`);
    });
    return;
  }
  const s = t.querySelector("form[data-cybercall-message-form]");
  if (!s) return;
  const f = (d, g) => {
    const m = s.elements.namedItem(d);
    m && [...m instanceof HTMLSelectElement ? m.options : []].some((p) => p.value === g) && (m.value = g);
  };
  f("contactId", n.contactId), f("replyAs", n.replyAs), f("sendAs", n.sendAs);
  const l = s.elements.namedItem("body");
  l && (l.value = n.body ?? "", n.bodyWasFocused && requestAnimationFrame(() => {
    l.isConnected && (l.focus({ preventScroll: !0 }), n.selectionStart !== null && n.selectionEnd !== null && l.setSelectionRange(n.selectionStart, n.selectionEnd));
  }));
}
function So(e, t = null) {
  const n = $t(e, t);
  if (!n) return;
  const a = n.closest(".cybercall-app, .cybercall-phone-app") ?? $t(e);
  a == null || a.classList.toggle("cybercall-fullscreen", e.callData.fullscreen), ar(a), a == null || a.classList.toggle("cybercall-ringing", e.callData.ringing && !e.callData.accepted), a == null || a.classList.toggle("cybercall-connected", e.callData.accepted), n.querySelectorAll("[data-cybercall-action]").forEach((s) => {
    s.addEventListener("click", async (f) => {
      const l = f.currentTarget.dataset.cybercallAction;
      if (l === "accept") {
        await Vo(e.callData.id);
        return;
      }
      if (l === "broadcast") {
        ia({
          ...e.callData,
          fullscreen: !0,
          ringing: !0
        });
        return;
      }
      (l === "decline" || l === "end") && await $s(e.callData.id);
    });
  });
}
function Io(e) {
  var n, a;
  const t = "form[data-cybercall-composer]";
  return (n = e == null ? void 0 : e.matches) != null && n.call(e, t) ? e : (a = e == null ? void 0 : e.querySelector) == null ? void 0 : a.call(e, t);
}
function Ao(e, t = null) {
  var l;
  const n = $t(e, t), a = Io(n);
  if (!n || !a) return;
  ar(n.closest(".cybercall-composer-app"));
  function s(d) {
    e._cybercallConsoleTab = d, n.querySelectorAll("[data-cybercall-console-panel]").forEach((g) => {
      g.hidden = g.dataset.cybercallConsolePanel !== d;
    }), n.querySelectorAll("[data-cybercall-console-tab]").forEach((g) => {
      g.setAttribute("aria-selected", String(g.dataset.cybercallConsoleTab === d));
    });
  }
  n.querySelectorAll("[data-cybercall-console-tab]").forEach((d) => {
    d.addEventListener("click", () => s(d.dataset.cybercallConsoleTab));
  }), s(e._cybercallConsoleTab ?? "transmission"), bi(n, a), jn(a);
  const f = n.querySelector("[data-cybercall-ringtone]");
  f && f.addEventListener("change", async (d) => {
    await Rs(d.currentTarget.value);
  }), a.addEventListener("input", () => jn(a)), (l = a.elements.actorId) == null || l.addEventListener("change", () => {
    var g;
    const d = (g = game.actors) == null ? void 0 : g.get(a.elements.actorId.value);
    d && (a.elements.callerName.value = d.name, a.elements.image.value = d.img ?? "");
  }), a.addEventListener("change", () => jn(a)), a.addEventListener("submit", (d) => {
    var g;
    if (d.preventDefault(), e._cybercallConsoleTab === "configuration") {
      (g = n.querySelector("[data-cybercall-save-configuration]")) == null || g.click();
      return;
    }
    Zt(Mr(a));
  }), n.querySelectorAll("[data-cybercall-compose-action]").forEach((d) => {
    d.addEventListener("click", async (g) => {
      var b, _, T, F;
      const m = g.currentTarget.dataset.cybercallComposeAction, p = Mr(a);
      if (m === "preview") {
        await Zt(p);
        return;
      }
      if (m === "broadcast") {
        await ia(p);
        return;
      }
      if (m === "close-active") {
        $s((b = K == null ? void 0 : K.callData) == null ? void 0 : b.id);
        return;
      }
      if (m === "browse-image") {
        const Z = a.elements.image, S = rr();
        if (!Z || !S) {
          (T = (_ = ui.notifications) == null ? void 0 : _.warn) == null || T.call(_, "Foundry FilePicker is unavailable.");
          return;
        }
        const k = new S({
          type: "image",
          current: Z.value,
          callback: (R) => {
            Z.value = R, Z.dispatchEvent(new Event("change", { bubbles: !0 }));
          }
        });
        typeof k.browse == "function" ? k.browse() : (F = k.render) == null || F.call(k, !0);
        return;
      }
      if (m === "reset") {
        a.reset(), jn(a);
        return;
      }
      m === "open-messages" && await Cn(), m === "open-contacts" && (zt = "group", await pr());
    });
  });
}
function No(e) {
  var t;
  return (t = e == null ? void 0 : e.querySelector) == null ? void 0 : t.call(e, "form[data-cybercall-contacts-form]");
}
function Mo(e, t = null) {
  var b, _, T, F, Z;
  const n = $t(e, t), a = No(n);
  if (!n) return;
  const s = n.querySelector("[data-cybercall-ringtone]");
  if (s && s.addEventListener("change", async (S) => {
    await Rs(S.currentTarget.value);
  }), (b = n.querySelector("[data-cybercall-message-sound]")) == null || b.addEventListener("change", async (S) => {
    await vi(S.currentTarget.value);
  }), !a) return;
  _a(n), (_ = a.querySelector("[data-cybercall-contact-browse]")) == null || _.addEventListener("click", () => {
    var H, oe;
    if (!((H = game.user) != null && H.isGM)) return;
    const S = a.elements.image, k = rr();
    if (!S || !k) return;
    const R = new k({
      type: "image",
      current: S.value,
      callback: (be) => {
        S.value = be, S.dispatchEvent(new Event("change", { bubbles: !0 }));
      }
    });
    typeof R.browse == "function" ? R.browse() : (oe = R.render) == null || oe.call(R, !0);
  });
  const f = (S) => {
    n.querySelectorAll("[data-cybercall-contact-row]").forEach((k) => {
      k.classList.toggle("selected", k.dataset.cybercallContactRow === S);
    });
  };
  f(e.selectedContactId);
  const l = n.querySelector("[data-cybercall-contact-search]");
  if (l) {
    l.value = e.contactSearch ?? "";
    const S = () => {
      e.contactSearch = l.value;
      const k = l.value.trim().toLocaleLowerCase();
      n.querySelectorAll("[data-cybercall-contact-panel]").forEach((R) => {
        const H = [...R.querySelectorAll("[data-cybercall-contact-row]")];
        for (const be of H) {
          const ee = be.querySelector(".cybercall-contact-id").textContent;
          be.hidden = !ee.toLocaleLowerCase().includes(k);
        }
        const oe = R.querySelector("[data-cybercall-empty-search]");
        oe && (oe.hidden = !H.length || H.some((be) => !be.hidden));
      });
    };
    l.addEventListener("input", S), S();
  }
  a.addEventListener("submit", async (S) => {
    var H, oe, be;
    S.preventDefault();
    const k = new FormData(a), R = String(k.get("scope") ?? zt);
    m.disabled = !0;
    try {
      await ho(k.get("name"), k.get("number"), R, k.get("image"), {
        id: k.get("contactId"),
        actorId: k.get("actorId"),
        managedByGM: k.get("managedByGM") === "on",
        isNpc: k.get("managedByGM") === "on" || !!k.get("actorId")
      }) && (p(), (H = a.elements.name) == null || H.focus());
    } catch (ee) {
      console.warn(`${w} | Could not save contact.`, ee), (be = (oe = ui.notifications) == null ? void 0 : oe.error) == null || be.call(oe, "CyberCall could not save this contact.");
    } finally {
      m.disabled = !1;
    }
  });
  const d = n.querySelector("[data-cybercall-contact-player]");
  d == null || d.addEventListener("change", () => {
    ms = d.value, Qe();
  });
  const g = a.closest("details"), m = a.querySelector('button[type="submit"]');
  function p() {
    a.reset(), a.elements.scope.value = zt, m.textContent = "Add Contact", g && (g.querySelector("summary").textContent = "Add contact");
  }
  (T = a.querySelector("[data-cybercall-cancel-contact]")) == null || T.addEventListener("click", () => {
    p(), g && (g.open = !1);
  }), (F = a.elements.actorId) == null || F.addEventListener("change", () => {
    var k;
    const S = (k = game.actors) == null ? void 0 : k.get(a.elements.actorId.value);
    S && (a.elements.name.value || (a.elements.name.value = S.name), a.elements.image && !a.elements.image.value && (a.elements.image.value = S.img ?? ""), a.elements.managedByGM && (a.elements.managedByGM.checked = !0));
  }), n.querySelectorAll("[data-cybercall-contact-tab]").forEach((S) => {
    S.addEventListener("click", (k) => {
      var oe;
      const R = k.currentTarget.dataset.cybercallContactTab;
      if (R === "player" && !((oe = game.user) != null && oe.isGM) || R === zt) return;
      zt = R, p(), g && (g.open = !1);
      const H = R !== "player" || !!Fn();
      g && (g.hidden = !H), n.querySelectorAll("[data-cybercall-contact-tab]").forEach((be) => {
        be.classList.toggle("active", be.dataset.cybercallContactTab === zt);
      }), n.querySelectorAll("[data-cybercall-contact-panel]").forEach((be) => {
        be.hidden = be.dataset.cybercallContactPanel !== zt;
      });
    });
  }), n.querySelectorAll("[data-cybercall-contact-action]").forEach((S) => {
    S.addEventListener("click", async (k) => {
      var $e, Ge, Ne;
      const R = k.currentTarget.dataset.cybercallContactAction, H = k.currentTarget.dataset.contactId, oe = k.currentTarget.dataset.contactScope ?? "personal", ee = po(oe).find((le) => le.id === H);
      if (R === "edit" && ee && (($e = game.user) != null && $e.isGM)) {
        if (!g || !a.elements.contactId) return;
        a.elements.contactId.value = ee.id, a.elements.name.value = ee.name, a.elements.number.value = ee.number, a.elements.actorId.value = ee.actorId, a.elements.image.value = ee.image, a.elements.managedByGM.checked = ee.managedByGM, g.querySelector("summary").textContent = "Edit contact", m.textContent = "Save Contact", g.open = !0, a.elements.name.focus();
        return;
      }
      if (R === "remove" && ee && !("assignedToPlayer" in ee)) {
        try {
          await xo(H, oe);
        } catch (le) {
          console.warn(`${w} | Could not remove contact.`, le), (Ne = (Ge = ui.notifications) == null ? void 0 : Ge.error) == null || Ne.call(Ge, "CyberCall could not remove this contact.");
        }
        return;
      }
      if (ee && (R === "call" || R === "message") && (e.selectedContactId = H, f(H)), R === "call" && ee) {
        await Ho(ee);
        return;
      }
      R === "message" && ee && await Cn(ee);
    });
  }), (Z = n.querySelector("[data-cybercall-open-messages]")) == null || Z.addEventListener("click", async () => {
    await Cn();
  });
}
function ws(e) {
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "" : t.toLocaleString();
}
function Eo(e) {
  var p, b, _, T, F, Z, S;
  const t = Gn()[e.id] ?? null, n = ((p = game.user) == null ? void 0 : p.isGM) === !0, a = !!(!e.isGroup && e.contact && !e.contact.userId && (e.contact.isNpc || e.contact.managedByGM || e.isNpcRouted)), s = t != null && t.actorId ? (_ = (b = game.actors) == null ? void 0 : b.get) == null ? void 0 : _.call(b, t.actorId) : null, f = String((s == null ? void 0 : s.name) ?? (t == null ? void 0 : t.actorName) ?? "").trim(), l = String((t == null ? void 0 : t.image) ?? ((F = (T = s == null ? void 0 : s.prototypeToken) == null ? void 0 : T.texture) == null ? void 0 : F.src) ?? (s == null ? void 0 : s.img) ?? "").trim(), d = (t == null ? void 0 : t.revealPortrait) === !0, g = e.isNpcRouted === !0, m = t || g ? {
    ...e.contact,
    actorId: t && n ? String(t.actorId ?? e.contact.actorId ?? "") : e.contact.actorId,
    image: t && d ? l : ""
  } : e.contact;
  return {
    ...e,
    contact: m,
    image: !n && g ? t && d ? l : "" : e.image,
    canLinkNpc: n && a,
    showNpcLinkPanel: n && (a || !!t),
    hasNpcBinding: !!t,
    npcBindingName: f || ((Z = e.contact) == null ? void 0 : Z.name) || "Linked NPC",
    npcBindingImage: l,
    npcBindingInitials: At(f || ((S = e.contact) == null ? void 0 : S.name) || "NPC"),
    npcPortraitRevealed: d,
    npcBindingStatusLabel: t ? `Linked to ${f || "Actor"}` : "Unlinked NPC contact"
  };
}
function mr(e = null) {
  var Z, S, k;
  const t = Qr();
  let n = t;
  const a = e ?? n[0] ?? null;
  a && !n.some((R) => R.id === a.id || R.number === a.number) && (n = [...n, Fe(a)].sort((R, H) => R.name.localeCompare(H.name)));
  const s = Hn || rn ? "" : Et, f = Oa(gr(), n, s, ea()).map((R) => ({
    ...Eo(R),
    groupRoster: R.groupMemberNames.join(", "),
    messages: R.messages.map((H) => ({
      ...H,
      createdAtLabel: ws(H.createdAt)
    }))
  })), l = Hn || rn ? null : f.find((R) => R.id === Et) ?? null;
  l != null && l.contact && !n.some((R) => R.id === l.contact.id || R.number === l.contact.number) && (n = [...n, l.contact].sort((R, H) => R.name.localeCompare(H.name)));
  const d = ((Z = l == null ? void 0 : l.contact) == null ? void 0 : Z.id) ?? (a == null ? void 0 : a.id) ?? "", g = xs(), m = Ss(l, { excludeGMs: !1 }), p = To(l), b = As(), _ = ((S = game.user) == null ? void 0 : S.isGM) === !0 && !l && b.length > 1, T = uo(), F = rn ? go(t, f) : [];
  return {
    threads: f,
    hasThreads: f.length > 0,
    historyStatus: os(),
    pendingCount: Object.values(game.user.getFlag(w, Ot) ?? {}).filter(
      (R) => {
        var H;
        return (((H = R == null ? void 0 : R.participantActorIds) == null ? void 0 : H[game.user.id]) ?? "") === tt(game.user);
      }
    ).length,
    unreadCount: g,
    hasUnreadMessages: g > 0,
    activeThread: l,
    activeThreadId: (l == null ? void 0 : l.id) ?? s,
    characterId: tt(game.user),
    allContacts: n.map((R) => ({
      ...R,
      selected: R.id === d
    })),
    hasContacts: n.length > 0,
    selectedContactId: d,
    isThreadReply: !!l,
    showConversation: !!(l || Hn || rn || e),
    isComposingNewMessage: !l && !rn,
    isComposingNewGroup: rn,
    groupMemberChoices: T,
    groupNpcMemberChoices: F,
    hasGroupMemberChoices: T.length > 0 || F.length > 0,
    canDeleteThread: !!l,
    threadReplyLabel: l ? `${l.title}${l.subtitle ? ` (${l.subtitle})` : ""}` : "",
    canReplyAs: p.length > 1,
    replyAsChoices: p,
    canSendAs: _,
    sendAsChoices: b,
    activeThreadRecipientUserIds: m,
    showMessageTimestamps: game.settings.get(w, "showMessageTimestamps") === !0,
    gmViewPlayerMessagesEnabled: game.settings.get(w, "gmViewPlayerMessages") === !0,
    isFoundryV13Plus: Number(((k = game.release) == null ? void 0 : k.generation) ?? 0) >= 13
  };
}
function $o(e, t = mr()) {
  const n = String(new FormData(e).get("contactId") ?? "");
  return t.allContacts.find((a) => a.id === n) ?? null;
}
function Ss(e, t = {}) {
  var l, d, g;
  if (!((l = e == null ? void 0 : e.messages) != null && l.length)) return [];
  const n = String(((d = game.user) == null ? void 0 : d.id) ?? ""), a = new Set((((g = game.users) == null ? void 0 : g.contents) ?? []).filter((m) => m.isGM).map((m) => String(m.id))), s = /* @__PURE__ */ new Set(), f = e.isGroup ? e.messages.slice(-1) : e.messages;
  for (const m of f) {
    m.senderUserId && m.senderUserId !== n && !(t.excludeGMs && a.has(m.senderUserId)) && s.add(m.senderUserId);
    for (const p of m.recipientUserIds ?? [])
      p && p !== n && !(t.excludeGMs && a.has(p)) && s.add(p);
  }
  return [...s];
}
function _o(e) {
  var n;
  const t = {};
  for (const a of e.messages)
    for (const s of [a.senderUserId, ...a.recipientUserIds])
      t[s] = ((n = a.participantActorIds) == null ? void 0 : n[s]) ?? "";
  return t;
}
function Is() {
  var e;
  return (((e = game.users) == null ? void 0 : e.contents) ?? []).filter((t) => t.isGM).map((t) => String(t.id)).filter(Boolean);
}
function To(e) {
  var a, s, f, l;
  const t = !!((a = game.user) != null && a.isGM && (e != null && e.contact) && !e.contact.userId && (e.contact.isNpc || e.contact.managedByGM)), n = [{
    id: "self",
    label: pt(game.user, "Me"),
    selected: !t
  }];
  if (!((s = game.user) != null && s.isGM) || !(e != null && e.contact) || e.contact.userId) return n;
  if (e.isGroup) {
    for (const d of e.groupNpcMembers)
      (l = (f = game.actors) == null ? void 0 : f.get) != null && l.call(f, d.actorId) && n.push({ id: `npc:${d.actorId}`, label: d.name, selected: !1 });
    return n;
  }
  return n.push({
    id: "contact",
    label: e.contact.name,
    selected: t
  }), n;
}
function As() {
  var n, a;
  const e = [{
    id: "self",
    label: pt(game.user, "Me"),
    selected: !0,
    contact: null
  }];
  if (!((n = game.user) != null && n.isGM)) return e;
  const t = /* @__PURE__ */ new Set();
  for (const s of [...Jt(), ...dr()].map(Fe)) {
    if (!s.name || s.userId || !s.managedByGM && !s.actorId && !s.isNpc) continue;
    const f = s.actorId || s.number || s.id;
    t.has(f) || (t.add(f), e.push({
      id: f,
      label: s.name,
      selected: !1,
      contact: s
    }));
  }
  for (const s of ((a = game.actors) == null ? void 0 : a.contents) ?? []) {
    const f = `actor-${s.id}`;
    t.has(s.id) || t.has(f) || (t.add(f), e.push({
      id: f,
      label: s.name,
      selected: !1,
      contact: Fe({
        id: f,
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
function va(e) {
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
function Uo(e, t) {
  var f, l, d, g, m;
  const n = new FormData(e);
  if (t) {
    const p = String(n.get("replyAs") ?? "self");
    if (t.isGroup) {
      const b = t.groupNpcMembers.find((_) => `npc:${_.actorId}` === p);
      return (f = game.user) != null && f.isGM && b && ((d = (l = game.actors) == null ? void 0 : l.get) != null && d.call(l, b.actorId)) ? { senderName: b.name, senderNumber: b.number, senderActorId: b.actorId, senderImage: "" } : {};
    }
    return p === "contact" && ((g = game.user) != null && g.isGM) && t.contact ? va(t.contact) : {};
  }
  const a = String(n.get("sendAs") ?? "self");
  if (a === "self" || !((m = game.user) != null && m.isGM)) return {};
  const s = As().find((p) => p.id === a);
  return va(s == null ? void 0 : s.contact);
}
function Po(e) {
  var n, a, s, f, l;
  const t = globalThis.TextEditor ?? ((s = (a = (n = globalThis.foundry) == null ? void 0 : n.applications) == null ? void 0 : a.ux) == null ? void 0 : s.TextEditor);
  try {
    const d = (f = t == null ? void 0 : t.getDragEventData) == null ? void 0 : f.call(t, e);
    if (d && Object.keys(d).length) return d;
  } catch {
  }
  try {
    return JSON.parse(((l = e.dataTransfer) == null ? void 0 : l.getData("text/plain")) || "{}");
  } catch {
    return {};
  }
}
function Ca(e) {
  var n, a, s, f, l, d;
  const t = String(
    ((n = e == null ? void 0 : e.getTextureSrc) == null ? void 0 : n.call(e)) || ((a = e == null ? void 0 : e.texture) == null ? void 0 : a.src) || ((f = (s = e == null ? void 0 : e.document) == null ? void 0 : s.texture) == null ? void 0 : f.src) || ((d = (l = e == null ? void 0 : e.prototypeToken) == null ? void 0 : l.texture) == null ? void 0 : d.src) || (e == null ? void 0 : e.img) || ""
  ).trim();
  return t.includes("*") ? String((e == null ? void 0 : e.img) ?? "").trim() : t;
}
async function Go(e) {
  var l, d, g, m, p, b, _, T;
  const t = Po(e), n = globalThis.fromUuid;
  let a = t.uuid && n ? await n(t.uuid) : null;
  !a && t.sceneId && t.tokenId && (a = ((p = (m = (g = (d = (l = game.scenes) == null ? void 0 : l.get) == null ? void 0 : d.call(l, t.sceneId)) == null ? void 0 : g.tokens) == null ? void 0 : m.get) == null ? void 0 : p.call(m, t.tokenId)) ?? null);
  const s = String(
    ((b = a == null ? void 0 : a.actor) == null ? void 0 : b.id) || (a == null ? void 0 : a.actorId) || ((a == null ? void 0 : a.documentName) === "Actor" ? a.id : "") || t.actorId || (t.type === "Actor" ? t.id : "") || ""
  ).trim(), f = (a == null ? void 0 : a.documentName) === "Actor" ? a : (a == null ? void 0 : a.actor) ?? (s ? (T = (_ = game.actors) == null ? void 0 : _.get) == null ? void 0 : T.call(_, s) : null);
  return f ? {
    actorId: String(f.id ?? s),
    actorUuid: String(f.uuid ?? `Actor.${f.id ?? s}`),
    actorName: String(f.name ?? "Linked NPC"),
    image: Ca(a) || Ca(f),
    revealPortrait: !1,
    linkedAt: (/* @__PURE__ */ new Date()).toISOString()
  } : null;
}
async function Ro(e, t) {
  var a, s, f, l, d;
  if (!((a = game.user) != null && a.isGM) || !t) return;
  e.preventDefault(), e.stopPropagation();
  const n = await Go(e);
  if (!n) {
    (f = (s = ui.notifications) == null ? void 0 : s.warn) == null || f.call(s, "Drop an Actor or an Actor-backed Token to link this NPC contact.");
    return;
  }
  await Jn(t, n), (d = (l = ui.notifications) == null ? void 0 : l.info) == null || d.call(l, `Linked this NPC conversation to ${n.actorName}.`), await ze();
}
async function Bo(e, t) {
  var R, H, oe, be, ee;
  const n = new FormData(e), a = String(n.get("groupName") ?? "").trim(), s = mr(), f = new Set(n.getAll("memberUserIds")), l = new Set(n.getAll("memberActorIds")), d = s.groupMemberChoices.filter(($e) => f.has($e.id)).map(($e) => $e.id), g = s.groupNpcMemberChoices.filter(($e) => l.has($e.actorId));
  if (!a) {
    (H = (R = ui.notifications) == null ? void 0 : R.warn) == null || H.call(R, "Enter a name for the group chat.");
    return;
  }
  if (!d.length && !g.length) {
    (be = (oe = ui.notifications) == null ? void 0 : oe.warn) == null || be.call(oe, "Select at least one player or linked NPC for the group chat.");
    return;
  }
  const m = String(((ee = game.user) == null ? void 0 : ee.id) ?? ""), p = [...new Set([m, ...d].filter(Boolean))], b = [
    ...p.map(($e) => {
      var Ge, Ne;
      return pt((Ne = (Ge = game.users) == null ? void 0 : Ge.get) == null ? void 0 : Ne.call(Ge, $e));
    }),
    ...g.map(($e) => $e.name)
  ].filter(Boolean), _ = [.../* @__PURE__ */ new Set([...d, ...g.length ? Is() : []])].filter(($e) => $e !== m), T = wn(), F = Ii(T), Z = pt(game.user, "A player"), S = {
    id: `group-${T}`,
    name: a,
    number: `${p.length + g.length} members`,
    userIds: _,
    isGroup: !0
  };
  await Hr(S, `${Z} created the group.`, {
    threadId: F,
    recipientUserIds: _,
    recipientNumbers: [],
    messageType: "event",
    eventType: "group-created",
    conversationType: "group",
    groupId: T,
    groupName: a,
    groupMemberUserIds: p,
    groupMemberNames: b,
    groupNpcMembers: g
  }) && (Nt(F), t && (t.contact = S), (Q == null ? void 0 : Q.mode) === "messages" && (Q.contact = S), await Un(), await ze());
}
function Oo(e, t = null) {
  var d;
  const n = $t(e, t);
  if (!n) return;
  const a = ((d = n.querySelector("[data-cybercall-active-thread]")) == null ? void 0 : d.dataset.cybercallCharacterId) ?? "";
  Co(e, n), wo(e, n), n.querySelectorAll("[data-cybercall-npc-link-drop]").forEach((g) => {
    g.addEventListener("dragover", (m) => {
      var p;
      (p = game.user) != null && p.isGM && (m.preventDefault(), m.dataTransfer.dropEffect = "link", g.classList.add("drag-over"));
    }), g.addEventListener("dragleave", () => g.classList.remove("drag-over")), g.addEventListener("drop", async (m) => {
      g.classList.remove("drag-over");
      const p = g.dataset.cybercallNpcThreadId || g.dataset.cybercallThreadId || Et;
      await Ro(m, p);
    });
  }), n.querySelectorAll("[data-cybercall-npc-action]").forEach((g) => {
    g.addEventListener("click", async (m) => {
      var T, F, Z, S, k;
      m.preventDefault(), m.stopPropagation();
      const p = m.currentTarget.dataset.cybercallNpcAction, b = m.currentTarget.dataset.cybercallNpcThreadId || Et, _ = Gn()[b];
      if (p === "toggle-reveal" && _) {
        await Jn(b, { revealPortrait: _.revealPortrait !== !0 }), await ze();
        return;
      }
      if (p === "unlink" && _) {
        await Jn(b, null), (F = (T = ui.notifications) == null ? void 0 : T.info) == null || F.call(T, "NPC identity link removed."), await ze();
        return;
      }
      p === "change" && ((Z = m.currentTarget.closest("[data-cybercall-npc-link-drop]")) == null || Z.classList.add("awaiting-drop"), (k = (S = ui.notifications) == null ? void 0 : S.info) == null || k.call(S, "Drag a different Actor or Token onto the NPC identity panel."));
    });
  }), n.querySelectorAll("[data-cybercall-thread-id]").forEach((g) => {
    g.addEventListener("click", async (m) => {
      Nt(m.currentTarget.dataset.cybercallThreadId), await Un(), await ze();
    });
  }), n.querySelectorAll("[data-cybercall-message-action]").forEach((g) => {
    g.addEventListener("click", async (m) => {
      var b;
      const p = m.currentTarget.dataset.cybercallMessageAction;
      if (p === "back") {
        Nt(), e.contact = null, await ze();
        return;
      }
      if (p === "refresh") {
        Nn(), await ze();
        return;
      }
      if (p === "open-calls") {
        await Ts();
        return;
      }
      if (p === "new") {
        Nt("", "message"), e.contact = null, await ze({ composerState: null });
        return;
      }
      if (p === "new-group") {
        Nt("", "group"), Mt && (Mt.contact = null), (Q == null ? void 0 : Q.mode) === "messages" && (Q.contact = null), await ze();
        return;
      }
      if (p === "delete-thread") {
        m.preventDefault(), m.stopPropagation();
        const _ = n.querySelector("[data-cybercall-active-thread]"), T = Et || ((b = _ == null ? void 0 : _.dataset) == null ? void 0 : b.cybercallActiveThread) || "";
        if (!T) return;
        if (e._cybercallPendingDeleteThreadId !== T) {
          e._cybercallPendingDeleteThreadId = T, m.currentTarget.classList.add("confirming"), m.currentTarget.textContent = "Confirm Delete", m.currentTarget.setAttribute("aria-label", "Confirm delete thread"), m.currentTarget.title = "Click again to delete this thread";
          return;
        }
        e._cybercallPendingDeleteThreadId = "", await bo(T);
      }
    });
  });
  const s = n.querySelector("form[data-cybercall-group-form]");
  s == null || s.addEventListener("submit", async (g) => {
    g.preventDefault(), a === tt(game.user) && await Bo(s, e);
  });
  const f = n.querySelector("form[data-cybercall-message-form]"), l = Wn;
  f == null || f.addEventListener("submit", async (g) => {
    var be, ee, $e, Ge, Ne, le, ke, Ie, Ve, ot, _e;
    if (g.preventDefault(), l !== Wn || a !== tt(game.user)) return;
    const m = mr(), p = !f.elements.namedItem("contactId"), b = p ? m.activeThread : null;
    if (p && (!b || Rn(n) !== `thread:${b.id}`)) return;
    const _ = (b == null ? void 0 : b.contact) ?? $o(f, m), T = ((be = f.elements.body) == null ? void 0 : be.value) ?? "", F = b != null && b.isGroup ? (ee = f.elements.replyAs) == null ? void 0 : ee.value : "", Z = F ? {
      key: Rn(n),
      characterId: a,
      replyAs: F
    } : null, S = Uo(f, b), k = (b == null ? void 0 : b.isGroup) || !!(b != null && b.contact && !b.contact.userId && (b.contact.managedByGM || b.contact.isNpc)), R = b ? Ss(b, { excludeGMs: (($e = game.user) == null ? void 0 : $e.isGM) === !0 && !k }) : null;
    if (!_) {
      (Ne = (Ge = ui.notifications) == null ? void 0 : Ge.warn) == null || Ne.call(Ge, "Select a contact before sending a message.");
      return;
    }
    const H = (b == null ? void 0 : b.id) ?? Ln(_, (le = game.user) == null ? void 0 : le.id, S);
    if (await Hr(_, T, {
      ...S,
      threadId: H,
      participantActorIds: b ? _o(b) : void 0,
      recipientUserIds: b != null && b.isGroup || R != null && R.length ? R : void 0,
      recipientNumbers: S.senderNumber ? [] : void 0,
      conversationType: b != null && b.isGroup ? "group" : "direct",
      groupId: (b == null ? void 0 : b.groupId) ?? "",
      groupName: (b == null ? void 0 : b.groupName) ?? "",
      groupMemberUserIds: (b == null ? void 0 : b.groupMemberUserIds) ?? [],
      groupMemberNames: (b == null ? void 0 : b.groupMemberNames) ?? [],
      groupNpcMembers: (b == null ? void 0 : b.groupNpcMembers) ?? []
    })) {
      if ((ke = game.user) != null && ke.isGM && !b && S.senderActorId && !Gn()[H]) {
        const Ue = (Ve = (Ie = game.actors) == null ? void 0 : Ie.get) == null ? void 0 : Ve.call(Ie, S.senderActorId);
        Ue && await Jn(H, {
          actorId: Ue.id,
          actorUuid: Ue.uuid ?? `Actor.${Ue.id}`,
          actorName: Ue.name,
          image: S.senderImage || ((_e = (ot = Ue.prototypeToken) == null ? void 0 : ot.texture) == null ? void 0 : _e.src) || Ue.img || "",
          revealPortrait: !1,
          linkedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
      l === Wn && (Nt(H), e && (e.contact = _), (Q == null ? void 0 : Q.mode) === "messages" && (Q.contact = _), f.elements.body.value = "", await Un(), await ze({ scrollToBottom: !0, composerState: Z }));
    }
  }), Un();
}
function Lo() {
  const e = /* @__PURE__ */ new Set(["outgoing", "connected", "ended", "missed"]), t = game.settings.get(w, "showMessageTimestamps") === !0;
  return gr().filter((n) => n.messageType === "event" && e.has(n.eventType)).sort((n, a) => a.createdAt.localeCompare(n.createdAt)).map((n) => ({
    body: n.body,
    eventType: n.eventType,
    createdAtLabel: t ? ws(n.createdAt) : ""
  }));
}
function ko(e, t = null) {
  const n = $t(e, t);
  ar(n == null ? void 0 : n.closest(".cybercall-phone-app")), n == null || n.querySelectorAll("[data-cybercall-screen]").forEach((a) => {
    a.addEventListener("click", () => {
      const s = a.dataset.cybercallScreen;
      s !== e.mode && (s === "messages" ? Cn() : sa(s));
    });
  });
}
const { CyberCallApplication: Do, CyberCallComposer: Fo, CyberCallPhone: Ns } = ri({
  moduleId: w,
  templatePath: ai,
  composerTemplatePath: si,
  contactsTemplatePath: ii,
  messagesTemplatePath: oi,
  phoneTemplatePath: ci,
  escapeHTML: Ga,
  getDefaultComposerData: lo,
  getActorChoices: fo,
  getPlayerChoices: ps,
  getContacts: dr,
  getGroupContacts: Jt,
  getMessageContext: mr,
  getCallHistory: Lo,
  messageHistoryStatus: os,
  bindPhoneNavigation: ko,
  getRingtoneChoices: Bs,
  getMessageSoundOptions: xi,
  getSoundPath: oa,
  getActiveContactsTab: () => zt,
  getContactsPlayerChoices: ys,
  getSelectedContactsPlayerId: Fn,
  getPlayerContacts: ls,
  canEditContactImages: $n,
  bindCallControls: So,
  bindComposerControls: Ao,
  bindContactsControls: Mo,
  bindMessagesControls: Oo,
  stopRinging: Bn,
  clearActiveCall: (e) => {
    K === e && (K = null);
  },
  clearActiveComposer: (e) => {
    dt === e && (dt = null);
  },
  clearActiveContacts: (e) => {
    pn === e && (pn = null);
  },
  clearActiveMessages: (e) => {
    Mt === e && (Mt = null);
  },
  clearActivePhone: (e) => {
    K === e && (K = null, Bn()), Q === e && (Q = null, pn = null, Mt = null);
  }
});
async function Zt(e = {}) {
  var a, s, f, l;
  if (!An())
    return (s = (a = ui.notifications) == null ? void 0 : a.warn) == null || s.call(a, "You do not have permission to open CyberCall transmissions."), null;
  await na();
  const t = Rt(e);
  !t.fullscreen && !game.user.isGM ? (Q ?? (Q = new Ns()), Us(Q), Q.callData = t, K = Q) : K = new Do(t, t.fullscreen ? { classes: ["cybercall-app", "cybercall-fullscreen"] } : {});
  const n = K;
  return await n.render(!0), K === n && ((f = n.callData) == null ? void 0 : f.id) === t.id && (Ps(n), (l = n.bringToFront) == null || l.call(n), Zo(n.callData)), n;
}
async function na() {
  if (!K) return;
  const e = K;
  if (K = null, e === Q) {
    Bn(), e.callData = null, pn = e.mode === "calls" ? e : null, Mt = e.mode === "messages" ? e : null, await e.render(!0);
    return;
  }
  await e.close();
}
function qo(e) {
  var t;
  return !!((t = K == null ? void 0 : K.callData) != null && t.id) && K.callData.id === e;
}
async function jo() {
  K && (await K.render(!0), Ps(K));
}
async function Ms(e) {
  qo(e) && (K.callData.accepted = !0, K.callData.ringing = !1, Bn(), await jo());
}
async function Vo(e) {
  if (!e) return;
  const t = K == null ? void 0 : K.callData;
  game.socket.emit(vt, {
    action: "acceptCall",
    callId: e
  });
  const n = Ms(e);
  _s(t, "connected"), await n;
}
async function Es(e) {
  var t;
  e && ((t = K == null ? void 0 : K.callData) != null && t.id) && K.callData.id !== e || await na();
}
async function $s(e) {
  const t = K == null ? void 0 : K.callData, n = t != null && t.accepted ? "ended" : "missed";
  game.socket.emit(vt, {
    action: "endCall",
    callId: e
  });
  const a = Es(e);
  _s(t, n), await a;
}
function Ko(e, t = "Player") {
  var a, s, f, l, d;
  const n = ((s = (a = game.users) == null ? void 0 : a.get) == null ? void 0 : s.call(a, e)) ?? ((d = (l = (f = game.users) == null ? void 0 : f.contents) == null ? void 0 : l.find) == null ? void 0 : d.call(l, (g) => g.id === e));
  return Ia(n ?? { id: e }, t);
}
function zo(e) {
  var t;
  return e ? e.contactNumber ? Qr().find((a) => a.number === e.contactNumber) ?? {
    id: `contact-${e.contactNumber}`,
    name: e.contactName || e.callerName,
    number: e.contactNumber,
    image: e.contactImage || e.image,
    actorId: e.contactActorId ?? "",
    managedByGM: !0,
    isNpc: !0
  } : (t = game.user) != null && t.isGM && e.callerUserId ? { ...Ko(e.callerUserId, e.callerName), name: e.callerName } : null : null;
}
function Yo(e, t) {
  var a;
  const n = /* @__PURE__ */ new Set();
  for (const s of (t == null ? void 0 : t.userIds) ?? []) n.add(String(s));
  if (t != null && t.userId && n.add(String(t.userId)), e != null && e.callerUserId && n.add(String(e.callerUserId)), !(t != null && t.userId) && (t != null && t.managedByGM || t != null && t.isNpc || e != null && e.contactNumber))
    for (const s of Is()) n.add(s);
  return n.delete(String(((a = game.user) == null ? void 0 : a.id) ?? "")), [...n].filter(Boolean);
}
async function Rr(e, t) {
  var l;
  const n = zo(e);
  if (!n) return null;
  const a = (e == null ? void 0 : e.callerUserId) || ((l = game.user) == null ? void 0 : l.id), s = e != null && e.callerUserId && typeof e.callerActorId == "string" ? { [e.callerUserId]: e.callerActorId } : void 0, f = {
    outgoing: `Outgoing call to ${n.name}.`,
    connected: `Call connected with ${n.name}.`,
    ended: `Call ended with ${n.name}.`,
    missed: `Call missed or declined with ${n.name}.`
  };
  return co(n, f[t] ?? "Call event.", {
    threadId: Ln(n, a, { participantActorIds: s }),
    participantActorIds: s,
    eventType: t,
    senderName: "CyberCall",
    senderNumber: n.number,
    senderActorId: n.actorId,
    recipientUserIds: Yo(e, n),
    recipientNumbers: n.userId ? [] : [n.number]
  });
}
function _s(e, t) {
  Rr(e, t).catch((n) => {
    console.warn(`${w} | Could not save call history for ${t}.`, n);
  });
}
async function Ho(e) {
  var d, g;
  if (game.user.isGM) {
    const m = {
      callerName: e.name,
      subtitle: `Comms ${e.number}`,
      image: e.image,
      message: `Opening channel ${e.number}...`,
      signal: game.settings.get(w, "defaultSignal"),
      variant: "standard",
      contactNumber: e.number,
      ringing: !1
    };
    return await Rr(m, "outgoing"), Zt(m);
  }
  if (!ta())
    return (g = (d = ui.notifications) == null ? void 0 : d.warn) == null || g.call(d, "No GM is connected to receive the CyberCall."), null;
  const t = wn(), n = On(game.user), a = pt(game.user, "Unknown Caller"), s = {
    id: t,
    signal: game.settings.get(w, "defaultSignal"),
    variant: "standard",
    fullscreen: !1,
    accepted: !1,
    allowBroadcast: !1,
    callerUserId: game.user.id,
    callerActorId: tt(game.user),
    contactNumber: e.number,
    contactName: e.name,
    contactImage: e.image,
    contactActorId: e.actorId,
    contactManagedByGM: e.managedByGM === !0,
    contactIsNpc: e.isNpc === !0
  }, f = Rt({
    ...s,
    callerName: e.name,
    subtitle: `Comms ${e.number}`,
    image: e.image,
    message: `Awaiting connection to ${e.name} on ${e.number}...`,
    canAccept: !1,
    canDecline: !1,
    outgoing: !0,
    ringing: !0
  }), l = Rt({
    ...s,
    callerName: a,
    subtitle: `Call request from ${a}`,
    image: n,
    message: `${a} is calling ${e.name} on ${e.number}.`,
    canAccept: !0,
    ringing: !0
  });
  return game.socket.emit(vt, {
    action: "playerCallRequest",
    callData: l
  }), await Rr(f, "outgoing"), Zt(f);
}
async function ra() {
  var e, t, n;
  return game.user.isGM ? (dt || (dt = new Fo()), dt.rendered || await dt.render(!0), (n = dt.bringToFront) == null || n.call(dt), dt) : ((t = (e = ui.notifications) == null ? void 0 : e.warn) == null || t.call(e, "Only the GM can open the CyberCall composer."), null);
}
async function pr() {
  var e, t, n, a;
  return An() ? K && !((n = game.user) != null && n.isGM) ? ((a = K.bringToFront) == null || a.call(K), K) : sa("calls") : ((t = (e = ui.notifications) == null ? void 0 : e.warn) == null || t.call(e, "You do not have permission to use CyberCall contacts."), null);
}
async function Qe() {
  !Q || Q.callData || Q.mode === "messages" || await Q.render(!0);
}
async function Cn(e = null) {
  var n, a;
  if (!An())
    return (a = (n = ui.notifications) == null ? void 0 : n.warn) == null || a.call(n, "You do not have permission to use CyberCall messages."), null;
  e && Nt(Ln(e)), Nn();
  const t = await sa("messages", e);
  return t != null && t.callData || await Un(), t;
}
async function aa(e) {
  return e && Nt(String(e)), Cn();
}
async function Ts() {
  var e;
  return (e = game.user) != null && e.isGM ? ra() : pr();
}
async function ze(e = {}) {
  !Q || Q.callData || Q.mode !== "messages" || (Q._cybercallMessageComposerState = e.composerState === void 0 ? Cs(Q) : e.composerState, Q._cybercallMessageScrollState = {
    ...vs(Q),
    scrollToBottom: e.scrollToBottom === !0
  }, await Q.render(!0));
}
function Us(e) {
  if (e.mode !== "messages" || e.callData) return;
  const t = Cs(e);
  t && (e._cybercallMessageComposerState = t);
  const n = vs(e);
  n && (e._cybercallMessageScrollState = n);
}
async function sa(e = "calls", t = null) {
  var a;
  e === "history" && Nn(), Q ? (Us(Q), (e !== Q.mode || t) && (Q.contact = t ?? Q.contact), Q.mode = e) : Q = new Ns(e, t), pn = e === "calls" ? Q : null, Mt = e === "messages" ? Q : null;
  const n = Q;
  return n.callData || await n.render(!0), (a = n.bringToFront) == null || a.call(n), n;
}
async function ia(e = {}) {
  var n, a;
  if (!game.user.isGM)
    return (a = (n = ui.notifications) == null ? void 0 : n.warn) == null || a.call(n, "Only the GM can broadcast CyberCalls to all players."), null;
  const t = Rt({
    ...e,
    fullscreen: e.fullscreen ?? !0,
    ringing: e.ringing ?? !0
  });
  return game.socket.emit(vt, {
    action: "openCall",
    callData: t,
    targetUserIds: t.targetUserIds
  }), Zt({ ...t, outgoing: !0 });
}
async function Wo(e) {
  var t, n, a, s, f;
  if (!(!e || ro(e))) {
    if (e.action === "archiveChanged") {
      (Ee() || !((t = e.targetUserIds) != null && t.length) || e.targetUserIds.includes(game.user.id)) && Nn();
      return;
    }
    if (e.action === "personalContactDirectories") {
      (n = game.user) != null && n.isGM && await Yr();
      return;
    }
    if (!(Array.isArray(e.targetUserIds) && e.targetUserIds.length && !e.targetUserIds.includes((a = game.user) == null ? void 0 : a.id)) && !(Array.isArray((s = e.callData) == null ? void 0 : s.targetUserIds) && e.callData.targetUserIds.length && !e.callData.targetUserIds.includes((f = game.user) == null ? void 0 : f.id))) {
      if (e.action === "openCall") {
        if (!An()) return;
        Zt(e.callData);
        return;
      }
      if (e.action === "playerCallRequest") {
        if (!game.user.isGM) return;
        Zt(e.callData);
        return;
      }
      if (e.action === "acceptCall") {
        Ms(e.callId);
        return;
      }
      if (e.action === "endCall") {
        Es(e.callId);
        return;
      }
      if (e.action === "groupContactAdd") {
        if (!game.user.isGM) return;
        const l = Fe({
          ...e.contact,
          image: ""
        });
        if (!l.name || !l.number) return;
        const d = Jt();
        d.push(l), await tr(d), await Qe();
        return;
      }
      if (e.action === "groupContactRemove") {
        if (!game.user.isGM) return;
        await tr(Jt().filter((l) => l.id !== e.contactId)), await Qe();
        return;
      }
      e.action === "groupContactsChanged" && (yn = Array.isArray(e.contacts) ? e.contacts.map(Fe) : null, await Qe());
    }
  }
}
function Ps(e) {
  var t, n;
  (t = e == null ? void 0 : e.callData) != null && t.fullscreen && ((n = e.setPosition) == null || n.call(e, {
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight
  }));
}
function Gs() {
  const e = game.settings.get(w, "ringSoundsByWorld");
  return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function Jo() {
  return /* @__PURE__ */ new Set([
    ...Object.keys(Or),
    ...Wt(game.settings.get(w, "customRingtones")).map((e) => e.path)
  ]);
}
function oa() {
  const e = Dn(), t = Gs(), n = Object.prototype.hasOwnProperty.call(t, e), a = String(n ? t[e] : game.settings.get(w, "ringSound") ?? "").trim();
  return Jo().has(a) ? a : $a;
}
async function Rs(e) {
  const t = Dn();
  await game.settings.set(w, "ringSoundsByWorld", {
    ...Gs(),
    [t]: String(e ?? "").trim()
  });
}
function Bs() {
  const e = oa(), t = Wt(game.settings.get(w, "customRingtones")), n = new Map(Object.entries(Or));
  for (const a of t)
    n.has(a.path) || n.set(a.path, a.label);
  return [...n].map(([a, s]) => ({
    value: a,
    label: s,
    selected: a === e
  }));
}
function Bn() {
  if (Gr += 1, !Ht) return;
  const e = Ht;
  Ht = null, typeof e.stop == "function" ? e.stop() : (e.pause(), e.currentTime = 0);
}
function Zo(e) {
  var f;
  if (Bn(), !e.ringing) return;
  const t = oa();
  if (!t) return;
  const a = 0.65 * (Math.max(0, Math.min(100, Number(game.settings.get(w, "ringVolume") ?? 100))) / 100), s = ((f = foundry == null ? void 0 : foundry.audio) == null ? void 0 : f.AudioHelper) ?? globalThis.AudioHelper;
  if (s != null && s.play) {
    const l = Gr;
    s.play({ src: t, volume: a, autoplay: !0, loop: !0, channel: "interface" }, !1).then((d) => {
      var g;
      l === Gr ? Ht = d : typeof (d == null ? void 0 : d.stop) == "function" ? d.stop() : (g = d == null ? void 0 : d.pause) == null || g.call(d);
    }).catch((d) => {
      console.warn(`${w} | Unable to play ringing sound.`, d);
    });
  } else {
    const l = Number(game.settings.get("core", "globalInterfaceVolume") ?? 0.5);
    Ht = new Audio(t), Ht.loop = !0, Ht.volume = a * l, Ht.play().catch((d) => {
      console.warn(`${w} | Unable to play ringing sound.`, d);
    });
  }
}
function Qo() {
  var d;
  const e = Pa();
  if (e) {
    const g = ((d = foundry == null ? void 0 : foundry.audio) == null ? void 0 : d.AudioHelper) ?? globalThis.AudioHelper;
    if (g != null && g.play)
      Promise.resolve(g.play({ src: e, volume: 0.65, loop: !1 }, !1)).catch((m) => console.warn(`${w} | Unable to play message notification sound.`, m));
    else {
      const m = new Audio(e);
      m.volume = 0.65 * Math.max(0, Math.min(1, Number(game.settings.get("core", "globalInterfaceVolume") ?? 0.5))), m.play().catch((p) => console.warn(`${w} | Unable to play message notification sound.`, p));
    }
    return;
  }
  const t = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!t) return;
  const n = new t(), a = Number(game.settings.get("core", "globalInterfaceVolume") ?? 0.5), s = Math.max(1e-4, Math.min(0.18, 0.18 * a)), f = (g, m, p) => {
    const b = n.createOscillator(), _ = n.createGain(), T = n.currentTime + m, F = T + p;
    b.type = "sine", b.frequency.setValueAtTime(g, T), b.frequency.exponentialRampToValueAtTime(g * 1.18, F), _.gain.setValueAtTime(1e-4, T), _.gain.exponentialRampToValueAtTime(s, T + 0.025), _.gain.exponentialRampToValueAtTime(1e-4, F), b.connect(_), _.connect(n.destination), b.start(T), b.stop(F);
  };
  (async () => {
    n.state === "suspended" && await n.resume(), f(620, 0, 0.16), f(930, 0.11, 0.2), window.setTimeout(() => {
      var g;
      return (g = n.close) == null ? void 0 : g.call(n);
    }, 500);
  })().catch(() => {
    var g;
    return (g = n.close) == null ? void 0 : g.call(n);
  });
}
function Xo(e) {
  var n, a, s, f, l;
  if (e.senderImage) return String(e.senderImage);
  if (e.contactIsNpc && e.senderNumber) return "";
  const t = ((a = (n = game.users) == null ? void 0 : n.get) == null ? void 0 : a.call(n, e.senderUserId)) ?? ((l = (f = (s = game.users) == null ? void 0 : s.contents) == null ? void 0 : f.find) == null ? void 0 : l.call(f, (d) => d.id === e.senderUserId));
  return (t == null ? void 0 : t.isGM) === !0 ? "" : On(t);
}
function wa(e) {
  e != null && e.isConnected && (e.classList.add("leaving"), window.setTimeout(() => e.remove(), 220));
}
function ec(e) {
  let t = document.querySelector("[data-cybercall-message-notifications]");
  t || (t = document.createElement("div"), t.className = "cybercall-message-notifications", t.dataset.cybercallMessageNotifications = "", t.setAttribute("aria-live", "polite"), document.body.append(t));
  const n = String(e.senderName || "New message").trim(), a = String(e.groupName || "").trim(), s = document.createElement("button");
  s.type = "button", s.className = "cybercall-incoming-message", s.title = "Open CyberCall conversation";
  const f = document.createElement("span");
  f.className = `cybercall-incoming-avatar ${Ra(e.senderUserId || n)}`;
  const l = Xo(e);
  if (l) {
    const b = document.createElement("img");
    b.src = l, b.alt = "", f.append(b);
  } else
    f.textContent = At(n);
  const d = document.createElement("i");
  d.className = "fa-solid fa-message cybercall-incoming-badge", d.setAttribute("aria-hidden", "true"), f.append(d);
  const g = document.createElement("span");
  g.className = "cybercall-incoming-copy";
  const m = document.createElement("strong");
  m.textContent = a ? `${n} · ${a}` : n;
  const p = document.createElement("small");
  p.textContent = "New CyberCall message", g.append(m, p), s.append(f, g), s.addEventListener("click", () => {
    wa(s), aa(String(e.threadId || ""));
  }), t.append(s), Qo(), window.setTimeout(() => wa(s), 4200);
}
const En = /* @__PURE__ */ new Set();
function yr(e = [], t = null) {
  if (t && game.settings.get(w, "messageNotifications") !== !1) {
    const n = new Set(t.map((a) => a.id));
    for (const a of e) {
      if (n.has(a.id) || En.has(a.id) || a.senderUserId === game.user.id || !ir(a, game.user)) continue;
      const s = Ee() && !a.contactUserId && (a.contactManagedByGM || a.contactIsNpc);
      !a.recipientUserIds.includes(game.user.id) && !s || (a.messageType === "text" || a.eventType === "group-created") && (En.add(a.id), En.size > 500 && En.delete(En.values().next().value), ec(a));
    }
  }
  ze(), Qe();
}
let Nr = null;
function Nn() {
  if (!An()) return;
  if (!Ee()) {
    Kr();
    return;
  }
  if (it()) {
    on();
    return;
  }
  if (Nr) return;
  const e = Pr();
  Nr = Ji().then(() => yr(Pr(), e)).catch((t) => console.warn("CyberCall could not read its archive.", t)).finally(() => {
    Nr = null;
  });
}
function bn() {
  if (Ee() && Qi().catch((e) => console.warn("CyberCall could not initialize private history delivery.", e)), it()) {
    on(!0);
    return;
  }
  Ee() || (document.querySelectorAll("[data-cybercall-message-notifications]").forEach((e) => e.remove()), eo()), Nn();
}
function tc(e) {
  var n, a, s;
  const t = ((n = e == null ? void 0 : e.flags) == null ? void 0 : n[w]) ?? ((a = e == null ? void 0 : e.getFlag) == null ? void 0 : a.call(e, w, "message"));
  return (t == null ? void 0 : t.kind) === Ct ? t : ((s = t == null ? void 0 : t.message) == null ? void 0 : s.kind) === Ct ? t.message : null;
}
function Os(e, t) {
  var a, s, f, l, d, g, m;
  if (!e) return;
  const n = (a = e.matches) != null && a.call(e, ".chat-message") ? e : ((s = e.closest) == null ? void 0 : s.call(e, ".chat-message")) ?? ((f = e.querySelector) == null ? void 0 : f.call(e, ".chat-message")) ?? e;
  (d = (l = n.classList) == null ? void 0 : l.toggle) == null || d.call(l, "cybercall-chat-message-hidden", !t), t ? (g = n.removeAttribute) == null || g.call(n, "aria-hidden") : (m = n.setAttribute) == null || m.call(n, "aria-hidden", "true");
}
function Ls(e, t) {
  var a, s;
  if (!((s = (a = e == null ? void 0 : e.flags) == null ? void 0 : a[w]) != null && s.archiveNotice) && !tc(e)) return;
  const n = t instanceof HTMLElement ? t : (t == null ? void 0 : t[0]) ?? (t == null ? void 0 : t.element) ?? null;
  Os(n, game.settings.get(w, "showChatCards") === !0);
}
function ks() {
  const e = game.settings.get(w, "showChatCards") === !0;
  document.querySelectorAll(".cybercall-chat-card").forEach((t) => {
    Os(t, e);
  });
}
function Ds() {
  const e = game.modules.get(w);
  e && (e.api = {
    openCall: Zt,
    closeCall: na,
    broadcastCall: ia,
    openComposer: ra,
    openContacts: pr,
    openMessages: Cn,
    openMessagesThread: aa,
    openCallPanel: Ts,
    getUnreadMessageCount: xs,
    get activeCall() {
      return K;
    },
    get activeComposer() {
      return dt;
    },
    get activeContacts() {
      return pn;
    },
    get activeMessages() {
      return Mt;
    }
  });
}
function nc() {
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
    id: w,
    title: "CyberCall",
    icon: "fa-solid fa-satellite-dish",
    premium: !1,
    description: "Compose calls, contacts, and holographic broadcasts.",
    open: () => {
      var a;
      return (a = game.user) != null && a.isGM ? ra() : pr();
    }
  }), (n = t.registerWhatsNew) == null || n.call(t, {
    moduleId: w,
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
function rc() {
  game.settings.register(w, Er, { scope: "world", config: !1, type: Boolean, default: !1 }), game.settings.register(w, $r, { scope: "world", config: !1, type: Boolean, default: !1 }), game.settings.register(w, Va, { scope: "world", config: !1, type: String, default: "" }), game.settings.register(w, "deviceEmblem", {
    name: "Device emblem",
    scope: "world",
    config: !1,
    type: String,
    default: "",
    onChange: () => Zn(document)
  }), game.settings.register(w, "phoneNumberFormat", {
    name: "Phone number format",
    hint: "Use # for digits, A for letters, or * for letters or digits. Other characters are fixed text. Leave blank for unrestricted numbers.",
    scope: "world",
    config: !1,
    type: String,
    default: "",
    onChange: () => _a(document)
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
  game.settings.register(w, "defaultSignal", {
    name: "Default Signal Strength",
    hint: "Signal percentage used when a call does not provide one.",
    scope: "client",
    config: !0,
    type: Number,
    default: et.signal,
    range: {
      min: 0,
      max: 100,
      step: 1
    }
  }), game.settings.register(w, "ringSound", {
    name: "Incoming Call Ringtone",
    hint: "Ringtone played locally while a CyberCall is ringing. This is a client setting, so each user can choose their own ringtone.",
    scope: "client",
    config: !1,
    type: String,
    default: $a,
    choices: Or
  }), game.settings.register(w, "ringSoundsByWorld", {
    name: "CyberCall Ringtone Selections",
    hint: "Stores this client's ringtone choice separately for each world.",
    scope: "client",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(w, "ringVolume", {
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
  }), game.settings.register(w, "customRingtones", {
    name: "Additional CyberCall Ringtones",
    hint: "GM-managed ringtone audio files available to everyone in this world.",
    scope: "world",
    config: !1,
    type: Object,
    default: [],
    onChange: () => {
      var a;
      (Q == null ? void 0 : Q.mode) === "settings" && Qe();
      const n = (a = $t(dt)) == null ? void 0 : a.querySelector("[data-cybercall-ringtone]");
      n instanceof HTMLSelectElement && n.replaceChildren(...Bs().map(
        ({ label: s, value: f, selected: l }) => new Option(s, f, l, l)
      ));
    }
  }), game.settings.registerMenu(w, "customRingtonesMenu", {
    name: "Additional Ringtones",
    label: "Manage Ringtones",
    hint: "Add one or more audio files to the ringtone list for this world.",
    icon: "fa-solid fa-bell",
    type: Ua,
    restricted: !0
  }), game.settings.register(w, "minimumRole", {
    name: "Minimum Player Role",
    hint: "Minimum role allowed to open CyberCall overlays and receive GM broadcasts.",
    scope: "world",
    config: !0,
    type: Number,
    default: e.PLAYER,
    choices: t
  }), game.settings.register(w, "contacts", {
    name: "CyberCall Contacts",
    hint: "Player contact directory stored locally for this client and isolated per world.",
    scope: "client",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(w, "groupContacts", {
    name: "CyberCall Group Contacts",
    hint: "Shared group contact directory for all players in this world.",
    scope: "world",
    config: !1,
    type: Object,
    default: []
  }), game.settings.register(w, "npcThreadBindings", {
    name: "CyberCall NPC Conversation Links",
    hint: "Stores GM-managed links between pseudo-NPC conversations and Foundry Actors.",
    scope: "world",
    config: !1,
    type: Object,
    default: {},
    onChange: () => {
      ze(), Qe();
    }
  }), game.settings.register(w, "messageNotifications", {
    name: "Incoming Message Alerts",
    hint: "Show a brief sender notification and play a short tone when a new CyberCall message arrives.",
    scope: "client",
    config: !0,
    type: Boolean,
    default: !0
  }), game.settings.register(w, "customMessageSounds", {
    name: "GM Message Notification Sounds",
    scope: "world",
    config: !1,
    type: Object,
    default: [],
    onChange: () => {
      (Q == null ? void 0 : Q.mode) === "settings" && Qe();
    }
  }), game.settings.register(w, "shareMessageSounds", {
    name: "Allow Uploaded Notification Sounds to Be Used by Players",
    hint: "Let players select sounds from the GM message notification sound library. Turning this off restores the built-in tone for players using a shared sound. Personal uploads follow Foundry's file permissions.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    onChange: () => {
      (Q == null ? void 0 : Q.mode) === "settings" && Qe();
    }
  }), game.settings.registerMenu(w, "messageSoundMenu", {
    name: "Message Notification Sound",
    label: "Manage Notification Sounds",
    hint: "Add one or more audio files to the notification list for this world.",
    icon: "fa-solid fa-music",
    type: Ci,
    restricted: !0
  }), game.settings.register(w, "showChatCards", {
    name: "Show CyberCall Chat Cards",
    hint: "Show CyberCall activity notices in Foundry's standard chat log.",
    scope: "client",
    config: !0,
    type: Boolean,
    default: !1,
    onChange: () => ks()
  }), game.settings.register(w, "showMessageTimestamps", {
    name: "Show Message Timestamps",
    hint: "Display the sent date and time beneath messages in CyberCall conversations.",
    scope: "client",
    config: !0,
    type: Boolean,
    default: !1
  }), game.settings.register(w, "gmViewPlayerMessages", {
    name: "GM: View Player Conversations",
    hint: "Allow GMs to see private CyberCall conversations where no GM or GM-managed NPC is a participant. Disabled by default.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !1,
    onChange: () => {
      ze(), Qe();
    }
  }), game.settings.register(w, "messageReadState", {
    name: "CyberCall Message Read State",
    hint: "Tracks which message threads this client has read.",
    scope: "client",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(w, "messageDeletedBefore", {
    name: "CyberCall Deleted Message Threads",
    hint: "Tracks locally deleted message threads for this client.",
    scope: "client",
    config: !1,
    type: Object,
    default: {}
  });
}
async function ac() {
  const e = game.settings.get(w, "contacts");
  Array.isArray(e) && await game.settings.set(w, "contacts", {
    [Dn()]: e.map(Fe)
  });
}
Hooks.once("init", () => {
  rc(), Ds();
});
Hooks.once("ready", async () => {
  var e;
  game.socket.on(vt, Wo), game.socket.on("disconnect", () => {
    Ee() || bn();
  }), game.socket.on("connect", bn), Xi(yr), Ee() ? (window.setInterval(() => on(!0), 6e4), bn()) : Nn(), await ac(), Ds(), nc(), await Yr(), await Xr(), (e = game.user) != null && e.isGM || game.socket.emit(vt, { action: "personalContactDirectories" }), ks(), console.log(`${w} | Ready. Use game.modules.get("${w}").api.openCall({...})`);
});
Hooks.on("renderChatMessage", (e, t) => {
  Ls(e, t);
});
Hooks.on("createUser", () => Yr());
Hooks.on("holosuite-core.brandingChanged", () => Zn(document));
Hooks.on("renderJournalDirectory", (e, t) => {
  const n = $t(e, t);
  n == null || n.querySelectorAll("[data-document-id], [data-entry-id]").forEach((a) => {
    var f, l;
    const s = (l = (f = game.journal) == null ? void 0 : f.get) == null ? void 0 : l.call(f, a.dataset.documentId ?? a.dataset.entryId);
    (Qa(s) || s != null && s.getFlag(w, "playerPersonalContactDirectory")) && (a.hidden = !0);
  });
});
Hooks.on("renderChatMessageHTML", (e, t) => {
  Ls(e, t);
});
for (const e of ["create", "update", "delete"])
  Hooks.on(`${e}JournalEntry`, (t) => {
    ao(t) && (e === "create" && Xr(), Qe(), ze());
  });
Hooks.on("userConnected", (e) => {
  Ee(e) ? bn() : it() && on();
});
Hooks.on("updateUser", (e, t, n, a) => {
  var f;
  Object.hasOwn(t, "character") && (e.id === game.user.id && (Nt(), Q && (Q.contact = null), bn(), Xr()), ze(), Qe());
  const s = (f = t.flags) == null ? void 0 : f[w];
  if (!Ee() && Ee(e) && Object.hasOwn(s ?? {}, er) && bn(), s != null && s[mn] && no(e, t, a).catch((l) => console.warn("CyberCall history request failed.", l)), s != null && s[Ot] || Object.hasOwn(s ?? {}, `-=${Ot}`))
    if (a === e.id && it() && e.id !== game.user.id && on(), !Ee() && An()) {
      const l = a === e.id ? ns(e, (s == null ? void 0 : s[Ot]) ?? {}) : [];
      yr(l, []);
    } else e.id === game.user.id && ze();
});
Hooks.on(as, (e) => yr(e, []));
document.addEventListener("click", (e) => {
  var a;
  const t = e.target, n = (a = t == null ? void 0 : t.closest) == null ? void 0 : a.call(t, "[data-cybercall-open-thread]");
  n && (e.preventDefault(), aa(n.dataset.cybercallThreadId));
});
