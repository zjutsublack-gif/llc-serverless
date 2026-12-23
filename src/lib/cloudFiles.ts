import {
  Firestore,
  deleteDoc,
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import { getMimeTypeFromName } from './fileStore';

export const CLOUD_FILE_CHUNK_SIZE = 450_000; // ~600 KB base64 per Firestore chunk doc (< 1 MiB limit)
export const MAX_CLOUD_FALLBACK_BYTES = 4 * 1024 * 1024; // 4 MB max (up to 10 chunks)

interface CloudFileMeta {
  ownerId: string;
  companyId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  totalChunks: number;
  createdAt: string;
}

function uint8ToBase64(bytes: Uint8Array): string {
  const step = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += step) {
    const slice = bytes.subarray(i, i + step);
    parts.push(String.fromCharCode.apply(null, Array.from(slice)));
  }
  return btoa(parts.join(''));
}

function base64ToUint8(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function uploadFileChunksToFirestore(
  db: Firestore,
  docId: string,
  file: File,
  ownerId: string,
  companyId: string
): Promise<void> {
  if (file.size <= 0) {
    throw new Error('The selected file is empty.');
  }
  if (file.size > MAX_CLOUD_FALLBACK_BYTES) {
    throw new Error(
      'File exceeds the 4 MB cloud upload limit. Compress the file under 4 MB or enable Firebase Storage rules for larger files.'
    );
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const totalChunks = Math.ceil(bytes.length / CLOUD_FILE_CHUNK_SIZE);
  const now = new Date().toISOString();
  const mimeType = file.type || getMimeTypeFromName(file.name);

  const meta: CloudFileMeta = {
    ownerId,
    companyId: companyId || 'pending',
    fileName: file.name,
    mimeType,
    sizeBytes: file.size,
    totalChunks,
    createdAt: now,
  };

  // Write parent metadata first so security rule parent ownership checks pass on chunks
  await setDoc(doc(db, 'document_files', docId), meta);

  const writtenIndices: number[] = [];
  try {
    for (let i = 0; i < totalChunks; i += 1) {
      const start = i * CLOUD_FILE_CHUNK_SIZE;
      const end = Math.min(start + CLOUD_FILE_CHUNK_SIZE, bytes.length);
      const encoded = uint8ToBase64(bytes.subarray(start, end));
      await setDoc(doc(db, 'document_files', docId, 'chunks', String(i)), {
        ownerId,
        index: i,
        data: encoded,
        createdAt: now,
      });
      writtenIndices.push(i);
    }
  } catch (err) {
    // Best-effort cleanup of partial uploads
    await Promise.allSettled([
      ...writtenIndices.map((idx) =>
        deleteDoc(doc(db, 'document_files', docId, 'chunks', String(idx)))
      ),
      deleteDoc(doc(db, 'document_files', docId)),
    ]);
    throw err;
  }
}

export async function downloadFileBlobFromFirestore(
  db: Firestore,
  docId: string,
  fallbackFileName = 'document.pdf'
): Promise<Blob | null> {
  const metaSnap = await getDoc(doc(db, 'document_files', docId));
  if (!metaSnap.exists()) return null;

  const meta = metaSnap.data() as Partial<CloudFileMeta>;
  const totalChunks = Number(meta.totalChunks || 0);
  if (!Number.isFinite(totalChunks) || totalChunks <= 0) return null;

  const chunkSnaps = await Promise.all(
    Array.from({ length: totalChunks }, (_, idx) =>
      getDoc(doc(db, 'document_files', docId, 'chunks', String(idx)))
    )
  );

  const byteParts: BlobPart[] = [];
  for (let i = 0; i < chunkSnaps.length; i += 1) {
    const snap = chunkSnaps[i];
    if (!snap.exists()) return null;
    const chunkData = snap.data()?.data;
    if (typeof chunkData !== 'string' || !chunkData) return null;
    const arr = base64ToUint8(chunkData);
    byteParts.push(arr.buffer.slice(arr.byteOffset, arr.byteOffset + arr.byteLength) as ArrayBuffer);
  }

  const mimeType = meta.mimeType || getMimeTypeFromName(meta.fileName || fallbackFileName);
  return new Blob(byteParts, { type: mimeType });
}

export async function deleteFileChunksFromFirestore(
  db: Firestore,
  docId: string
): Promise<void> {
  const metaSnap = await getDoc(doc(db, 'document_files', docId)).catch(() => null);
  if (metaSnap && metaSnap.exists()) {
    const totalChunks = Number(metaSnap.data()?.totalChunks || 0);
    if (Number.isFinite(totalChunks) && totalChunks > 0) {
      await Promise.allSettled(
        Array.from({ length: totalChunks }, (_, idx) =>
          deleteDoc(doc(db, 'document_files', docId, 'chunks', String(idx)))
        )
      );
    }
    await deleteDoc(doc(db, 'document_files', docId)).catch(() => {});
  }
}
