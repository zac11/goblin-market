import React, { useState, useEffect, useRef } from "react";
import { UserRound, LogOut, X, ShieldCheck } from "lucide-react";
let googleScript;
function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (!googleScript)
    googleScript = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = () => resolve(window.google);
      script.onerror = () => {
        googleScript = null;
        reject(
          new Error(
            "Google sign-in could not load. Please check your connection.",
          ),
        );
      };
      document.head.appendChild(script);
    });
  return googleScript;
}
export function AccountMenu({ onIdentityChange }) {
  const [session, setSession] = useState({
    user: null,
    googleConfigured: false,
    loading: true,
  });
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const notify = useRef(onIdentityChange);
  notify.current = onIdentityChange;
  const dialog = useRef(null),
    googleButton = useRef(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/session", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (alive) {
          setSession({ ...data, loading: false });
          notify.current?.(data.user || null);
        }
      })
      .catch(() => {
        if (alive)
          setSession({ user: null, googleConfigured: false, loading: false });
      });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const el = dialog.current;
    el.showModal();
    const cancel = (e) => {
      e.preventDefault();
      setOpen(false);
    };
    el.addEventListener("cancel", cancel);
    return () => {
      el.removeEventListener("cancel", cancel);
      previous?.focus();
    };
  }, [open]);
  useEffect(() => {
    if (!open || session.user || !session.googleConfigured) return;
    let alive = true;
    async function setup() {
      try {
        const [google, response] = await Promise.all([
          loadGoogle(),
          fetch("/api/auth/google/challenge", { credentials: "same-origin" }),
        ]);
        if (!response.ok)
          throw new Error(
            "Google sign-in is temporarily unavailable. Please try again.",
          );
        const { nonce } = await response.json();
        if (!alive || !googleButton.current) return;
        google.accounts.id.initialize({
          client_id: session.clientId,
          nonce,
          auto_select: false,
          callback: async ({ credential }) => {
            if (!alive) return;
            setBusy(true);
            setError("");
            try {
              const r = await fetch("/api/auth/google", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential }),
              });
              const data = await r.json();
              if (!r.ok)
                throw new Error(data.error || "Sign-in could not be verified.");
              if (alive) {
                setSession((s) => ({ ...s, user: data.user }));
                notify.current?.(data.user);
                setOpen(false);
              }
            } catch (e) {
              if (alive) setError(e.message);
            } finally {
              if (alive) setBusy(false);
            }
          },
        });
        google.accounts.id.renderButton(googleButton.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          width: 300,
        });
      } catch (e) {
        if (alive) setError(e.message);
      }
    }
    setup();
    return () => {
      alive = false;
    };
  }, [open, session.googleConfigured, session.clientId, session.user]);
  async function logout() {
    setBusy(true);
    try {
      const r = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!r.ok) throw new Error("Could not sign out. Please try again.");
      setSession((s) => ({ ...s, user: null }));
      notify.current?.(null);
      setOpen(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        className="account-button"
        disabled={session.loading}
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        <UserRound size={15} />
        <span>
          {session.loading
            ? "Account…"
            : session.user
              ? session.user.name?.split(" ")[0] || "Your account"
              : "Sign in"}
        </span>
      </button>
      {open && (
        <dialog
          ref={dialog}
          className="modal account-modal"
          aria-label="Adventurer account"
        >
          <button
            className="modal-close icon-button"
            onClick={() => setOpen(false)}
            aria-label="Close account"
          >
            <X size={20} />
          </button>
          <div className="account-seal">
            <ShieldCheck size={28} />
          </div>
          <div className="eyebrow">A FAMILIAR FACE IN AN UNFAMILIAR REALM</div>
          <h2>
            {session.user
              ? "Welcome back, adventurer."
              : "A name for your next adventure."}
          </h2>
          {session.user ? (
            <>
              <p className="account-email">
                {session.user.name}
                <br />
                {session.user.email}
              </p>
              <p>
                Your progress is saved in this browser for this Google account.
              </p>
              <button
                className="realm-button subtle"
                disabled={busy}
                onClick={logout}
              >
                <LogOut size={14} /> Sign out of Google profile
              </button>
            </>
          ) : (
            <>
              <p>
                Sign in with your Google or Gmail account, or keep exploring as
                a guest. Your treasures stay on this device.
              </p>
              {session.googleConfigured ? (
                <div className="google-signin-slot" ref={googleButton} />
              ) : (
                <div className="google-setup">
                  <strong>Google sign-in is awaiting configuration.</strong>
                  <p>
                    The site owner needs to connect the Google OAuth client ID.
                    Guest gameplay is ready now.
                  </p>
                </div>
              )}
              <button
                className="realm-button subtle"
                onClick={() => setOpen(false)}
              >
                Keep playing as a guest
              </button>
            </>
          )}
          {busy && <p role="status">Verifying your account…</p>}
          {error && (
            <p className="settings-error" role="alert">
              {error}
            </p>
          )}
        </dialog>
      )}
    </>
  );
}
