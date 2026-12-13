window.SarprasAPI = (function () {
  const SESSION_KEY = "sim_sarpras_session_v2";
  let onUnauthorizedHandler = null;

  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(token, user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token, user }));
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function setUnauthorizedHandler(fn) {
    onUnauthorizedHandler = fn;
  }

  // Indikator status simpan agar pengguna awam tahu kapan data sudah aman di server
  function setSyncStatus(mode, text) {
    const badge = document.getElementById("cloud-sync-badge");
    if (!badge) return;

    const styles = {
      saving: "bg-amber-100 text-amber-800 border-amber-300",
      saved: "bg-emerald-100 text-emerald-800 border-emerald-300",
      error: "bg-rose-100 text-rose-800 border-rose-300",
      idle: "bg-slate-100 text-slate-600 border-slate-200"
    };

    badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition " + (styles[mode] || styles.idle);
    badge.textContent = text;
  }

  // Anti-XSS: selalu bungkus teks input user sebelum masuk ke innerHTML
  function escapeHTML(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Pengiriman POST ke Google Apps Script tanpa hambatan CORS preflight
  async function request(action, payload = {}, options = {}) {
    const { isPublic = false, silent = false, savingLabel = "Menyimpan ke server..." } = options;
    const session = getSession();

    if (!isPublic && (!session || !session.token)) {
      if (onUnauthorizedHandler) onUnauthorizedHandler("Sesi belum aktif. Silakan masuk terlebih dahulu.");
      throw new Error("UNAUTHORIZED");
    }

    if (!silent) {
      setSyncStatus("saving", "⏳ " + savingLabel);
    }

    const body = Object.assign({}, payload, {
      action: action,
      token: isPublic ? undefined : session.token
    });

    try {
      const response = await fetch(window.APP_CONFIG.WEBAPP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(body)
      });

      const result = await response.json();

      if (!result || result.status !== "success") {
        const msg = (result && result.message) || "Terjadi kesalahan di server.";
        if (msg.indexOf("UNAUTHORIZED") === 0) {
          clearSession();
          if (onUnauthorizedHandler) onUnauthorizedHandler("Sesi berakhir. Silakan login kembali.");
        }
        if (!silent) setSyncStatus("error", "⚠️ Gagal sinkron");
        throw new Error(msg);
      }

      if (!silent) {
        setSyncStatus("saved", "✅ Tersimpan di Cloud");
      }
      return result;
    } catch (err) {
      if (!silent) setSyncStatus("error", "⚠️ Koneksi bermasalah");
      throw err;
    }
  }

  // Kompresi foto ke WebP + stempel watermark waktu/lokasi
  function compressImage(file, watermarkLines = []) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error("Format gambar tidak didukung."));
        img.onload = () => {
          const maxW = window.APP_CONFIG.IMAGE_MAX_WIDTH || 960;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);

          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);

          // Tambahkan strip watermark semi-transparan di bawah
          if (watermarkLines.length > 0) {
            const lineHeight = Math.max(18, Math.round(w * 0.024));
            const pad = Math.round(lineHeight * 0.6);
            const boxH = watermarkLines.length * lineHeight + pad * 2;

            ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
            ctx.fillRect(0, h - boxH, w, boxH);

            ctx.fillStyle = "#ffffff";
            ctx.font = `600 ${Math.round(lineHeight * 0.78)}px sans-serif`;
            watermarkLines.forEach((line, idx) => {
              ctx.fillText(line, pad, h - boxH + pad + lineHeight * (idx + 0.8));
            });
          }

          let dataUrl = canvas.toDataURL("image/webp", window.APP_CONFIG.IMAGE_QUALITY || 0.65);
          if (!dataUrl.startsWith("data:image/webp")) {
            dataUrl = canvas.toDataURL("image/jpeg", 0.72);
          }
          resolve(dataUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // Wrapper aksi transaksional
  return {
    getSession,
    setSession,
    clearSession,
    setUnauthorizedHandler,
    setSyncStatus,
    escapeHTML,
    compressImage,
    request,

    getPublicDirectory: () => request("getPublicDirectory", {}, { isPublic: true, silent: true }),
    login: (credentials) => request("login", credentials, { isPublic: true, savingLabel: "Memverifikasi akun..." }),
    logout: () => request("logout", {}, { silent: true }).finally(clearSession),
    pullData: (filter = {}) => request("pullData", filter, { savingLabel: "Memuat data..." }),
    changePin: (payload) => request("changePin", payload, { savingLabel: "Memperbarui PIN..." }),

    // Aksi harian petugas (append per baris, aman dari saling timpa)
    submitAttendance: (data) => request("submitAttendance", { data }, { savingLabel: "Mengirim presensi..." }),
    submitCleaning: (data) => request("submitCleaning", { data }, { savingLabel: "Mengirim laporan bersih..." }),
    submitIssue: (data) => request("submitIssue", { data }, { savingLabel: "Mengirim laporan kendala..." }),
    submitLeave: (data) => request("submitLeave", { data }, { savingLabel: "Mengajukan izin..." }),
    submitSupply: (data) => request("submitSupply", { data }, { savingLabel: "Mengirim permintaan barang..." }),
    submitLoan: (data) => request("submitLoan", { data }, { savingLabel: "Mengirim peminjaman..." }),

    // Aksi admin (Waka / Staff Sarpras)
    approveLeave: (data) => request("approveLeave", { data }),
    approveSupply: (data) => request("approveSupply", { data }),
    approveLoan: (data) => request("approveLoan", { data }),
    updateIssueStatus: (data) => request("updateIssueStatus", { data }),
    saveArea: (data) => request("saveArea", { data }),
    deleteArea: (id) => request("deleteArea", { id }),
    saveStaff: (data) => request("saveStaff", { data }),
    deleteStaff: (id) => request("deleteStaff", { id }),
    saveWarehouse: (data) => request("saveWarehouse", { data }),
    recordInventory: (data) => request("recordInventory", { data }),
    saveMaintenance: (data) => request("saveMaintenance", { data }),
    saveBadal: (data) => request("saveBadal", { data }),
    saveAnnouncement: (data) => request("saveAnnouncement", { data }),
    saveConfig: (data) => request("saveConfig", { data }),
    bulkSeedMaster: (data) => request("bulkSeedMaster", { data }, { savingLabel: "Mengisi data awal..." })
  };
})();
