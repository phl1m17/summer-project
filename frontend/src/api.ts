import type { ChecklistItem, Photo } from "./types"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api"

// Helper: add admin key to headers
const getHeaders = (adminKey: string) => ({
  "Content-Type": "application/json",
  "x-admin-key": adminKey,
})

// Verify the admin key is correct
export const verifyAdminKey = async (adminKey: string): Promise<boolean> => {
  try {
    const res = await fetch(`${API_URL}/verify-key`, {
      headers: { "x-admin-key": adminKey },
    })
    return res.ok
  } catch {
    return false
  }
}

// Fetch all items for a year
export const getItemsByYear = async (
  year: number,
): Promise<ChecklistItem[]> => {
  const res = await fetch(`${API_URL}/items?year=${year}`)
  return res.json()
}

// Create a new item
export const createItem = async (
  adminKey: string,
  title: string,
  description: string,
  year: number,
): Promise<ChecklistItem> => {
  const res = await fetch(`${API_URL}/items`, {
    method: "POST",
    headers: getHeaders(adminKey),
    body: JSON.stringify({ title, description, year }),
  })
  return res.json()
}

// Update an item
export const updateItem = async (
  adminKey: string,
  id: number,
  updates: {
    title?: string
    description?: string
    completed?: boolean
    activityDate?: string | null
  },
): Promise<ChecklistItem> => {
  const res = await fetch(`${API_URL}/items/${id}`, {
    method: "PUT",
    headers: getHeaders(adminKey),
    body: JSON.stringify(updates),
  })
  return res.json()
}

// Delete an item
export const deleteItem = async (
  adminKey: string,
  id: number,
): Promise<void> => {
  await fetch(`${API_URL}/items/${id}`, {
    method: "DELETE",
    headers: getHeaders(adminKey),
  })
}

// Add photo to item
export const addPhoto = async (
  adminKey: string,
  itemId: number,
  cloudinaryUrl: string,
): Promise<Photo> => {
  const res = await fetch(`${API_URL}/items/${itemId}/photos`, {
    method: "POST",
    headers: getHeaders(adminKey),
    body: JSON.stringify({ cloudinaryUrl }),
  })
  return res.json()
}

// Delete photo from item
export const deletePhoto = async (
  adminKey: string,
  photoId: number,
): Promise<void> => {
  await fetch(`${API_URL}/photos/${photoId}`, {
    method: "DELETE",
    headers: { "x-admin-key": adminKey },
  })
}
