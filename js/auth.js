window.SarprasAuth = (function () {
  let publicStaffList = [];

  async function initLoginDirectory() {
    const selectEl = document.getElementById("login-staff-select");
    const statusEl = document.getElementById("login-directory-status");
    if (!selectEl) return;

    try {
      const res = await window.SarprasAPI.getPublicDirectory();
      publicStaffList = res.staff || [];

      if (publicStaffList.length === 0) {
        selectEl.innerHTML = '<option value="">Belum ada data petugas (isi lewat akun Waka)</option>';
      } else {
        const esc = window.SarprasAPI.escapeHTML;
        selectEl.innerHTML =
          '<option value="">-- Pilih Nama Petugas --</option>' +
          publicStaffList
            .map((st) => `<option value="${esc(st.id)}">${esc(st.name)}${st.shift ? " (" + esc(st.shift) + ")" : ""}</option>`)
            .join("");
      }

      // Cek parameter link cepat ?petugas=...
      const params = new URLSearchParams(window.location.search);
      const preset = params.get("petugas");
      if (preset) {
        const matched = publicStaffList.find(
          (s) => String(s.id) === preset || String(s.name).toLowerCase() === preset.toLowerCase()
        );
        if (matched) {
          const roleEl = document.getElementById("login-role-select");
          if (roleEl) roleEl.value = "PETUGAS";
          selectEl.value = matched.id;
          toggleStaffField("PETUGAS");
        }
      }

      if (statusEl) statusEl.textContent = "Terhubung ke server";
    } catch (err) {
      if (statusEl) statusEl.textContent = "Gagal memuat daftar petugas. Muat ulang halaman.";
    }
  }

  function toggleStaffField(role) {
    const wrapper = document.getElementById("login-staff-wrapper");
    if (!wrapper) return;
    wrapper.classList.toggle("hidden", role !== "PETUGAS");
  }

  async function handleLoginSubmit(event, onSuccess) {
    event.preventDefault();
    const role = document.getElementById("login-role-select").value;
    const userId = document.getElementById("login-staff-select").value;
    const pin = document.getElementById("login-pin-input").value.trim();
    const errBox = document.getElementById("login-error-msg");
    const btn = document.getElementById("login-submit-btn");

    if (errBox) errBox.classList.add("hidden");

    if (role === "PETUGAS" && !userId) {
      showError("Silakan pilih nama petugas terlebih dahulu.");
      return;
    }
    if (!pin) {
      showError("Masukkan PIN atau password Anda.");
      return;
    }

    btn.disabled = true;
    btn.textContent = "Memeriksa...";

    try {
      const res = await window.SarprasAPI.login({ role, userId, pin });
      window.SarprasAPI.setSession(res.token, res.user);
      document.getElementById("login-pin-input").value = "";
      if (typeof onSuccess === "function") {
        await onSuccess(res.user);
      }
    } catch (err) {
      showError(err.message || "Gagal masuk. Periksa kembali PIN Anda.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Masuk";
    }
  }

  function showError(msg) {
    const errBox = document.getElementById("login-error-msg");
    if (!errBox) return;
    errBox.textContent = msg;
    errBox.classList.remove("hidden");
  }

  return {
    initLoginDirectory,
    toggleStaffField,
    handleLoginSubmit
  };
})();
