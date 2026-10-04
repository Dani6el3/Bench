export type PersonalPhoto = {
  id: string;
  procedureId: string;
  caption: string;
  blob: Blob;
  at: number;
};
function db() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("bench-photos", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("photos", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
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
