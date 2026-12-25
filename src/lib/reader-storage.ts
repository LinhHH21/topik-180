export type ReaderBook = "student" | "workbook";
export type ReaderProgress = { page: number; bookmarks: number[]; notes: Record<number, string> };

export const emptyProgress = (): ReaderProgress => ({ page: 1, bookmarks: [], notes: {} });

// Keep personal textbooks on this device. No PDF bytes are sent to the server.
export async function textbookFile(book: ReaderBook, file?: File): Promise<File | undefined> {
  // Some WebKit builds cannot persist File/Blob objects in IndexedDB. Store the
  // bytes and metadata instead, and rebuild the File when reopening the reader.
  const stored = file ? {
    name: file.name,
    type: file.type,
    lastModified: file.lastModified,
    bytes: await file.arrayBuffer(),
  } : undefined;
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("topik-reader", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("books");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    const value = await new Promise<unknown>((resolve, reject) => {
      const transaction = db.transaction("books", file ? "readwrite" : "readonly");
      const store = transaction.objectStore("books");
      const request = stored ? store.put(stored, book) : store.get(book);
      transaction.oncomplete = () => resolve(file ?? request.result);
      transaction.onerror = () => reject(transaction.error ?? request.error ?? new Error("PDF storage failed"));
      transaction.onabort = () => reject(transaction.error ?? new Error("PDF storage aborted"));
    });
    if (value instanceof File) return value; // Previously saved browser files.
    if (value && typeof value === "object" && "bytes" in value && value.bytes instanceof ArrayBuffer) {
      const saved = value as typeof stored;
      if (saved) return new File([saved.bytes], saved.name, { type: saved.type, lastModified: saved.lastModified });
    }
    return undefined;
  } finally { db.close(); }
}

export function readProgress(key: string): ReaderProgress {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!value || !Number.isInteger(value.page) || value.page < 1) return emptyProgress();
    return {
      page: value.page,
      bookmarks: Array.isArray(value.bookmarks) ? value.bookmarks.filter((p: unknown) => Number.isInteger(p) && Number(p) > 0) : [],
      notes: value.notes && typeof value.notes === "object" ? value.notes : {},
    };
  } catch { return emptyProgress(); }
}
