import { useState } from "react";
import type { ChecklistItem } from "../types";

type ItemDetailProps = {
  item: ChecklistItem;
  isExpanded: boolean;
  onToggle: (id: number) => void;
  onUpdate: (id: number, updates: any) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onAddPhoto: (itemId: number, cloudinaryUrl: string) => Promise<void>;
  onDeletePhoto: (itemId: number, photoId: number) => Promise<void>;
  isAdmin: boolean;
  adminKey: string;
};

export function ItemDetail({
  item,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
  onAddPhoto,
  onDeletePhoto,
  isAdmin,
}: ItemDetailProps) {
  const [editingDate, setEditingDate] = useState(
    item.activityDate?.slice(0, 10) || "",
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Inline editing
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDescription, setEditDescription] = useState(
    item.description || "",
  );

  const handleSave = async () => {
    await onUpdate(item.id, { activityDate: editingDate || null });
    setHasChanges(false);
  };

  const handleSaveEdit = async () => {
    await onUpdate(item.id, {
      title: editTitle,
      description: editDescription || null,
    });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditTitle(item.title);
    setEditDescription(item.description || "");
    setIsEditing(false);
  };

  const handleMarkComplete = async () => {
    await onUpdate(item.id, { completed: !item.completed });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    const total = files.length;
    let done = 0;

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append(
        "upload_preset",
        import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
      );

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/upload`,
        { method: "POST", body: formData },
      );

      const data = await res.json();
      await onAddPhoto(item.id, data.secure_url);
      done++;
      setUploadProgress(Math.round((done / total) * 100));
    }

    setIsUploading(false);
    setUploadProgress(0);
  };

  const [currentPhoto, setCurrentPhoto] = useState(0);

  const handleDeletePhoto = async (photoId: number) => {
    await onDeletePhoto(item.id, photoId);
    setCurrentPhoto((prev) => Math.max(0, prev - 1));
  };

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.slice(0, 10).split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="item-detail">
      <div className="item-header" onClick={() => onToggle(item.id)}>
        <div className="checkbox-detail">
          <input
            type="checkbox"
            id={`checkbox-${item.id}`}
            checked={item.completed}
            onChange={handleMarkComplete}
            disabled={!isAdmin}
            onClick={(e) => e.stopPropagation()}
          />
          <label
            htmlFor={`checkbox-${item.id}`}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        <div className="title-detail">
          <p>{item.title}</p>
          <div className="header-right">
            {item.completed && item.activityDate && (
              <span className="activity-date">
                {formatDate(item.activityDate)}
              </span>
            )}
            <span className={`chevron ${isExpanded ? "open" : ""}`}>▼</span>
          </div>
        </div>
      </div>

      <div className={`item-content ${isExpanded ? "open" : ""}`}>
        <div className="item-content-inner">
          {/* Title and description editing */}
          {isAdmin && isEditing ? (
            <div className="edit-fields">
              <input
                className="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Title"
                onClick={(e) => e.stopPropagation()}
              />
              <textarea
                className="edit-description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Description"
                rows={3}
                onClick={(e) => e.stopPropagation()}
              />
              <div className="edit-buttons">
                <button className="save-edit" onClick={handleSaveEdit}>
                  Save
                </button>
                <button className="cancel-edit" onClick={handleCancelEdit}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p>{item.description}</p>
          )}

          {item.photos.length > 0 && (
            <>
              {/* Mobile carousel */}
              <div className="mobile-only">
                {item.photos.length > 1 && (
                  <div className="carousel-controls">
                    <button
                      onClick={() =>
                        setCurrentPhoto(
                          (prev) =>
                            (prev - 1 + item.photos.length) %
                            item.photos.length,
                        )
                      }
                    >
                      ‹
                    </button>
                    <span>
                      {currentPhoto + 1} / {item.photos.length}
                    </span>
                    <button
                      onClick={() =>
                        setCurrentPhoto(
                          (prev) => (prev + 1) % item.photos.length,
                        )
                      }
                    >
                      ›
                    </button>
                  </div>
                )}
                <div className="carousel-image">
                  <img
                    src={item.photos[currentPhoto]?.cloudinaryUrl}
                    alt="Activity"
                  />
                  {isAdmin && (
                    <button
                      className="delete-photo"
                      onClick={() =>
                        handleDeletePhoto(item.photos[currentPhoto]!.id)
                      }
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Tablet/Desktop grid */}
              <div className="tablet-only">
                {item.photos.map((photo) => (
                  <div key={photo.id} className="photo-grid-item">
                    <img src={photo.cloudinaryUrl} alt="Activity" />
                    {isAdmin && (
                      <button
                        className="delete-photo"
                        onClick={() => handleDeletePhoto(photo.id)}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {isAdmin && (
            <div className="item-actions">
              <div className="item-actions-top">
                <label
                  className={`upload-btn ${isUploading ? "uploading" : ""}`}
                >
                  {isUploading
                    ? `Uploading ${uploadProgress}%`
                    : "Upload files"}
                  <input
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handlePhotoUpload}
                    disabled={isUploading}
                  />
                </label>

                <div className="item-date">
                  <label>Date:</label>
                  <input
                    type="date"
                    value={editingDate}
                    onChange={(e) => {
                      setEditingDate(e.target.value);
                      setHasChanges(true);
                    }}
                  />
                </div>
              </div>

              {isUploading && (
                <div className="upload-progress-bar">
                  <div
                    className="upload-progress-fill"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              <div className="item-actions-bottom">
                {hasChanges && <button onClick={handleSave}>Save date</button>}
                <button className="edit-btn" onClick={() => setIsEditing(true)}>
                  Edit
                </button>
                <button onClick={() => onDelete(item.id)} className="delete">
                  Delete Activity
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
