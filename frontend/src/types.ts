export type ChecklistItem = {
  id: number
  year: number
  title: string
  description: string | null
  completed: boolean
  activityDate: string | null
  photos: Photo[]
}

export type Photo = {
  id: number
  itemId: number
  cloudinaryUrl: string
}
