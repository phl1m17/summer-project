import { useState, useEffect, useRef } from "react";
import type { ChecklistItem } from "./types";
import { ItemForm } from "./components/ItemForm";
import { ItemList } from "./components/ItemList";
import * as api from "./api";
import "./App.css";

function App() {
  // Admin
  const [adminKey, setAdminKey] = useState(
    () => localStorage.getItem("adminKey") || "",
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminInput, setShowAdminInput] = useState(false);
  const [buttonKey, setButtonKey] = useState(0);
  const [isAdminTransitioning, setIsAdminTransitioning] = useState(false);

  // Years
  const [selectedYear, setSelectedYear] = useState<number | null>(
    new Date().getFullYear(),
  );
  const [years, setYears] = useState<number[]>([]);
  const [isYearOpen, setIsYearOpen] = useState(false);

  // Items
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  // Tabs
  const [activeTab, setActiveTab] = useState<"list" | "memories">("list");

  // Loading
  const [isLoading, setIsLoading] = useState(true);
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTime = useRef(Date.now());

  // Progress
  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;

  // Initial load — retry until backend is up
  useEffect(() => {
    const fetchAll = () => {
      fetch(`${import.meta.env.VITE_API_URL}/years`)
        .then((res) => res.json())
        .then((data) => {
          const yearValues = data.map((y: any) => y.value);
          setYears(yearValues);
          const year = yearValues.includes(selectedYear!)
            ? selectedYear!
            : yearValues[0];
          setSelectedYear(year);
          return api.getItemsByYear(year);
        })
        .then((data) => {
          setItems(data);
          const elapsed = Date.now() - startTime.current;
          const remaining = Math.max(0, 1000 - elapsed);
          setTimeout(() => setIsLoading(false), remaining);
        })
        .catch(() => {
          retryRef.current = setTimeout(fetchAll, 3000);
        });
    };

    fetchAll();

    return () => {
      if (retryRef.current) clearTimeout(retryRef.current);
    };
  }, []);

  // Reload items when year changes (after initial load)
  useEffect(() => {
    if (selectedYear === null || isLoading) return;
    api.getItemsByYear(selectedYear).then(setItems);
  }, [selectedYear]);

  // Persist admin key
  useEffect(() => {
    localStorage.setItem("adminKey", adminKey);
  }, [adminKey]);

  const handleSaveKey = async () => {
    if (!adminKey) {
      setIsAdmin(false);
      return;
    }

    const valid = await api.verifyAdminKey(adminKey);

    if (!valid) {
      alert("Incorrect Key");
      setIsAdmin(false);
    } else {
      setIsAdminTransitioning(true);
      setShowAdminInput(false);
      setTimeout(() => {
        setIsAdmin(true);
        setIsAdminTransitioning(false);
      }, 200);
    }
  };

  const addYear = async (year: number) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/years`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": adminKey,
      },
      body: JSON.stringify({ value: year }),
    });

    if (!res.ok) return;

    const newYear = await res.json();

    setYears((prev) =>
      prev.includes(newYear.value) ? prev : [...prev, newYear.value].sort(),
    );
  };

  const deleteYear = async (year: number) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/years/${year}`, {
      method: "DELETE",
      headers: { "x-admin-key": adminKey },
    });
    if (!res.ok) return;
    setYears((prev) => prev.filter((y) => y !== year));
    if (selectedYear === year) {
      setSelectedYear(years[0] ?? null);
    }
  };

  const handleCreateItem = async (title: string, description: string) => {
    if (selectedYear === null) return;
    const newItem = await api.createItem(
      adminKey,
      title,
      description,
      selectedYear,
    );
    setItems((prev) => [...prev, newItem]);
  };

  const handleUpdateItem = async (
    id: number,
    updates: Partial<ChecklistItem>,
  ) => {
    const cleanedUpdates = {
      ...updates,
      description:
        updates.description === null ? undefined : updates.description,
    };

    const updated = await api.updateItem(adminKey, id, cleanedUpdates);
    setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
  };

  const handleDeleteItem = async (id: number) => {
    await api.deleteItem(adminKey, id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddPhoto = async (itemId: number, cloudinaryUrl: string) => {
    await api.addPhoto(adminKey, itemId, cloudinaryUrl);
    if (selectedYear !== null) {
      const updated = await api.getItemsByYear(selectedYear);
      setItems(updated);
    }
  };

  const handleDeletePhoto = async (_itemId: number, photoId: number) => {
    await api.deletePhoto(adminKey, photoId);
    const updated = await api.getItemsByYear(selectedYear!);
    setItems(updated);
  };

  const toggleItem = (id: number) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  };

  return (
    <div className="app">
      <header>
        <div className="header-top">
          <div className="header-title">
            <h1>Summer</h1>
            <div className="custom-dropdown">
              <button
                onClick={() => setIsYearOpen(!isYearOpen)}
                className="year-button"
              >
                {selectedYear ?? "No year"}
              </button>

              {isYearOpen && (
                <div className="dropdown-options">
                  {years.map((year) => (
                    <div
                      key={year}
                      onClick={() => {
                        setSelectedYear(year);
                        setIsYearOpen(false);
                      }}
                    >
                      {year}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="header-admin">
            <button
              key={buttonKey}
              onClick={() => {
                setShowAdminInput(!showAdminInput);
                setButtonKey((prev) => prev + 1);
              }}
            >
              <span className="material-icons">
                {isAdmin ? "lock_open" : "lock"}
              </span>
            </button>
            {showAdminInput && (
              <input
                type="password"
                placeholder="Admin Key"
                value={adminKey}
                onChange={(e) => {
                  setAdminKey(e.target.value);
                  setIsAdmin(false);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSaveKey()}
                autoFocus
              />
            )}
          </div>
        </div>

        <div className={`header-bottom ${isAdmin ? "admin" : ""}`}>
          {isAdmin && (
            <div
              className={`header-bottom ${isAdminTransitioning ? "fade-in" : ""}`}
            >
              <button onClick={() => addYear(Math.max(...years) + 1)}>
                + Add
              </button>
              <button
                onClick={() => deleteYear(Math.max(...years))}
                disabled={years.length <= 1}
              >
                - Remove
              </button>
            </div>
          )}
        </div>
      </header>

      {isLoading ? (
        <div className="loading">
          <div className="loading-wheel" />
        </div>
      ) : (
        <>
          <div className="progress-tabs">
            {totalCount > 0 && (
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${(completedCount / totalCount) * 100}%` }}
                />
                <span className="progress-label">
                  {completedCount}/{totalCount}
                </span>
              </div>
            )}

            <div className="tabs">
              <button
                className={`tab ${activeTab === "list" ? "active" : ""}`}
                onClick={() => setActiveTab("list")}
              >
                List
              </button>
              <button
                className={`tab ${activeTab === "memories" ? "active" : ""}`}
                onClick={() => setActiveTab("memories")}
              >
                Memories
              </button>
            </div>
          </div>

          {activeTab === "list" ? (
            <>
              {items.length === 0 && (
                <p className="no-memories">No plans yet this year</p>
              )}
              {isAdmin && (
                <ItemForm className="fade-in" onSubmit={handleCreateItem} />
              )}
              <ItemList
                items={items}
                isAdmin={isAdmin}
                expandedItems={expandedItems}
                onToggle={toggleItem}
                onUpdate={handleUpdateItem}
                onDelete={handleDeleteItem}
                onAddPhoto={handleAddPhoto}
                onDeletePhoto={handleDeletePhoto}
                adminKey={adminKey}
              />
            </>
          ) : (
            <>
              {items.every((item) => item.photos.length === 0) && (
                <p className="no-memories">No photos yet this year</p>
              )}
              <div className="memories-grid">
                {items.flatMap((item) =>
                  item.photos.map((photo) => (
                    <div key={photo.id} className="memory-item">
                      <img src={photo.cloudinaryUrl} alt={item.title} />
                      <p>{item.title}</p>
                    </div>
                  )),
                )}
              </div>
            </>
          )}
        </>
      )}

      <footer>
        <p>
          Made by{" "}
          <a href="https://github.com/phl1m17" target="_blank" rel="noreferrer">
            Phil M
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
