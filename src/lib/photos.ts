import { getOwner, getState, updateState } from "./store";
export type PersonalPhoto = {
  id: string;
  procedureId: string;
  caption: string;
  blob: Blob;
  at: number;
};
function db(owner = getOwner()) {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(
      owner === "guest" ? "bench-photos" : `bench-photos-${owner}`,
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
  // Copy blobs into the account namespace first; background sync uploads after the merge.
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
  remote = false,
  owner = getOwner(),
): Promise<PersonalPhoto[]> {
  const database = await db(owner);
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
      if(!remote && owner===getOwner() && action!=='list') {
        const old=typeof value==='string'?getState().engagement[`photo:${value}`]:null;
        const photo=typeof value==='object'?value:null;
        const record=photo?{type:'photo' as const,id:photo.id,procedureId:photo.procedureId,caption:photo.caption,at:photo.at,mime:photo.blob.type as 'image/jpeg'|'image/png'|'image/webp',deleted:false}:old?.type==='photo'?{...old,deleted:true}:null;
        if(record)updateState({engagement:{...getState().engagement,[`photo:${record.id}`]:record}});
      }
      if(action!=='list'&&typeof window!=='undefined')window.dispatchEvent(new Event('bench-photos-changed'));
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
