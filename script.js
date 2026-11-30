(() => {
  "use strict";
  const STORAGE_KEY = "nexus-local-servers-v1";
  const ACTIVITY_KEY = "nexus-local-activity-v1";
  const $ = (id) => document.getElementById(id);
  const elements = {
    modal: $("modalBackdrop"), form: $("serverForm"), name: $("serverName"),
    region: $("serverRegion"), host: $("serverHost"), list: $("serverList"),
    empty: $("emptyState"), count: $("serverCount"), online: $("onlineCount"),
    activity: $("activityList"), toast: $("toast"), sidebar: $("sidebar")
  };
  let toastTimer;
  const read = (key, fallback) => {
    try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; }
    catch { return fallback; }
  };
  let servers = read(STORAGE_KEY, []);
  let activities = read(ACTIVITY_KEY, []);

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(servers));
      localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activities.slice(0, 12)));
    } catch { showToast("ذخیره‌سازی مرورگر در دسترس نیست."); }
  }
  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elements.toast.classList.remove("show"), 2600);
  }
  function logActivity(message) {
    activities.unshift({ message, time: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }) });
    activities = activities.slice(0, 12);
    save();
    renderActivity();
  }
  function renderActivity() {
    if (!activities.length) {
      elements.activity.innerHTML = '<div class="activity-empty"><span>◷</span> هنوز فعالیتی ثبت نشده است.</div>';
      return;
    }
    elements.activity.replaceChildren();
    activities.forEach(item => {
      const row = document.createElement("div");
      row.className = "activity-item";
      const bullet = document.createElement("i");
      bullet.className = "activity-bullet";
      const message = document.createElement("span");
      message.textContent = item.message;
      const time = document.createElement("time");
      time.textContent = item.time;
      row.append(bullet, message, time);
      elements.activity.append(row);
    });
  }
  function renderServers() {
    elements.count.textContent = servers.length.toLocaleString("fa-IR");
    elements.online.textContent = "۰";
    elements.empty.hidden = servers.length > 0;
    elements.list.replaceChildren();
    servers.forEach(server => {
      const row = document.createElement("div");
      row.className = "server-row";
      const flag = document.createElement("span");
      flag.className = "server-flag";
      flag.textContent = "⌘";
      const info = document.createElement("div");
      info.className = "server-info";
      const name = document.createElement("b");
      name.textContent = server.name;
      const detail = document.createElement("small");
      detail.textContent = [server.region || "منطقه نامشخص", server.host || "نشانی ثبت نشده"].join(" · ");
      info.append(name, detail);
      const state = document.createElement("span");
      state.className = "server-state";
      state.textContent = "ثبت‌شده";
      const remove = document.createElement("button");
      remove.className = "delete-server";
      remove.type = "button";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "حذف " + server.name);
      remove.addEventListener("click", () => {
        servers = servers.filter(item => item.id !== server.id);
        save(); renderServers(); logActivity("سرور «" + server.name + "» از فهرست حذف شد.");
        showToast("سرور از فهرست محلی حذف شد.");
      });
      row.append(flag, info, state, remove);
      elements.list.append(row);
    });
  }
  function openModal() {
    elements.modal.hidden = false;
    elements.name.focus();
  }
  function closeModal() {
    elements.modal.hidden = true;
    elements.form.reset();
  }
  ["addServerBtn", "addServerText", "emptyAddBtn"].forEach(id => $(id).addEventListener("click", openModal));
  ["closeModal", "cancelModal"].forEach(id => $(id).addEventListener("click", closeModal));
  elements.modal.addEventListener("click", event => { if (event.target === elements.modal) closeModal(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !elements.modal.hidden) closeModal(); });
  elements.form.addEventListener("submit", event => {
    event.preventDefault();
    const name = elements.name.value.trim();
    if (!name) return;
    const server = {
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
      name,
      region: elements.region.value.trim(),
      host: elements.host.value.trim(),
      createdAt: new Date().toISOString()
    };
    servers.unshift(server);
    save(); renderServers(); logActivity("سرور «" + name + "» به فهرست محلی اضافه شد.");
    closeModal();
    showToast("سرور ذخیره شد؛ هنوز اتصال واقعی برقرار نیست.");
  });
  $("menuToggle").addEventListener("click", () => elements.sidebar.classList.toggle("open"));
  document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", () => elements.sidebar.classList.remove("open")));
  renderServers();
  renderActivity();
})();