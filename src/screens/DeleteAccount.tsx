import { clearAssessmentCache } from '../lib/competency-sync';
import { deleteRemoteAccount } from "../lib/auth-actions";
import { removeCloudPhotos, resumePhotoSync } from '../lib/photo-sync';
import { useState } from "react";
import { getAccount, setAccount, useAccount } from "../lib/auth";
import { supabase } from "../lib/supabase";
import { getOwner, leaveAccount } from "../lib/store";
import { clearAccountPhotos } from "../lib/photos";
import { go } from "../lib/router";
import { Notice } from "../components/UI";
export function DeleteAccount() {
  const a = useAccount();
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [deleted, setDeleted] = useState(
    () => localStorage.getItem("bench-deletion-receipt") === getOwner(),
  );
  if (!a.identity && !deleted)
    return (
      <div className="account-page">
        <h1>Delete account</h1>
        <p>Sign in to the account you want to delete.</p>
        <a className="button primary" href="#/auth">
          Sign in
        </a>
        <a className="button secondary" href="#/">
          Back to manuals
        </a>
      </div>
    );
  async function remove() {
    if (confirm !== "DELETE" || !supabase || !navigator.onLine) {
      setError("Reconnect and type DELETE to continue.");
      return;
    }
    setBusy(true);
    setError("");
    let cloudDeleted = deleted;
    try {
      const id = getOwner();
      if (!deleted) {
        await removeCloudPhotos(id);
        await deleteRemoteAccount(supabase, id);
        cloudDeleted = true;
        localStorage.setItem("bench-deletion-receipt", id);
        setDeleted(true);
      }
      await clearAccountPhotos(id);
      clearAssessmentCache(id);
      leaveAccount(true);
      localStorage.removeItem("bench-identity");
      await supabase.auth.signOut({ scope: "local" });
      resumePhotoSync();
      localStorage.removeItem("bench-deletion-receipt");
      setAccount({
        identity: null,
        recovery: false,
        needsSignIn: false,
        message: "",
        sync: "Guest · local only",
      });
      go("/");
    } catch {
      resumePhotoSync();
      setError(
        cloudDeleted
          ? "Cloud account deleted. Close other Bench tabs, then retry to clear the device copy."
          : "Deletion could not finish. Your account has not been confirmed deleted. Reconnect, check setup or sign in again, then retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="account-page">
      <a className="back-link" href="#/profile">
        ← Profile
      </a>
      <h1>Delete account and data</h1>
      <Notice title="This cannot be undone">
        Your cloud profile, synced notes, bookmarks, study progress, posting and
        merge backups will be deleted. This device’s account copy and photos
        will also be removed. Manuals stay available as a guest.
      </Notice>
      <p>
        Export anything you need from Me / Profile first. Other devices may
        retain offline copies until you remove them there. Downloaded exports
        and provider backups follow their own retention rules.
      </p>
      <label className="field">
        Type DELETE to confirm
        <input
          autoComplete="off"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </label>
      <p role="alert">{error}</p>
      <button
        className="button primary full"
        disabled={busy || confirm !== "DELETE"}
        onClick={remove}
      >
        {busy
          ? "Deleting…"
          : deleted
            ? "Finish clearing this device"
            : "Permanently delete my account"}
      </button>
      <a className="button secondary full" href="#/profile">
        Keep my account
      </a>
    </div>
  );
}
