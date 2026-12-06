(() => {
  const config = window.ANSUYA_SUPABASE_CONFIG || {};
  const sessionKey = "ansuya_auth_session_v1";

  function isPublicKey(value) {
    if (typeof value !== "string" || !value || /^(your|replace|placeholder|example)/i.test(value)) return false;
    if (value.startsWith("sb_publishable_")) return value.length > "sb_publishable_".length;

    const parts = value.split(".");
    if (parts.length !== 3) return false;
    try {
      const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const padded = payload + "=".repeat((4 - payload.length % 4) % 4);
      return JSON.parse(atob(padded)).role === "anon";
    } catch {
      return false;
    }
  }

  function configured() {
    if (typeof config.url !== "string" || typeof config.publishableKey !== "string" || !isPublicKey(config.publishableKey)) {
      return false;
    }
    try {
      const url = new URL(config.url);
      const localDevelopment = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
      const productionUrl = url.protocol === "https:" && /^[a-z0-9]{20}\.supabase\.co$/.test(url.hostname);
      return (localDevelopment || productionUrl) && !url.username && !url.password && !url.search && !url.hash;
    } catch {
      return false;
    }
  }

  async function request(path, { method = "GET", body, token, headers = {} } = {}) {
    if (!configured()) throw new Error("Enter a valid Supabase project URL and public publishable key in supabase-config.js.");
    let response;
    try {
      response = await fetch(`${config.url.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`, {
        method,
        headers: {
          apikey: config.publishableKey,
          Authorization: `Bearer ${token || config.publishableKey}`,
          ...(body ? { "Content-Type": "application/json" } : {}),
          ...headers
        },
        ...(body ? { body: JSON.stringify(body) } : {})
      });
    } catch {
      throw new Error("Could not reach Supabase. Check the project URL and network connection.");
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    if (!response.ok) {
      const message = data && (data.msg || data.message || data.error_description);
      throw new Error(typeof message === "string" ? message : `Supabase request failed (${response.status}).`);
    }
    return data;
  }

  function readSession() {
    try {
      const value = JSON.parse(sessionStorage.getItem(sessionKey) || "null");
      return value && value.access_token && value.refresh_token && value.user_id ? value : null;
    } catch {
      return null;
    }
  }

  function writeSession(session) {
    sessionStorage.setItem(sessionKey, JSON.stringify(session));
  }

  function clearSession() {
    sessionStorage.removeItem(sessionKey);
  }

  async function signIn(email, password) {
    const data = await request("auth/v1/token?grant_type=password", {
      method: "POST",
      body: { email, password }
    });
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + Number(data.expires_in || 3600) * 1000,
      user_id: data.user && data.user.id
    };
  }

  async function refresh(session) {
    if (session.expires_at && session.expires_at > Date.now() + 60000) return session;
    const data = await request("auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: { refresh_token: session.refresh_token }
    });
    const updated = {
      ...session,
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + Number(data.expires_in || 3600) * 1000,
      user_id: data.user && data.user.id
    };
    writeSession(updated);
    return updated;
  }

  async function getUser(session) {
    return request("auth/v1/user", { token: session.access_token });
  }

  async function getAssurance(session) {
    return request("auth/v1/aal", { token: session.access_token });
  }

  async function getMemberships(session, userId) {
    const query = new URLSearchParams({
      select: "tenant_id,role,is_active,tenants(name,status)",
      user_id: `eq.${userId}`,
      is_active: "eq.true"
    });
    return request(`rest/v1/tenant_members?${query}`, { token: session.access_token });
  }

  async function getPlatformAdmin(session, userId) {
    const query = new URLSearchParams({ select: "user_id", user_id: `eq.${userId}` });
    const rows = await request(`rest/v1/platform_admins?${query}`, { token: session.access_token });
    return Array.isArray(rows) && rows.some(row => row.user_id === userId);
  }

  async function signOut(session) {
    try {
      if (session && session.access_token) await request("auth/v1/logout", { method: "POST", token: session.access_token });
    } finally {
      clearSession();
    }
  }

  window.ANSUYA_AUTH = Object.freeze({
    configured,
    request,
    readSession,
    writeSession,
    clearSession,
    signIn,
    refresh,
    getUser,
    getAssurance,
    getMemberships,
    getPlatformAdmin,
    signOut
  });
})();
