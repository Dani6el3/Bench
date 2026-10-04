import { getOwner } from "./store";
export type PersonalPhoto = {
  id: string;
  procedureId: string;
  caption: string;
  blob: Blob;
  at: number;
};
function db() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(
      getOwner() === "guest" ? "bench-photos" : `bench-photos-${getOwner()}`,
      1,
    );
    request.onupgradeneeded = () =>
      request.result.createObjectStore("photos", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export function clearAccountPhotos(id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.deleteDatabase(`bench-photos-${id}`);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
    r.onblocked = () =>
      reject(new Error("Close other Bench tabs before clearing photos."));
  });
}
export async function copyGuestPhotos(id: string) {
  // Photos remain device-only; copy into the account namespace without uploading.
  const open = (name: string) =>
    new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open(name, 1);
      r.onupgradeneeded = () =>
        r.result.createObjectStore("photos", { keyPath: "id" });
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  const from = await open("bench-photos");
  const photos = await new Promise<PersonalPhoto[]>((resolve, reject) => {
    const r = from.transaction("photos").objectStore("photos").getAll();
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  from.close();
  const to = await open(`bench-photos-${id}`);
  await new Promise<void>((resolve, reject) => {
    const tx = to.transaction("photos", "readwrite");
    for (const p of photos) tx.objectStore("photos").put(p);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  to.close();
  await new Promise<void>((resolve, reject) => {
    const r = indexedDB.deleteDatabase("bench-photos");
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
    r.onblocked = () =>
      reject(new Error("Close other tabs to finish moving guest photos."));
  });
}
export async function photoAction(
  action: "list" | "put" | "delete",
  value?: PersonalPhoto | string,
): Promise<PersonalPhoto[]> {
  const database = await db();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(
      "photos",
      action === "list" ? "readonly" : "readwrite",
    );
    const store = tx.objectStore("photos");
    const req =
      action === "list"
        ? store.getAll()
        : action === "put"
          ? store.put(value)
          : store.delete(value as string);
    let result: PersonalPhoto[] = [];
    req.onsuccess = () => {
      if (action === "list") result = req.result as PersonalPhoto[];
    };
    tx.oncomplete = () => {
      database.close();
      resolve(result);
    };
    tx.onerror = () => {
      database.close();
      reject(tx.error);
    };
    tx.onabort = () => {
      database.close();
      reject(tx.error);
    };
  });
}
