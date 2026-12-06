(() => {
  const body = document.body;
  const main = document.querySelector("main") || body;
  const auth = window.ANSUYA_AUTH;

  function replacePageContent(...elements) {
    if (main !== body) body.replaceChildren(main);
    main.replaceChildren(...elements);
    body.hidden = false;
  }

  function showMessage(heading, detail, actionLabel, action) {
    const title = document.createElement("h1");
    title.textContent = heading;
    const message = document.createElement("p");
    message.textContent = detail;
    const elements = [title, message];
    if (actionLabel && action) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn";
      button.textContent = actionLabel;
      button.addEventListener("click", action);
      elements.push(button);
    }
    replacePageContent(...elements);
  }

  async function run() {
    if (window.ANSUYA_SUPABASE_CONFIG?.environment === "demo") {
      body.hidden = false;
      return;
    }
    if (!auth || !auth.configured()) {
      showMessage("Production access is not configured", "Set the Supabase project URL and publishable key before deploying this site.");
      return;
    }

    let session = auth.readSession();
    if (!session) {
      location.replace("admin-login.html");
      return;
    }

    try {
      session = await auth.refresh(session);
      const user = await auth.getUser(session);
      if (!user || user.id !== session.user_id) {
        auth.clearSession();
        location.replace("admin-login.html");
        return;
      }

      if (session.role === "owner" || session.role === "platform_admin") {
        const assurance = await auth.getAssurance(session);
        if (assurance.currentLevel !== "aal2") {
          auth.clearSession();
          location.replace(session.role === "platform_admin" ? "platform-admin-login.html" : "admin-login.html");
          return;
        }
      }

      const required = (body.dataset.requiredRoles || "").split(",").filter(Boolean);
      if (required.includes("platform_admin")) {
        if (!await auth.getPlatformAdmin(session, user.id)) {
          auth.clearSession();
          location.replace("platform-admin-login.html");
          return;
        }
      } else {
        const memberships = await auth.getMemberships(session, user.id);
        const match = memberships.find(member =>
          member.tenant_id === session.tenant_id &&
          member.role === session.role &&
          member.is_active !== false &&
          ["trial", "active", "grace"].includes(member.tenants?.status) &&
          required.includes(member.role)
        );
        if (!match) {
          auth.clearSession();
          location.replace("admin-login.html");
          return;
        }
      }

      window.ANSUYA_AUTH_CONTEXT = Object.freeze({
        userId: user.id,
        tenantId: session.tenant_id || null,
        role: session.role,
        accessToken: session.access_token
      });

      const heading = document.createElement("h1");
      heading.textContent = "Secure sign-in verified";
      const notice = document.createElement("p");
      notice.textContent = "This workspace is fail-closed until its restaurant data operations are connected to Supabase. Demo records and local-only transactions are disabled; do not enter operational data.";
      const signOut = document.createElement("button");
      signOut.type = "button";
      signOut.className = "btn";
      signOut.textContent = "Sign out";
      signOut.addEventListener("click", async () => {
        signOut.disabled = true;
        try {
          await auth.signOut(session);
          location.replace("admin-login.html");
        } catch {
          showMessage("Local sign-out completed", "The browser session was cleared, but Supabase could not confirm remote sign-out. Close this tab and retry when the service is available.");
        }
      });
      replacePageContent(heading, notice, signOut);
    } catch {
      showMessage(
        "Access could not be verified",
        "Supabase could not confirm your session and restaurant permissions. This page remains locked; check your connection and try again.",
        "Try again",
        () => location.reload()
      );
    }
  }

  run();
})();
