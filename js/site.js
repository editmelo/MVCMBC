/* ============================================================
   SITE SETTINGS: edit these when the church has the links.
   ------------------------------------------------------------
   sermonYouTubeId: the ID of the latest sermon on YouTube
     (the part after "v=" in a YouTube link). When set, the
     "Worship With Us" section on the home page becomes
     "Watch Latest Sermon" with the video embedded.

   youtubeChannelId: the church's YouTube channel ID. During the
     live windows below, the home page plays the channel's live
     stream in place of the "This Sunday" poster, and a "Live Now"
     button appears in the header on every page.

   liveWindows: when the church usually streams, in Indianapolis
     time. day: 0 = Sunday ... 6 = Saturday. Add a line for any
     other service that is streamed, for example Bible study:
     { day: 3, start: "18:25", end: "19:15" }

   assistanceEndpoint: where assistance requests are sent. Works
     the same way as visitorCardEndpoint below.

   visitorCardEndpoint: where online visitor cards are sent.
     Create a free form at formspree.io using the church's
     email address and paste its endpoint here, for example
     "https://formspree.io/f/abcdwxyz". Until it is set, the
     form asks visitors to call the church instead.
   ============================================================ */
const MV = {
  sermonYouTubeId: "",
  sermonTitle: "",
  youtubeChannelUrl: "https://www.youtube.com/@MountVernonCMBCIndy",
  youtubeChannelId: "UCjvbAl6EtXH9dpkaDzGr08Q",
  liveWindows: [
    { day: 0, start: "09:55", end: "12:00" }, // Sunday worship
  ],
  visitorCardEndpoint: "",
  assistanceEndpoint: "",
};

// Mobile navigation + dropdown menus
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  const setNav = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });

  const menus = nav.querySelectorAll(".has-menu");
  const closeAll = (except) => menus.forEach((m) => {
    if (m === except) return;
    m.classList.remove("open");
    m.querySelector(".menu-btn").setAttribute("aria-expanded", "false");
  });
  menus.forEach((m) => {
    const btn = m.querySelector(".menu-btn");
    btn.addEventListener("click", () => {
      const open = !m.classList.contains("open");
      closeAll(m);
      m.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".has-menu")) closeAll(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeAll(); setNav(false); } });
})();

// Header shadow once the page scrolls
(function () {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();

// Footer year
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

// Live stream during service times, otherwise the latest sermon (if set) or the poster
(function () {
  const liveUrl = MV.youtubeChannelUrl ? MV.youtubeChannelUrl.replace(/\/$/, "") + "/live" : "";
  const frame = document.querySelector("[data-watch]");
  const poster = frame ? frame.innerHTML : "";
  const title = document.querySelector("[data-watch-title]");
  const titleHTML = title ? title.innerHTML : "";
  const meta = document.querySelector("[data-watch-meta]");
  const metaHTML = meta ? meta.innerHTML : "";
  const btn = document.querySelector("[data-watch-btn]");
  const btnHTML = btn ? btn.textContent : "";
  const recentBox = document.querySelector("[data-recent]");
  let recent = null; // last Sunday services, loaded from /api/recent-services
  let mode = null;

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function showRecent(on) {
    if (!recentBox) return;
    recentBox.hidden = !on;
    frame.hidden = on;
  }
  function renderRecent() {
    recentBox.innerHTML = recent.map((v, i) => {
      const date = new Date(v.sunday + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
      const label = i === 0 ? "Latest Service" : "Previous Service";
      const title = v.title && v.title.length > 2 ? `<span class="service-title">${esc(v.title)}</span>` : "";
      const thumb = `<img src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg" alt="" loading="lazy"><span class="service-play" aria-hidden="true"></span>`;
      const media = v.embeddable
        ? `<button class="service-media" type="button" data-play="${esc(v.id)}" aria-label="Play the ${date} service">${thumb}</button>`
        : `<a class="service-media" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener" aria-label="Watch the ${date} service on YouTube">${thumb}</a>`;
      return `<figure class="service">${media}<figcaption><span class="kicker">${label}</span><b>${date}</b>${title}</figcaption></figure>`;
    }).join("");
    recentBox.querySelectorAll("[data-play]").forEach((b) => b.addEventListener("click", () => {
      const wrap = document.createElement("div");
      wrap.className = "service-media";
      wrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.play)}?autoplay=1" title="Worship service" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      b.replaceWith(wrap);
    }));
  }

  // Current day and minutes in Indianapolis, wherever the visitor is
  function indyNow() {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Indiana/Indianapolis", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { day, mins: Number(get("hour")) * 60 + Number(get("minute")) };
  }
  const toMins = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  function isLive() {
    if (!MV.youtubeChannelId) return false;
    const now = indyNow();
    return (MV.liveWindows || []).some((w) => w.day === now.day && now.mins >= toMins(w.start) && now.mins < toMins(w.end));
  }

  function embed(src, label) {
    frame.innerHTML = `<iframe src="${src}" title="${label}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  }

  function render() {
    const live = isLive();
    const next = live ? "live" : MV.sermonYouTubeId ? "sermon" : recent && recent.length ? "recent" : "poster";
    if (next === mode) return;
    mode = next;
    document.documentElement.classList.toggle("is-live", live);
    if (!frame) return;
    showRecent(next === "recent");
    if (next === "recent") {
      frame.innerHTML = poster;
      if (title) title.innerHTML = titleHTML;
      if (meta) meta.innerHTML = "Catch up on recent services<span>Live every Sunday at 10:00 AM</span>";
      if (btn && MV.youtubeChannelUrl) { btn.href = MV.youtubeChannelUrl; btn.textContent = "More on YouTube"; }
      return;
    }
    if (live) {
      embed(`https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(MV.youtubeChannelId)}&autoplay=1&mute=1`, "Live worship service");
      if (title) title.innerHTML = '<span class="live-dot">Live</span> Worship <b>Live Now</b>';
      if (meta) meta.innerHTML = "Streaming from 709 North Belmont<span>Tap the video to turn on sound</span>";
      if (btn && liveUrl) { btn.href = liveUrl; btn.textContent = "Watch Live on YouTube"; }
    } else if (next === "sermon") {
      embed(`https://www.youtube-nocookie.com/embed/${encodeURIComponent(MV.sermonYouTubeId)}`, "Latest sermon");
      if (title) title.innerHTML = "Watch <b>Latest Sermon</b>";
      if (meta && MV.sermonTitle) meta.innerHTML = `Sermon: ${MV.sermonTitle}<span>Mt. Vernon Community M.B. Church</span>`;
      if (btn && MV.youtubeChannelUrl) { btn.href = MV.youtubeChannelUrl; btn.textContent = "Watch More on YouTube"; }
    } else {
      frame.innerHTML = poster;
      if (title) title.innerHTML = titleHTML;
      if (meta) meta.innerHTML = metaHTML;
      if (btn && MV.youtubeChannelUrl) { btn.href = MV.youtubeChannelUrl; btn.textContent = btnHTML; }
    }
  }

  // "Live Now" button in the header, shown only during live windows (CSS)
  const navCta = document.querySelector(".nav-cta");
  if (navCta && liveUrl) {
    const li = document.createElement("li");
    li.className = "nav-live";
    li.innerHTML = `<a href="${frame ? "#watch" : "/#watch"}"><span class="live-dot" aria-hidden="true"></span>Live Now</a>`;
    navCta.before(li);
  }

  render();
  setInterval(render, 60000);

  // Load the last two Sunday services for the rest of the week
  if (recentBox && !MV.sermonYouTubeId) {
    fetch("/api/recent-services")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.services || !data.services.length) return;
        recent = data.services;
        renderRecent();
        mode = null;
        render();
      })
      .catch(() => {});
  }
})();

// "Next up" line, computed from the weekly schedule
(function () {
  const outs = document.querySelectorAll("[data-next]");
  if (!outs.length) return;
  const week = [
    { day: 0, h: 9, m: 0, end: 55, name: "Sunday School", time: "9:00 AM" },
    { day: 0, h: 10, m: 0, end: 90, name: "Sunday Worship", time: "10:00 AM" },
    { day: 3, h: 18, m: 30, end: 30, name: "Bible Study", time: "6:30 PM" },
    { day: 4, h: 18, m: 30, end: 15, name: "Prayer on Zoom", time: "6:30 PM" },
  ];
  const now = new Date();
  let best = null;
  for (const ev of week) {
    for (let add = 0; add <= 7; add++) {
      const d = new Date(now);
      d.setDate(now.getDate() + add);
      if (d.getDay() !== ev.day) continue;
      d.setHours(ev.h, ev.m, 0, 0);
      if (new Date(d.getTime() + ev.end * 60000) <= now) continue;
      if (!best || d < best.start) best = { ...ev, start: d, live: d <= now };
      break;
    }
  }
  if (!best) return;
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const that = new Date(best.start); that.setHours(0, 0, 0, 0);
  const diff = Math.round((that - today) / 86400000);
  const when = best.live ? "happening now" : diff === 0 ? `today at ${best.time}` : diff === 1 ? `tomorrow at ${best.time}` : `${days[best.start.getDay()]} at ${best.time}`;
  outs.forEach((o) => (o.innerHTML = `<b>Next up:</b> ${best.name}, ${when}`));
})();

// ---------- Upcoming dates + announcements (data in js/updates.js) ----------
(function () {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const parse = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
  const fmt = (iso, opts) => parse(iso).toLocaleDateString("en-US", opts);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  document.querySelectorAll("[data-upcoming]").forEach((box) => {
    if (typeof UPCOMING === "undefined") return;
    const max = Number(box.dataset.upcoming) || 4;
    const items = UPCOMING.filter((e) => parse(e.date) >= today).sort((a, b) => parse(a.date) - parse(b.date)).slice(0, max);
    if (!items.length) { box.hidden = true; return; }
    const asList = box.tagName === "UL";
    box.querySelectorAll(".date, li").forEach((n) => n.remove());
    items.forEach((e) => {
      const when = esc(e.label || fmt(e.date, { month: "short", day: "numeric" }));
      const el = document.createElement(asList ? "li" : "div");
      if (asList) {
        el.innerHTML = `<time datetime="${esc(e.date)}">${when}</time><span><b>${esc(e.title)}</b>${e.note ? `. ${esc(e.note)}` : ""}</span>`;
      } else {
        el.className = "date";
        el.innerHTML = `<time datetime="${esc(e.date)}">${when}</time><b>${esc(e.title)}</b>${e.note ? `<span>${esc(e.note)}</span>` : ""}`;
      }
      box.appendChild(el);
    });
  });

  document.querySelectorAll("[data-announcements]").forEach((box) => {
    if (typeof ANNOUNCEMENTS === "undefined") return;
    const max = Number(box.dataset.announcements) || 99;
    const items = ANNOUNCEMENTS.filter((a) => !a.until || parse(a.until) >= today).sort((a, b) => parse(b.posted) - parse(a.posted)).slice(0, max);
    const section = box.closest("[data-announcements-section]") || box;
    if (!items.length) { section.hidden = true; return; }
    box.innerHTML = items.map((a) => `
      <article class="notice">
        <time datetime="${esc(a.posted)}">${fmt(a.posted, { month: "long", day: "numeric", year: "numeric" })}</time>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.body)}</p>
        ${a.link ? `<a class="link" href="${esc(a.link)}">${esc(a.linkText || "Learn More")}</a>` : ""}
      </article>`).join("");
  });
})();

// ---------- Website forms (visitor card, assistance request) ----------
// Each form posts to its endpoint in the settings at the top of this file.
function wireForm(form, opts) {
  if (!form) return;
  const status = form.querySelector("[data-status]");
  const say = (msg, kind) => { status.textContent = msg; status.className = `form-status ${kind || ""}`; status.hidden = false; };
  const setError = (field, msg) => {
    const wrap = field.closest(".field");
    const err = wrap && wrap.querySelector(".field-error");
    field.setAttribute("aria-invalid", msg ? "true" : "false");
    if (err) { err.textContent = msg || ""; err.hidden = !msg; }
  };
  const btn = form.querySelector("[type=submit]");
  const label = btn.textContent;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.hidden = true;
    let first = null;
    const check = (field, msg) => { setError(field, msg); if (msg && !first) first = field; };
    opts.validate(form.elements, check);
    if (first) { first.focus(); say(opts.fixMsg, "is-error"); return; }

    if (!opts.endpoint) { say(opts.notConnected, "is-error"); return; }
    btn.disabled = true; btn.textContent = "Sending\u2026";
    try {
      const res = await fetch(opts.endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      say(opts.sent, "is-ok");
    } catch (err) {
      say(opts.failed, "is-error");
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  });
}
const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const validPhone = (v) => v.replace(/\D/g, "").length >= 10;

wireForm(document.querySelector("[data-visitor-card]"), {
  endpoint: MV.visitorCardEndpoint,
  validate(f, check) {
    check(f.firstName, f.firstName.value.trim() ? "" : "Enter your first name.");
    check(f.lastName, f.lastName.value.trim() ? "" : "Enter your last name.");
    const email = f.email.value.trim(), phone = f.phone.value.trim();
    check(f.email, email && !validEmail(email) ? "Enter an email like name@example.com." : email || phone ? "" : "Enter an email or a phone number so we can reach you.");
    check(f.phone, phone && !validPhone(phone) ? "Enter a 10-digit phone number." : "");
  },
  fixMsg: "Check the highlighted fields and send your card again.",
  notConnected: "Online visitor cards aren\u2019t connected yet. Please call the church at 317-636-4964, or fill out a card with an usher on Sunday.",
  sent: "Visitor card sent. Thank you! We look forward to welcoming you to The Mount.",
  failed: "Your card didn\u2019t send. Check your internet connection and try again, or call 317-636-4964.",
});

wireForm(document.querySelector("[data-assistance-form]"), {
  endpoint: MV.assistanceEndpoint,
  validate(f, check) {
    check(f.name, f.name.value.trim() ? "" : "Enter your name.");
    const phone = f.phone.value.trim();
    check(f.phone, !phone ? "Enter a phone number so we can call you." : validPhone(phone) ? "" : "Enter a 10-digit phone number.");
    const email = f.email.value.trim();
    check(f.email, email && !validEmail(email) ? "Enter an email like name@example.com." : "");
  },
  fixMsg: "Check the highlighted fields and send your request again.",
  notConnected: "Online requests aren\u2019t connected yet. Please call the church at 317-636-4964 and we\u2019ll help.",
  sent: "Request sent. Someone from the church will call you soon. God bless you.",
  failed: "Your request didn\u2019t send. Check your internet connection and try again, or call 317-636-4964.",
});
