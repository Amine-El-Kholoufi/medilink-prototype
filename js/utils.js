/* MediLink — utilitaires partagés
   Prototype front-end : les données restent dans localStorage du navigateur.
*/
(function () {
  "use strict";

  function parseJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      var value = JSON.parse(raw);
      return value === null || value === undefined ? fallback : value;
    } catch (e) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function esc(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(normalizeEmail(email));
  }

  function isValidPhone(phone) {
    var value = String(phone || "").trim();
    return /^[+0-9 ()-]{8,20}$/.test(value) && value.replace(/\D/g, "").length >= 8;
  }

  /* Hachage non cryptographique pour la démo uniquement. */
  function hashPassword(password) {
    var str = "medilink-demo::" + String(password || "");
    var h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0;
    for (var i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }

  function getUsers() {
    var users = parseJSON("medilink_users", null);
    if (Array.isArray(users)) return users;
    var legacy = parseJSON("medilink_user", null);
    if (legacy && legacy.email) {
      var migrated = Object.assign({}, legacy);
      if (migrated.password && !migrated.passwordHash) {
        migrated.passwordHash = hashPassword(migrated.password);
        delete migrated.password;
      }
      migrated.email = normalizeEmail(migrated.email);
      saveJSON("medilink_users", [migrated]);
      return [migrated];
    }
    return [];
  }

  function saveUsers(users) {
    return saveJSON("medilink_users", users);
  }

  function findUserByEmail(email) {
    var target = normalizeEmail(email);
    return getUsers().find(function (user) {
      return normalizeEmail(user.email) === target;
    }) || null;
  }

  function setSession(email) {
    return saveJSON("medilink_session", { email: normalizeEmail(email), at: new Date().toISOString() });
  }

  function clearSession() {
    try {
      localStorage.removeItem("medilink_session");
      localStorage.removeItem("medilink_user");
    } catch (e) {}
  }

  function getCurrentUser() {
    var session = parseJSON("medilink_session", null);
    if (!session || !session.email) return null;
    var user = findUserByEmail(session.email);
    if (!user) {
      clearSession();
      return null;
    }
    return user;
  }

  function basePrefix() {
    var path = location.pathname.replace(/\\/g, "/");
    return path.indexOf("/patient/") !== -1 || path.indexOf("/doctor/") !== -1 ? "../" : "";
  }

  function safeNext(value) {
    var raw = String(value || "").trim();
    if (!raw || raw.indexOf("://") !== -1 || raw.indexOf("//") === 0) return "";
    if (raw.indexOf("/manus-") === 0 || raw.indexOf("/api/") === 0) return "";
    return raw.charAt(0) === "/" ? raw : "/" + raw;
  }

  function loginUrlWithNext() {
    var next = location.pathname + location.search;
    return basePrefix() + "login.html?next=" + encodeURIComponent(next);
  }

  function requireRole(role) {
    var user = getCurrentUser();
    if (!user || user.role !== role) {
      location.href = loginUrlWithNext();
      return null;
    }
    return user;
  }

  function bindLogout(scope) {
    var root = scope || document;
    root.querySelectorAll("[data-logout]").forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        clearSession();
        location.href = basePrefix() + "index.html";
      });
    });
  }

  function formatDateFR(iso) {
    if (!iso) return "—";
    var date = new Date(iso + "T00:00:00");
    if (isNaN(date.getTime())) return String(iso);
    return date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  }

  function todayISO() {
    var date = new Date();
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  function showError(element, message) {
    if (!element) { alert(message); return; }
    element.textContent = message;
    element.hidden = false;
  }

  function clearError(element) {
    if (!element) return;
    element.textContent = "";
    element.hidden = true;
  }

  window.ML = {
    parseJSON: parseJSON,
    saveJSON: saveJSON,
    esc: esc,
    normalizeEmail: normalizeEmail,
    isValidEmail: isValidEmail,
    isValidPhone: isValidPhone,
    hashPassword: hashPassword,
    getUsers: getUsers,
    saveUsers: saveUsers,
    findUserByEmail: findUserByEmail,
    setSession: setSession,
    clearSession: clearSession,
    getCurrentUser: getCurrentUser,
    requireRole: requireRole,
    bindLogout: bindLogout,
    formatDateFR: formatDateFR,
    todayISO: todayISO,
    showError: showError,
    clearError: clearError,
    safeNext: safeNext,
    loginUrlWithNext: loginUrlWithNext,
    basePrefix: basePrefix
  };
})();
