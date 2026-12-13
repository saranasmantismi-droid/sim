/**
 * State Manager, Navigasi, Modal, Toast & Panel Pengaturan (js/state.js)
 */
window.SarprasState = (function () {
  let currentUser = null;
  let activeAdminTab = "recap";
  let activeOfficerTab = "home";
  let autoRefreshTimer = null;
  let isModalOpen = false;
  let dismissedAnnouncementId = null;

  const store = {
    settings: {},
    areas: [],
    staff: [],
    cleaningLogs: [],
    attendance: [],
    leaveRequests: [],
    issues: [],
    warehouse: [],
    supplyRequests: [],
    inventoryLog: [],
    maintenance: [],
    loans: [],
    badalLogs: [],
    announcements: [],
    serverTimeWib: "",
    dateWindow: { startDate: "", endDate: "" }
  };

  // =========================================================================
  // 1. UTILITAS UMUM (WAKTU WIB, TOAST, MODAL, PREVIEW FOTO)
  // =========================================================================

  function todayStr() {
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).format(new Date());
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function formatDateID(dateStr) {
    if (!dateStr) return "-";
    const d = new Date(dateStr + (dateStr.length === 10 ? "T00:00:00+07:00" : ""));
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("id-ID", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function roleLabel(role) {
    const map = {
      WAKA_SARANA: "Waka Sarana",
      STAFF_SARPRAS: "Staff Sarpras",
      PETUGAS: "Petugas"
    };
    return map[role] || role || "-";
  }

  function toast(message, type = "info", duration = 3500) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const icons = {
      success: "✅",
      error: "❌",
      warning: "⚠️",
      info: "ℹ️"
    };

    const el = document.createElement("div");
    el.className = "toast-item toast-" + (icons[type] ? type : "info");
    el.innerHTML = `<span>${icons[type] || "ℹ️"}</span><span class="flex-1">${window.SarprasAPI.escapeHTML(message)}</span>`;
    container.appendChild(el);

    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  function openModal({ title, bodyHtml, footerHtml = "", large = false }) {
    const overlay = document.getElementById("modal-generic");
    const card = document.getElementById("modal-generic-card");
    const titleEl = document.getElementById("modal-generic-title");
    const bodyEl = document.getElementById("modal-generic-body");
    const footerEl = document.getElementById("modal-generic-footer");
    if (!overlay) return;

    titleEl.textContent = title || "Detail";
    bodyEl.innerHTML = bodyHtml || "";
    if (footerHtml) {
      footerEl.innerHTML = footerHtml;
      footerEl.classList.remove("hidden");
    } else {
      footerEl.innerHTML = "";
      footerEl.classList.add("hidden");
    }

    card.classList.toggle("modal-card-lg", Boolean(large));
    overlay.classList.remove("hidden");
    isModalOpen = true;
  }

  function closeModal() {
    const overlay = document.getElementById("modal-generic");
    if (overlay) overlay.classList.add("hidden");
    isModalOpen = false;
  }

  function openPhotoPreview(url, title = "Foto Dokumentasi") {
    const overlay = document.getElementById("modal-photo");
    const img = document.getElementById("modal-photo-img");
    const titleEl = document.getElementById("modal-photo-title");
    if (!overlay || !img || !url) return;

    titleEl.textContent = title;
    img.src = url;
    overlay.classList.remove("hidden");
    isModalOpen = true;
  }

  function closeModalById(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
    isModalOpen = false;
  }

  // =========================================================================
  // 2. DRAWER MOBILE & PERPINDAHAN TAB
  // =========================================================================

  function setDrawerOpen(open) {
    const backdrop = document.getElementById("mobile-drawer-backdrop");
    const panel = document.getElementById("mobile-drawer-panel");
    if (!backdrop || !panel) return;
    backdrop.classList.toggle("open", open);
    panel.classList.toggle("open", open);
  }

  function switchAdminTab(tabName) {
    activeAdminTab = tabName;
    document.querySelectorAll(".admin-section").forEach((sec) => {
      sec.classList.toggle("hidden", sec.id !== "admin-tab-" + tabName);
    });

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      const isActive = btn.getAttribute("data-admin-tab") === tabName;
      if (btn.classList.contains("nav-tab-btn")) {
        btn.classList.toggle("active", isActive);
      } else {
        btn.classList.toggle("bg-teal-50", isActive);
        btn.classList.toggle("text-teal-800", isActive);
      }
    });

    setDrawerOpen(false);
    renderCurrentView();
  }

  function switchOfficerTab(tabName) {
    activeOfficerTab = tabName;
    document.querySelectorAll(".officer-section").forEach((sec) => {
      sec.classList.toggle("hidden", sec.id !== "officer-tab-" + tabName);
    });
    document.querySelectorAll("[data-officer-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-officer-tab") === tabName);
    });
    renderCurrentView();
  }

  // =========================================================================
  // 3. SINKRONISASI DATA DARI SERVER (pullData)
  // =========================================================================

  async function refreshAll(filter = {}, { silent = false } = {}) {
    if (!currentUser) return;
    try {
      const params = Object.assign({ days: window.APP_CONFIG.DEFAULT_PULL_DAYS || 30 }, filter);
      const res = await window.SarprasAPI.pullData(params);
      if (res && res.data) {
        Object.assign(store, res.data);
        store.serverTimeWib = res.serverTimeWib || "";
        store.dateWindow = res.dateWindow || { startDate: "", endDate: "" };
      }
      renderGlobalAnnouncement();
      renderCurrentView();
    } catch (err) {
      if (!silent) {
        toast(err.message || "Gagal memuat data terbaru dari server.", "error");
      }
    }
  }

  function startAutoRefresh() {
    stopAutoRefresh();
    const ms = window.APP_CONFIG.AUTO_REFRESH_MS || 45000;
    autoRefreshTimer = setInterval(() => {
      if (!currentUser || document.hidden || isModalOpen) return;
      refreshAll({}, { silent: true });
    }, ms);
  }

  function stopAutoRefresh() {
    if (autoRefreshTimer) {
      clearInterval(autoRefreshTimer);
      autoRefreshTimer = null;
    }
  }

  function renderGlobalAnnouncement() {
    const banner = document.getElementById("global-announcement-banner");
    const textEl = document.getElementById("global-announcement-text");
    if (!banner || !textEl) return;

    const activeList = (store.announcements || []).filter(
      (a) => String(a.active).toLowerCase() !== "false" && a.id !== dismissedAnnouncementId
    );
    if (activeList.length === 0) {
      banner.classList.add("hidden");
      return;
    }

    const latest = activeList[activeList.length - 1];
    const esc = window.SarprasAPI.escapeHTML;
    banner.dataset.annId = latest.id;
    textEl.innerHTML = `<span class="font-bold">${esc(latest.title)}:</span> ${esc(latest.message)}`;
    banner.classList.remove("hidden");
  }

  function renderCurrentView() {
    if (!currentUser) return;

    if (currentUser.role === "PETUGAS") {
      if (window.SarprasMobile && typeof window.SarprasMobile.render === "function") {
        window.SarprasMobile.render(store, currentUser, activeOfficerTab);
      }
      return;
    }

    // Tampilan Admin (Waka / Staff)
    if (activeAdminTab === "settings") {
      renderSettingsTab();
    } else if (activeAdminTab === "map" && window.SarprasMap && typeof window.SarprasMap.render === "function") {
      window.SarprasMap.render(store, currentUser);
    } else if ((activeAdminTab === "assets" || activeAdminTab === "ops") && window.SarprasAssets && typeof window.SarprasAssets.render === "function") {
      window.SarprasAssets.render(store, currentUser, activeAdminTab);
    } else if (activeAdminTab === "recap" && window.SarprasRecap && typeof window.SarprasRecap.render === "function") {
      window.SarprasRecap.render(store, currentUser);
    } else {
      // Tetap perbarui KPI ringkas jika modul recap belum diunggah
      renderFallbackKpi();
    }
  }

  function renderFallbackKpi() {
    const today = todayStr();
    const activeStaff = (store.staff || []).filter((s) => String(s.status || "AKTIF").toUpperCase() !== "NONAKTIF");
    const presentSet = new Set(
      (store.attendance || [])
        .filter((a) => a.date === today && String(a.type).toUpperCase() === "MASUK")
        .map((a) => a.officerId || a.officer)
    );
    const cleanedAreaSet = new Set(
      (store.cleaningLogs || [])
        .filter((c) => c.date === today)
        .map((c) => c.areaId || c.areaName)
    );
    const openIssues = (store.issues || []).filter((i) => !["DONE", "RESOLVED", "SELESAI"].includes(String(i.status).toUpperCase()));
    const pendingLeaves = (store.leaveRequests || []).filter((l) => String(l.status).toUpperCase() === "PENDING");
    const pendingSupply = (store.supplyRequests || []).filter((s) => String(s.status).toUpperCase() === "PENDING");
    const pendingLoans = (store.loans || []).filter((l) => String(l.status).toUpperCase() === "PENDING");

    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt("kpi-attendance", `${presentSet.size} / ${activeStaff.length}`);
    setTxt("kpi-cleaning", `${cleanedAreaSet.size} / ${(store.areas || []).length}`);
    setTxt("kpi-issues", String(openIssues.length));
    setTxt("kpi-pending", String(pendingLeaves.length + pendingSupply.length + pendingLoans.length));
  }

  // =========================================================================
  // 4. PANEL PENGATURAN (KELOLA STAF, PENGUMUMAN, CONFIG GPS, SEED AWAL)
  // =========================================================================

  function renderSettingsTab() {
    const esc = window.SarprasAPI.escapeHTML;
    const isWaka = currentUser && currentUser.role === "WAKA_SARANA";

    // 1. Tabel Daftar Petugas
    const tbody = document.getElementById("settings-staff-tbody");
    if (tbody) {
      const list = store.staff || [];
      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-slate-500 py-6">Belum ada data petugas. Klik <b>+ Tambah Petugas</b> atau <b>Isi Data Awal</b> di bawah.</td></tr>`;
      } else {
        tbody.innerHTML = list
          .map((st) => {
            const isAktif = String(st.status || "AKTIF").toUpperCase() !== "NONAKTIF";
            const badge = isAktif
              ? `<span class="status-pill status-pill-success">Aktif</span>`
              : `<span class="status-pill status-pill-neutral">Nonaktif</span>`;
            return `
              <tr>
                <td data-label="Nama Petugas" class="font-semibold text-slate-800">${esc(st.name)}</td>
                <td data-label="Shift">${esc(st.shift || "-")}</td>
                <td data-label="No. HP">${esc(st.phone || "-")}</td>
                <td data-label="Status">${badge}</td>
                <td data-label="Aksi & Link HP">
                  <div class="flex flex-wrap justify-end sm:justify-start gap-1.5">
                    <button type="button" data-copy-staff-link="${esc(st.id)}" class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold hover:bg-blue-100">
                      🔗 Salin Link
                    </button>
                    <button type="button" data-edit-staff="${esc(st.id)}" class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold hover:bg-slate-200">
                      ✏️ Edit / PIN
                    </button>
                    ${isWaka ? `<button type="button" data-delete-staff="${esc(st.id)}" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100">🗑️</button>` : ""}
                  </div>
                </td>
              </tr>`;
          })
          .join("");
      }
    }

    // 2. Isi form Konfigurasi GPS & Jam Kerja
    const cfg = store.settings || {};
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    setVal("cfg-lat-input", cfg.schoolLat ?? "-6.9175");
    setVal("cfg-lng-input", cfg.schoolLng ?? "106.9271");
    setVal("cfg-radius-input", cfg.maxRadiusMeters ?? "500");
    setVal("cfg-start-input", cfg.workStart ?? "06:30");
    setVal("cfg-end-input", cfg.workEnd ?? "15:30");

    const cfgForm = document.getElementById("settings-config-form");
    if (cfgForm) {
      cfgForm.querySelectorAll("input, button").forEach((el) => {
        el.disabled = !isWaka;
      });
    }

    // 3. Kotak Seed Data Awal (hanya tampil untuk Waka)
    const seedBox = document.getElementById("waka-seed-box");
    if (seedBox) {
      seedBox.classList.toggle("hidden", !isWaka);
    }
  }

  function openStaffFormModal(staffObj = null) {
    const esc = window.SarprasAPI.escapeHTML;
    const isEdit = Boolean(staffObj && staffObj.id);
    const s = staffObj || { name: "", nip: "", shift: "Pagi (06:30-14:30)", phone: "", status: "AKTIF" };

    openModal({
      title: isEdit ? "Edit Data & Reset PIN Petugas" : "Tambah Petugas Baru",
      bodyHtml: `
        <form id="modal-staff-form" class="space-y-3">
          <input type="hidden" id="stf-id" value="${esc(s.id || "")}" />
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Lengkap Petugas</label>
            <input id="stf-name" type="text" value="${esc(s.name)}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">NIP / ID (Opsional)</label>
              <input id="stf-nip" type="text" value="${esc(s.nip || "")}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">No. HP / WhatsApp</label>
              <input id="stf-phone" type="text" value="${esc(s.phone || "")}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Shift Kerja</label>
              <input id="stf-shift" type="text" value="${esc(s.shift || "")}" placeholder="Contoh: Pagi (06:30-14:30)" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Status Akun</label>
              <select id="stf-status" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
                <option value="AKTIF" ${String(s.status).toUpperCase() !== "NONAKTIF" ? "selected" : ""}>Aktif</option>
                <option value="NONAKTIF" ${String(s.status).toUpperCase() === "NONAKTIF" ? "selected" : ""}>Nonaktif</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">
              ${isEdit ? "Reset PIN Baru (kosongkan jika tidak ingin mengubah PIN)" : "PIN Login Awal (minimal 4 karakter)"}
            </label>
            <input id="stf-pin" type="password" ${isEdit ? "" : "required minlength='4'"} placeholder="${isEdit ? "Biarkan kosong jika tetap" : "Contoh: 1234"}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" id="modal-cancel-btn" class="touch-btn px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold">Batal</button>
        <button type="submit" form="modal-staff-form" class="touch-btn px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-bold">💾 Simpan</button>
      `
    });

    document.getElementById("modal-cancel-btn").addEventListener("click", closeModal);
    document.getElementById("modal-staff-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        id: document.getElementById("stf-id").value || undefined,
        name: document.getElementById("stf-name").value.trim(),
        nip: document.getElementById("stf-nip").value.trim(),
        phone: document.getElementById("stf-phone").value.trim(),
        shift: document.getElementById("stf-shift").value.trim(),
        status: document.getElementById("stf-status").value,
        role: "PETUGAS"
      };
      const newPin = document.getElementById("stf-pin").value.trim();
      if (newPin) {
        if (newPin.length < 4) {
          toast("PIN minimal 4 karakter.", "warning");
          return;
        }
        payload.pin = newPin;
      }

      try {
        await window.SarprasAPI.saveStaff(payload);
        closeModal();
        toast("Data petugas berhasil disimpan.", "success");
        await refreshAll();
      } catch (err) {
        toast(err.message || "Gagal menyimpan petugas.", "error");
      }
    });
  }

  // =========================================================================
  // 5. ALUR LOGIN, LOGOUT & INISIALISASI APLIKASI
  // =========================================================================

  async function enterApp(user) {
    currentUser = user;

    document.getElementById("view-login").classList.add("hidden");
    document.getElementById("app-shell").classList.remove("hidden");

    const isOfficer = user.role === "PETUGAS";
    document.getElementById("header-user-name").textContent = user.name || "-";
    document.getElementById("header-role-badge").textContent = roleLabel(user.role);
    document.getElementById("drawer-user-info").textContent = `${user.name} • ${roleLabel(user.role)}`;

    // Atur navigasi sesuai peran
    document.getElementById("view-officer").classList.toggle("hidden", !isOfficer);
    document.getElementById("view-admin").classList.toggle("hidden", isOfficer);
    document.getElementById("desktop-admin-nav").classList.toggle("lg:flex", !isOfficer);
    document.getElementById("desktop-admin-nav").classList.toggle("hidden", true);
    document.getElementById("btn-open-drawer").classList.toggle("hidden", isOfficer);

    await refreshAll();
    startAutoRefresh();

    if (isOfficer) {
      switchOfficerTab("home");
    } else {
      switchAdminTab("recap");
    }
  }

  function exitToLogin(message) {
    stopAutoRefresh();
    currentUser = null;
    window.SarprasAPI.clearSession();
    setDrawerOpen(false);
    closeModal();
    closeModalById("modal-pin");
    closeModalById("modal-photo");

    document.getElementById("app-shell").classList.add("hidden");
    document.getElementById("view-login").classList.remove("hidden");

    if (window.SarprasAuth) {
      window.SarprasAuth.initLoginDirectory();
    }
    if (message) {
      toast(message, "warning");
    }
  }

  function bindGlobalEvents() {
    // 1. Login form
    const roleSelect = document.getElementById("login-role-select");
    const loginForm = document.getElementById("login-form");
    if (roleSelect) {
      roleSelect.addEventListener("change", (e) => window.SarprasAuth.toggleStaffField(e.target.value));
      window.SarprasAuth.toggleStaffField(roleSelect.value);
    }
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => window.SarprasAuth.handleLoginSubmit(e, enterApp));
    }

    // 2. Navigasi Admin & Drawer
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchAdminTab(btn.getAttribute("data-admin-tab")));
    });
    document.getElementById("btn-open-drawer")?.addEventListener("click", () => setDrawerOpen(true));
    document.getElementById("btn-close-drawer")?.addEventListener("click", () => setDrawerOpen(false));
    document.getElementById("mobile-drawer-backdrop")?.addEventListener("click", () => setDrawerOpen(false));

    // 3. Navigasi Petugas (Bottom Bar)
    document.querySelectorAll("[data-officer-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchOfficerTab(btn.getAttribute("data-officer-tab")));
    });

    // 4. Tombol Header & Logout
    document.getElementById("btn-refresh-cloud")?.addEventListener("click", () => refreshAll());
    const doLogout = async () => {
      await window.SarprasAPI.logout();
      exitToLogin("Anda telah keluar dari aplikasi.");
    };
    document.getElementById("btn-logout")?.addEventListener("click", doLogout);
    document.getElementById("drawer-btn-logout")?.addEventListener("click", doLogout);

    // 5. Pengumuman Dismiss
    document.getElementById("btn-dismiss-announcement")?.addEventListener("click", () => {
      const banner = document.getElementById("global-announcement-banner");
      dismissedAnnouncementId = banner?.dataset.annId || null;
      banner?.classList.add("hidden");
    });

    // 6. Modal Generic & Close buttons
    document.getElementById("modal-generic-close")?.addEventListener("click", closeModal);
    document.getElementById("modal-generic")?.addEventListener("click", (e) => {
      if (e.target.id === "modal-generic") closeModal();
    });
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModalById(btn.getAttribute("data-close-modal")));
    });

    // 7. Modal Ganti PIN
    const openPinModal = () => {
      document.getElementById("change-pin-form")?.reset();
      document.getElementById("modal-pin")?.classList.remove("hidden");
      isModalOpen = true;
    };
    document.getElementById("btn-open-pin-modal")?.addEventListener("click", openPinModal);
    document.getElementById("drawer-btn-pin")?.addEventListener("click", () => { setDrawerOpen(false); openPinModal(); });
    document.getElementById("officer-btn-change-pin")?.addEventListener("click", openPinModal);

    document.getElementById("change-pin-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const oldPin = document.getElementById("pin-old-input").value.trim();
      const newPin = document.getElementById("pin-new-input").value.trim();
      const confirmPin = document.getElementById("pin-confirm-input").value.trim();

      if (newPin !== confirmPin) {
        toast("Konfirmasi PIN baru tidak cocok.", "warning");
        return;
      }
      try {
        await window.SarprasAPI.changePin({ oldPin, newPin });
        closeModalById("modal-pin");
        toast("PIN berhasil diperbarui.", "success");
      } catch (err) {
        toast(err.message || "Gagal mengubah PIN.", "error");
      }
    });

    // 8. Aksi Panel Pengaturan (Staf, Pengumuman, Config, Seed)
    document.getElementById("btn-add-staff")?.addEventListener("click", () => openStaffFormModal(null));

    document.getElementById("settings-staff-tbody")?.addEventListener("click", async (e) => {
      const copyBtn = e.target.closest("[data-copy-staff-link]");
      if (copyBtn) {
        const staffId = copyBtn.getAttribute("data-copy-staff-link");
        const baseUrl = window.location.origin + window.location.pathname;
        const link = `${baseUrl}?petugas=${encodeURIComponent(staffId)}`;
        try {
          await navigator.clipboard.writeText(link);
          toast("Link login petugas berhasil disalin! Bagikan lewat WhatsApp.", "success");
        } catch (err) {
          prompt("Salin link khusus petugas ini:", link);
        }
        return;
      }

      const editBtn = e.target.closest("[data-edit-staff]");
      if (editBtn) {
        const staffId = editBtn.getAttribute("data-edit-staff");
        const found = (store.staff || []).find((s) => String(s.id) === String(staffId));
        if (found) openStaffFormModal(found);
        return;
      }

      const delBtn = e.target.closest("[data-delete-staff]");
      if (delBtn) {
        const staffId = delBtn.getAttribute("data-delete-staff");
        if (!confirm("Hapus akun petugas ini dari Spreadsheet?")) return;
        try {
          await window.SarprasAPI.deleteStaff(staffId);
          toast("Petugas berhasil dihapus.", "success");
          await refreshAll();
        } catch (err) {
          toast(err.message || "Gagal menghapus petugas.", "error");
        }
      }
    });

    document.getElementById("settings-announcement-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = document.getElementById("ann-title-input").value.trim();
      const message = document.getElementById("ann-message-input").value.trim();
      try {
        await window.SarprasAPI.saveAnnouncement({ title, message, active: true, priority: "NORMAL" });
        e.target.reset();
        toast("Pengumuman berhasil diterbitkan.", "success");
        await refreshAll();
      } catch (err) {
        toast(err.message || "Gagal menerbitkan pengumuman.", "error");
      }
    });

    document.getElementById("settings-config-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        schoolLat: Number(document.getElementById("cfg-lat-input").value),
        schoolLng: Number(document.getElementById("cfg-lng-input").value),
        maxRadiusMeters: Number(document.getElementById("cfg-radius-input").value),
        workStart: document.getElementById("cfg-start-input").value,
        workEnd: document.getElementById("cfg-end-input").value
      };
      try {
        await window.SarprasAPI.saveConfig(payload);
        toast("Pengaturan GPS & jam kerja tersimpan.", "success");
        await refreshAll();
      } catch (err) {
        toast(err.message || "Gagal menyimpan pengaturan.", "error");
      }
    });

    document.getElementById("btn-run-seed")?.addEventListener("click", async () => {
      if (!window.SarprasSeed) {
        toast("File js/seed-data.js belum ditemukan.", "error");
        return;
      }
      if (!confirm("Isi data awal (20 ruangan, 5 petugas contoh, stok gudang, dan jadwal perawatan) ke Spreadsheet sekarang?")) {
        return;
      }
      try {
        const res = await window.SarprasAPI.bulkSeedMaster(window.SarprasSeed);
        const s = res.summary || {};
        toast(`Berhasil mengisi data awal: ${s.areas || 0} ruang, ${s.staff || 0} petugas, ${s.warehouse || 0} barang.`, "success", 5000);
        await refreshAll();
      } catch (err) {
        toast(err.message || "Gagal mengisi data awal.", "error");
      }
    });

    // Global listener untuk thumbnail foto dengan atribut data-preview-photo
    document.addEventListener("click", (e) => {
      const thumb = e.target.closest("[data-preview-photo]");
      if (thumb) {
        openPhotoPreview(
          thumb.getAttribute("data-preview-photo"),
          thumb.getAttribute("data-preview-title") || "Foto Dokumentasi"
        );
      }
    });
  }

  async function init() {
    window.SarprasAPI.setUnauthorizedHandler((msg) => exitToLogin(msg));
    bindGlobalEvents();

    // Cek apakah sudah ada sesi login aktif di tab browser ini
    const saved = window.SarprasAPI.getSession();
    if (saved && saved.token && saved.user) {
      await enterApp(saved.user);
    } else {
      window.SarprasAuth.initLoginDirectory();
    }
  }

  return {
    init,
    getStore: () => store,
    getUser: () => currentUser,
    refreshAll,
    todayStr,
    formatDateID,
    roleLabel,
    toast,
    openModal,
    closeModal,
    openPhotoPreview,
    switchAdminTab,
    switchOfficerTab
  };
})();
