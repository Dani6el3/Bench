import { useEffect, useState } from "react";
import {
  useStore,
  updateState,
  getState,
  storageProblem,
  getOwner,
} from "../lib/store";
import { photoAction } from "../lib/photos";
import type { PersonalPhoto } from "../lib/photos";
import { Icon, Notice } from "./UI";
function Photo({
  photo,
  onDelete,
}: {
  photo: PersonalPhoto;
  onDelete: () => void;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(photo.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [photo.blob]);
  return (
    <figure className="personal-photo">
      <img src={url} alt={photo.caption} />
      <figcaption>{photo.caption}</figcaption>
      <button className="button secondary" onClick={onDelete}>
        Remove photo
      </button>
    </figure>
  );
}
export function Personal({ procedureId, evidenceOnly = false }: { procedureId: string; evidenceOnly?: boolean }) {
  const state = useStore();
  const owner = getOwner();
  const [photos, setPhotos] = useState<PersonalPhoto[]>([]);
  const [error, setError] = useState("");
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = () =>
    photoAction("list")
      .then((all) =>
        setPhotos(all.filter((p) => p.procedureId === procedureId)),
      )
      .catch(() => setError("Photo storage is unavailable in this browser."));
  useEffect(() => {
    void refresh();
    window.addEventListener('bench-photos-changed',refresh);
    return ()=>window.removeEventListener('bench-photos-changed',refresh);
  }, [procedureId, owner]);
  return (
    <section className="personal">
      {!evidenceOnly && <>
      <p className="eyebrow">
        MY OBSERVATIONS ·{" "}
        {owner === "guest" ? "LOCAL ONLY" : "SAVED LOCALLY · SYNC WHEN ONLINE"}
      </p>
      <h3>Your notes, separate from the manual.</h3>
      <p className="small muted">
        For learning observations only. Do not include patient names,
        identifiers or identifiable specimen labels.
      </p>
      <label className="field">
        Bench notes
        <textarea
          rows={5}
          value={state.notes[procedureId] ?? ""}
          placeholder="What did you observe? What will you confirm with your supervisor?"
          onChange={(e) =>
            updateState({
              notes: { ...getState().notes, [procedureId]: e.target.value },
            })
          }
        />
      </label>
      <label className="field">
        Personal local-setup entry
        <textarea
          rows={3}
          value={state.localSetup[procedureId] || ""}
          placeholder="SOP reference or equipment setting to confirm. Personal notes do not approve a method."
          onChange={(e) =>
            updateState({
              localSetup: {
                ...getState().localSetup,
                [procedureId]: e.target.value,
              },
            })
          }
        />
      </label>
      <p className="small muted">
        {storageProblem()
          ? "Saving unavailable — see storage notice."
          : "Notes save on this device as you type."}
      </p>
      </>}
      <label className="field">
        {evidenceOnly ? "Evidence caption / SOP revision" : "Photo caption / description"}
        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Describe the de-identified bench photograph"
        />
      </label>
      <label
        className={`button secondary upload ${!caption.trim() || busy ? "disabled" : ""}`}
      >
        <Icon name="camera" />
        {busy ? "Saving photo…" : "Attach a local photo"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={!caption.trim() || busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) {
              setError("Use an image smaller than 5 MB.");
              return;
            }
            if (
              !["image/jpeg", "image/png", "image/webp"].includes(file.type)
            ) {
              setError("Use JPEG, PNG or WebP.");
              return;
            }
            setBusy(true);
            try {
              await photoAction("put", {
                id: crypto.randomUUID(),
                procedureId,
                caption: caption.trim(),
                blob: file,
                at: Date.now(),
              });
              setError("");
              setCaption("");
              await refresh();
            } catch {
              setError("Photo could not be saved. Storage may be full.");
            } finally {
              setBusy(false);
              e.target.value = "";
            }
          }}
        />
      </label>
      <p className="small muted">
        {owner==='guest'?'Photos stay on this device until you sign in.':'Photos save locally and sync privately when online.'} Maximum 5 MB per photo. No patient names, identifiers or identifiable specimen labels.
      </p>
      {error && <Notice title="Storage problem">{error}</Notice>}
      <div className="photo-grid">
        {photos.map((p) => (
          <Photo
            key={p.id}
            photo={p}
            onDelete={() => {
              if (
                window.confirm("Remove this personal photo from this device?")
              )
                void photoAction("delete", p.id)
                  .then(refresh)
                  .catch(() => setError("Photo could not be removed."));
            }}
          />
        ))}
      </div>
    </section>
  );
}
