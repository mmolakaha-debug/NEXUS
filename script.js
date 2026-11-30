
(() => {
  "use strict";

  const STORAGE_KEY = "nexus-local-servers-v1";
  const ACTIVITY_KEY = "nexus-local-activity-v1";

  const $ = (id) => document.getElementById(id);

  const elements = {
    modal: $("modalBackdrop"),
    form: $("serverForm"),
    name: $("serverName"),
    region: $("serverRegion"),
    type: $("serverType"),
    host: $("serverHost"),
    list: $("serverList"),
    empty: $("emptyState"),
    count: $("serverCount"),
    online: $("onlineCount"),
    activity: $("activityList"),
    toast: $("toast"),
    sidebar: $("sidebar"),
    exportBtn: $("exportBackupBtn"),
    importBtn: $("importBackupBtn"),
    fileInput: $("backupFileInput")
  };

  let toastTimer;

  function read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  let servers = read(STORAGE_KEY, []);
  let activities = read(ACTIVITY_KEY, []);

  if (!Array.isArray(servers)) servers = [];
  if (!Array.isArray(activities)) activities = [];

  // سازگاری با سرورهای ثبت‌شده در نسخه قبلی
  servers = servers.map(server => ({
    ...server,
    type: server.type === "wireguard" ? "wireguard" : "standard"
  }));

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(servers));
      localStorage.setItem(
        ACTIVITY_KEY,
        JSON.stringify(activities.slice(0, 12))
      );
      return true;
    } catch {
      showToast("ذخیره‌سازی مرورگر در دسترس نیست.");
      return false;
    }
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      elements.toast.classList.remove("show");
    }, 2600);
  }

  function logActivity(message) {
    activities.unshift({
      message,
      time: new Date().toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit"
      })
    });

    activities = activities.slice(0, 12);

    save();
    renderActivity();
  }

  function renderActivity() {
    if (!activities.length) {
      elements.activity.innerHTML =
        '<div class="activity-empty"><span>◷</span> هنوز فعالیتی ثبت نشده است.</div>';
      return;
    }

    elements.activity.replaceChildren();

    activities.forEach(item => {
      const row = document.createElement("div");
      row.className = "activity-item";

      const bullet = document.createElement("i");
      bullet.className = "activity-bullet";

      const message = document.createElement("span");
      message.textContent = item.message || "فعالیت ثبت‌شده";

      const time = document.createElement("time");
      time.textContent = item.time || "";

      row.append(bullet, message, time);
      elements.activity.append(row);
    });
  }

  function renderServers() {
    elements.count.textContent = servers.length.toLocaleString("fa-IR");

    // هنوز اتصال واقعی یا ابزار پایش نداریم.
    elements.online.textContent = "۰";

    elements.empty.hidden = servers.length > 0;
    elements.list.replaceChildren();

    servers.forEach(server => {
      const row = document.createElement("div");
      row.className = "server-row";

      const flag = document.createElement("span");
      flag.className = "server-flag";
      flag.textContent = server.type === "wireguard" ? "WG" : "⌘";

      const info = document.createElement("div");
      info.className = "server-info";

      const name = document.createElement("b");
      name.textContent = server.name;

      const detail = document.createElement("small");

      const typeLabel =
        server.type === "wireguard" ? "WireGuard" : "سرور معمولی";

      detail.textContent = [
        typeLabel,
        server.region || "منطقه نامشخص",
        server.host || "نشانی ثبت نشده"
      ].join(" · ");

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
        const confirmed = confirm(
          "سرور «" + server.name + "» از فهرست حذف شود؟"
        );

        if (!confirmed) return;

        servers = servers.filter(item => item.id !== server.id);

        save();
        renderServers();

        logActivity("سرور «" + server.name + "» از فهرست حذف شد.");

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

  // باز کردن فرم افزودن سرور
  ["addServerBtn", "addServerText", "emptyAddBtn"].forEach(id => {
    $(id).addEventListener("click", openModal);
  });

  // بستن فرم
  ["closeModal", "cancelModal"].forEach(id => {
    $(id).addEventListener("click", closeModal);
  });

  elements.modal.addEventListener("click", event => {
    if (event.target === elements.modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !elements.modal.hidden) {
      closeModal();
    }
  });

  // ثبت سرور جدید
  elements.form.addEventListener("submit", event => {
    event.preventDefault();

    const name = elements.name.value.trim();

    if (!name) {
      showToast("نام سرور را وارد کن.");
      return;
    }

    const server = {
      id: (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : String(Date.now()),

      name,
      region: elements.region.value.trim(),
      type: elements.type.value === "wireguard"
        ? "wireguard"
        : "standard",
      host: elements.host.value.trim(),
      createdAt: new Date().toISOString()
    };

    servers.unshift(server);

    if (!save()) {
      servers.shift();
      return;
    }

    renderServers();

    logActivity(
      "سرور «" + name + "» به فهرست محلی اضافه شد."
    );

    closeModal();

    showToast("سرور ذخیره شد؛ اتصال واقعی هنوز برقرار نیست.");
  });

  // خروجی گرفتن از اطلاعات سرورها
  function exportBackup() {
    const backup = {
      app: "NEXUS",
      version: 1,
      exportedAt: new Date().toISOString(),

      // فقط اطلاعات مدیریتی؛ بدون رمز و کلید خصوصی
      servers: servers.map(server => ({
        id: server.id,
        name: server.name,
        region: server.region || "",
        type: server.type || "standard",
        host: server.host || "",
        createdAt: server.createdAt || ""
      }))
    };

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: "application/json;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "NEXUS-backup.json";

    document.body.append(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    logActivity("از فهرست سرورها نسخه پشتیبان تهیه شد.");
    showToast("فایل پشتیبان آماده شد.");
  }

  elements.exportBtn.addEventListener("click", exportBackup);

  // باز کردن انتخاب فایل برای بازیابی
  elements.importBtn.addEventListener("click", () => {
    elements.fileInput.click();
  });

  // بازیابی اطلاعات از فایل JSON
  elements.fileInput.addEventListener("change", async () => {
    const file = elements.fileInput.files[0];

    if (!file) return;

    try {
      if (file.size > 1024 * 1024) {
        throw new Error("حجم فایل بیشتر از حد مجاز است.");
      }

      const content = await file.text();
      const backup = JSON.parse(content);

      if (
        !backup ||
        backup.app !== "NEXUS" ||
        !Array.isArray(backup.servers)
      ) {
        throw new Error("ساختار فایل پشتیبان معتبر نیست.");
      }

      if (backup.servers.length > 500) {
        throw new Error("تعداد سرورها بیشتر از حد مجاز است.");
      }

      const importedServers = backup.servers.map(server => {
        if (
          !server ||
          typeof server.name !== "string" ||
          !server.name.trim()
        ) {
          throw new Error("اطلاعات یکی از سرورها معتبر نیست.");
        }

        return {
          id:
            typeof server.id === "string" && server.id
              ? server.id
              : String(Date.now()) + "-" + Math.random(),

          name: server.name.trim().slice(0, 40),

          region:
            typeof server.region === "string"
              ? server.region.slice(0, 40)
              : "",

          host:
            typeof server.host === "string"
              ? server.host.slice(0, 120)
              : "",

          type: server.type === "wireguard"
            ? "wireguard"
            : "standard",

          createdAt:
            typeof server.createdAt === "string"
              ? server.createdAt
              : ""
        };
      });

      const confirmed = confirm(
        "فهرست فعلی با " +
        importedServers.length +
        " سرور موجود در فایل جایگزین شود؟\n\n" +
        "اگر اطلاعات فعلی را لازم داری، ابتدا از آن خروجی JSON بگیر."
      );

      if (!confirmed) return;

      const previousServers = servers;
      servers = importedServers;

      if (!save()) {
        servers = previousServers;
        return;
      }

      renderServers();

      logActivity(
        importedServers.length +
        " سرور از فایل پشتیبان بازیابی شد."
      );

      showToast("بازیابی اطلاعات با موفقیت انجام شد.");

    } catch (error) {
      showToast(error.message || "خواندن فایل ناموفق بود.");
    } finally {
      elements.fileInput.value = "";
    }
  });

  // منوی موبایل
  $("menuToggle").addEventListener("click", () => {
    elements.sidebar.classList.toggle("open");
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      elements.sidebar.classList.remove("open");
    });
  });

  // نمایش اطلاعات هنگام شروع
  renderServers();
  renderActivity();

})();
