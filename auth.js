(() => {
  const roles = {
    owner: { title: "Owner / Admin", dest: "admin.html" },
    manager: { title: "Restaurant Manager", dest: "admin.html" },
    captain: { title: "Floor Captain", dest: "captain.html" },
    kitchen: { title: "KOT Kitchen", dest: "kitchen.html" },
    cashier: { title: "Cashier / POS", dest: "pos.html" },
    platform_admin: { title: "Platform Admin", dest: "platform-admin.html" }
  };
  const role = document.body.dataset.role || "owner";
  const config = roles[role];
  const form = document.getElementById("demoLogin");
  if (!config || !form) return;

  const title = document.getElementById("roleTitle");
  if (title) title.textContent = config.title;
  const error = document.createElement("p");
  error.id = "authError";
  error.className = "notice danger";
  error.setAttribute("role", "alert");
  error.hidden = true;

  form.innerHTML = '<label class="field" for="staffEmail">Work email<input id="staffEmail" type="email" autocomplete="username" required></label><label class="field" for="staffPassword">Password<input id="staffPassword" type="password" autocomplete="current-password" required></label><label class="field" for="restaurant">Restaurant<select id="restaurant" required disabled><option value="">Sign in to load your assigned restaurants</option></select></label><button class="btn auth-submit" type="submit">Sign in <span aria-hidden="true">→</span></button>';
  form.after(error);

  const showError = message => {
    error.textContent = message;
    error.hidden = false;
  };
  const client = window.ANSUYA_AUTH;
  if (!client) {
    showError("Supabase authentication failed to load. Reload the page; if this persists, check that supabase-auth.js is available.");
    form.querySelectorAll("input,select,button").forEach(control => { control.disabled = true; });
    return;
  }
  if (!client.configured()) {
    showError("Replace the example URL and key in supabase-config.js with your actual Supabase project URL and publishable key.");
    form.querySelectorAll("input,select,button").forEach(control => { control.disabled = true; });
    return;
  }

  let pending = null;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    error.hidden = true;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      if (!pending) {
        const session = await client.signIn(
          document.getElementById("staffEmail").value.trim(),
          document.getElementById("staffPassword").value
        );
        pending = { session, matches: [] };
        if (!session.user_id) throw new Error("The authentication service did not return a user.");
        if (role === "owner" || role === "platform_admin") {
          const assurance = await client.getAssurance(session);
          if (assurance.currentLevel !== "aal2") {
            throw new Error("Owner and platform-admin access requires a completed MFA challenge (AAL2).");
          }
        }
        if (role === "platform_admin") {
          if (!await client.getPlatformAdmin(session, session.user_id)) throw new Error("This account is not an authorized platform administrator.");
          pending = { session, matches: [] };
          await finish(null);
          return;
        }
        const memberships = await client.getMemberships(session, session.user_id);
        const matches = memberships.filter(member =>
          member.role === role &&
          member.is_active !== false &&
          ["trial", "active", "grace"].includes(member.tenants?.status)
        );
        if (!matches.length) throw new Error("This account has no active access for this role. Ask your restaurant administrator.");
        pending = { session, matches };

        const tenant = document.getElementById("restaurant");
        tenant.replaceChildren(...matches.map(member => {
          const option = new Option(member.tenants?.name || "Assigned restaurant", member.tenant_id);
          return option;
        }));
        tenant.disabled = matches.length === 1;
        if (matches.length === 1) {
          await finish(matches[0]);
          return;
        }
        showError("Select one of your assigned restaurants, then sign in again.");
      } else {
        const tenantId = document.getElementById("restaurant").value;
        const membership = pending.matches.find(member => member.tenant_id === tenantId);
        if (!membership) throw new Error("Select a restaurant assigned to this account.");
        await finish(membership);
      }
    } catch (reason) {
      const sessionToRevoke = pending && pending.session;
      pending = null;
      client.clearSession();
      if (sessionToRevoke) {
        try {
          await client.signOut(sessionToRevoke);
        } catch (signOutError) {
          console.error("Could not revoke a rejected sign-in session:", signOutError);
        }
      }
      const tenant = document.getElementById("restaurant");
      tenant.replaceChildren(new Option("Sign in to load your assigned restaurants", ""));
      tenant.disabled = true;
      showError(reason instanceof Error ? reason.message : "Sign-in failed. Please try again.");
    } finally {
      submit.disabled = false;
    }
  });

  async function finish(membership) {
    const session = {
      ...pending.session,
      role,
      tenant_id: membership ? membership.tenant_id : null
    };
    client.writeSession(session);
    location.replace(config.dest);
  }
})();
