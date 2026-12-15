import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  getCountFromServer,
  serverTimestamp,
  writeBatch,
  Timestamp,
  type QueryConstraint,
} from "firebase/firestore"
import { db } from "./config"

export const COLLECTIONS = {
  ADMIN_USERS: "admin_users",
  LEARNING_TRACKS: "learning_tracks",
  LECTURERS: "lecturers",
  ZAD_COURSES: "zad_alrakb_courses",
  ZAD_LECTURES: "zad_alrakb_lectures",
  AJDAL_MEETINGS: "ajdal_meetings",
  MORTAJEZ_ARTICLES: "mortajez_articles",
  MORTAJEZ_TRANSCRIPTS: "mortajez_transcripts",
  FATEH_CONTENT: "fateh_content",
  SPECIAL_DIPLOMAS: "special_diplomas",
  SPECIAL_DIPLOMA_LECTURES: "special_diploma_lectures",
  MEDIA_LIBRARY: "media_library",
} as const

function requireDb() {
  if (!db) {
    throw new Error("Firebase Firestore is not configured")
  }
  return db
}

function normalizeDocData<T>(id: string, raw: Record<string, unknown>): T {
  const result: Record<string, unknown> = { id }
  for (const [key, value] of Object.entries(raw)) {
    if (value instanceof Timestamp) {
      result[key] = value.toDate().toISOString()
    } else {
      result[key] = value
    }
  }
  return result as T
}

export interface ListOptions {
  whereField?: string
  whereValue?: unknown
  orderByField?: string
  orderDirection?: "asc" | "desc"
  limitCount?: number
}

export async function listDocuments<T>(
  collectionName: string,
  options: ListOptions = {}
): Promise<T[]> {
  const firestore = requireDb()
  const constraints: QueryConstraint[] = []

  if (options.whereField && options.whereValue !== undefined) {
    constraints.push(where(options.whereField, "==", options.whereValue))
  }
  if (options.limitCount) {
    constraints.push(limit(options.limitCount))
  }

  const colRef = collection(firestore, collectionName)
  const q = constraints.length > 0 ? query(colRef, ...constraints) : colRef
  const snapshot = await getDocs(q)
  const items = snapshot.docs.map((d) => normalizeDocData<T>(d.id, d.data() as Record<string, unknown>))

  if (options.orderByField) {
    const field = options.orderByField
    const dir = options.orderDirection === "asc" ? 1 : -1
    items.sort((a, b) => {
      const av = (a as Record<string, unknown>)[field]
      const bv = (b as Record<string, unknown>)[field]
      if (av === bv) return 0
      if (av === undefined || av === null) return 1
      if (bv === undefined || bv === null) return -1
      return String(av).localeCompare(String(bv)) * dir
    })
  }

  return items
}

export async function getDocument<T>(collectionName: string, id: string): Promise<T | null> {
  const firestore = requireDb()
  const docRef = doc(firestore, collectionName, id)
  const snapshot = await getDoc(docRef)
  if (!snapshot.exists()) return null
  return normalizeDocData<T>(snapshot.id, snapshot.data() as Record<string, unknown>)
}

export async function createDocument(
  collectionName: string,
  data: Record<string, unknown>,
  customId?: string
): Promise<string> {
  const firestore = requireDb()
  const payload = {
    ...data,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  }

  if (customId) {
    await setDoc(doc(firestore, collectionName, customId), payload)
    return customId
  }

  const docRef = await addDoc(collection(firestore, collectionName), payload)
  return docRef.id
}

export async function updateDocument(
  collectionName: string,
  id: string,
  data: Record<string, unknown>
): Promise<void> {
  const firestore = requireDb()
  const docRef = doc(firestore, collectionName, id)
  await updateDoc(docRef, {
    ...data,
    updated_at: serverTimestamp(),
  })
}

export async function deleteDocument(collectionName: string, id: string): Promise<void> {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, collectionName, id))
}

export async function toggleDocumentField(
  collectionName: string,
  id: string,
  field: string,
  value: boolean
): Promise<void> {
  const firestore = requireDb()
  await updateDoc(doc(firestore, collectionName, id), {
    [field]: value,
    updated_at: serverTimestamp(),
  })
}

export async function deleteParentWithChildren(
  parentCollection: string,
  parentId: string,
  childCollection: string,
  foreignKeyField: string
): Promise<void> {
  const firestore = requireDb()
  const childrenSnap = await getDocs(
    query(collection(firestore, childCollection), where(foreignKeyField, "==", parentId))
  )
  const batch = writeBatch(firestore)
  childrenSnap.docs.forEach((childDoc) => batch.delete(childDoc.ref))
  batch.delete(doc(firestore, parentCollection, parentId))
  await batch.commit()
}

export async function countDocuments(collectionName: string): Promise<number> {
  const firestore = requireDb()
  const snapshot = await getCountFromServer(collection(firestore, collectionName))
  return snapshot.data().count
}

/**
 * Compresses an image file in the browser via Canvas to a small Data URL
 * suitable for storing directly in Firestore without needing Firebase Storage (Blaze).
 */
export function compressImageToDataUrl(
  file: File,
  maxDimension = 400,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("تعذر قراءة ملف الصورة"))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error("ملف الصورة غير صالح"))
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          reject(new Error("تعذر معالجة الصورة في المتصفح"))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        const dataUrl = canvas.toDataURL("image/webp", quality)
        if (dataUrl.length > 350_000) {
          resolve(canvas.toDataURL("image/jpeg", 0.65))
        } else {
          resolve(dataUrl)
        }
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}
