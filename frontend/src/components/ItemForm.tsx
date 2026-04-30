import { useState } from "react"
import "./ItemForm.css"

type ItemFormProps = {
  onSubmit: (title: string, description: string) => Promise<void>
  className?: string
}

export function ItemForm({ onSubmit, className }: ItemFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")

  const handleSubmit = async () => {
    if (!title) return
    await onSubmit(title, description)
    setTitle("")
    setDescription("")
  }

  return (
    <div className={`item-form ${className || ""}`}>
      <input
        type="text"
        placeholder="Activity title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <button onClick={handleSubmit}>Add Activity</button>
    </div>
  )
}
