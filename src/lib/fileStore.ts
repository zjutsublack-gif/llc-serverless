const DB_NAME = 'foundra_files_db';
const DB_VERSION = 1;
const STORE_NAME = 'files';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open file store'));
  });
}

export async function saveFileBlob(docId: string, file: Blob): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(file, docId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save file blob'));
    };
  });
}

export async function getFileBlob(docId: string): Promise<Blob | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(docId);
    request.onsuccess = () => {
      db.close();
      resolve((request.result as Blob | undefined) ?? null);
    };
    request.onerror = () => {
      db.close();
      reject(request.error ?? new Error('Failed to read file blob'));
    };
  });
}

export async function deleteFileBlob(docId: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(docId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to delete file blob'));
    };
  });
}

export function getMimeTypeFromName(fileName: string, fallback = 'application/octet-stream'): string {
  const ext = fileName.toLowerCase().split('.').pop() ?? '';
  switch (ext) {
    case 'pdf':
      return 'application/pdf';
    case 'png':
      return 'image/png';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'svg':
      return 'image/svg+xml';
    case 'csv':
      return 'text/csv';
    case 'txt':
      return 'text/plain';
    case 'doc':
      return 'application/msword';
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    default:
      return fallback;
  }
}

export function isImageFile(fileName: string, mimeType?: string): boolean {
  if (mimeType && mimeType.startsWith('image/')) return true;
  return /\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(fileName);
}

export function isPdfFile(fileName: string, mimeType?: string): boolean {
  if (mimeType === 'application/pdf') return true;
  return /\.pdf$/i.test(fileName);
}

export function triggerBlobDownload(blobOrUrl: Blob | string, fileName: string): void {
  const anchor = document.createElement('a');
  let objectUrl: string | null = null;

  if (typeof blobOrUrl === 'string') {
    anchor.href = blobOrUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  } else {
    const typedBlob = blobOrUrl.type
      ? blobOrUrl
      : new Blob([blobOrUrl], { type: getMimeTypeFromName(fileName) });
    objectUrl = URL.createObjectURL(typedBlob);
    anchor.href = objectUrl;
  }

  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  if (objectUrl) {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl!), 1500);
  }
}
