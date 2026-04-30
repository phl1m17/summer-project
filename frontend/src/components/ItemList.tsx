import type { ChecklistItem } from "../types"
import { ItemDetail } from "./ItemDetail"
import "./ItemList.css"

type ItemListProps = {
  items: ChecklistItem[]
  isAdmin: boolean
  expandedItems: Set<number>
  onToggle: (id: number) => void
  onUpdate: (id: number, updates: any) => Promise<void>
  onDelete: (id: number) => Promise<void>
  onAddPhoto: (itemId: number, cloudinaryUrl: string) => Promise<void>
  onDeletePhoto: (itemId: number, photoId: number) => Promise<void>
  adminKey: string
}

export function ItemList({
  items,
  isAdmin,
  expandedItems,
  onToggle,
  onUpdate,
  onDelete,
  onAddPhoto,
  onDeletePhoto,
  adminKey,
}: ItemListProps) {
  return (
    <div className="item-list">
      {items.map((item) => (
        <ItemDetail
          key={item.id}
          item={item}
          isExpanded={expandedItems.has(item.id)}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onAddPhoto={onAddPhoto}
          onDeletePhoto={onDeletePhoto}
          isAdmin={isAdmin}
          adminKey={adminKey}
        />
      ))}
    </div>
  )
}
