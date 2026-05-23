import { PrismaClient } from "@prisma/client";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Request, Response, NextFunction } from "express";

dotenv.config();
const app = express();
const prisma = new PrismaClient();

const seedCurrentYear = async () => {
  const currentYear = new Date().getFullYear();
  await prisma.year.upsert({
    where: { value: currentYear },
    update: {},
    create: { value: currentYear },
  });
};

seedCurrentYear();

app.use(
  cors({
    origin: [
      "https://summer-project-3afss3ic3-phl1m17s-projects.vercel.app",
      "https://summer-project-git-main-phl1m17s-projects.vercel.app",
      "https://summer.philm.dev",
      "https://summer-project-sable.vercel.app",
      "https://summer-project-phl1m17s-projects.vercel.app",
      "http://localhost:5173",
    ],
  }),
);
app.use(express.json());

// Middleware to check admin key
const checkAdminKey = (req: Request, res: Response, next: NextFunction) => {
  if (req.headers["x-admin-key"] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

// Verify the admin key is correct
app.get("/api/verify-key", checkAdminKey, (req, res) => {
  res.json({ success: true });
});

// GET all items for a specific year
// Query param: ?year=2025
// Returns all items and their photos for that year
app.get("/api/items", async (req, res) => {
  try {
    const year = parseInt(req.query.year as string) || new Date().getFullYear();

    const items = await prisma.checklistItem.findMany({
      where: { year },
      include: { photos: true },
      orderBy: { id: "asc" },
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch items" });
  }
});

// POST new item (requires admin key)
// Body: { title, description, year }
// Creates a new checklist item for the given year
app.post("/api/items", checkAdminKey, async (req, res) => {
  try {
    const { title, description, year } = req.body;

    const item = await prisma.checklistItem.create({
      data: {
        title,
        description: description || null,
        year: year || new Date().getFullYear(),
      },
      include: { photos: true },
    });
    res.json(item);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create item" });
  }
});

// PUT update item (requires admin key)
// Body: { title, description, completed, completedDate }
// Updates item fields. Only updates fields that are provided
app.put("/api/items/:id", checkAdminKey, async (req, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const { title, description, completed, activityDate } = req.body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (completed !== undefined) data.completed = completed;
    if (activityDate !== undefined)
      data.activityDate = activityDate ? new Date(activityDate) : null;

    const updatedItem = await prisma.checklistItem.update({
      where: { id },
      data,
      include: { photos: true },
    });
    res.json(updatedItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update item" });
  }
});

// DELETE item (requires admin key)
// Deletes the item and all associated photos (cascade)
app.delete("/api/items/:id", checkAdminKey, async (req, res) => {
  try {
    const id = parseInt(req.params.id as string);
    await prisma.checklistItem.delete({
      where: { id },
    });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete item" });
  }
});

// POST photo (requires admin key)
// Body: { cloudinaryUrl }
// Saves a photo URL to an item
app.post("/api/items/:id/photos", checkAdminKey, async (req, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const { cloudinaryUrl } = req.body;

    const photo = await prisma.photo.create({
      data: {
        itemId: id,
        cloudinaryUrl,
      },
    });
    res.json(photo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to save photo" });
  }
});

app.delete("/api/photos/:id", checkAdminKey, async (req, res) => {
  try {
    const id = parseInt(req.params.id as string);
    await prisma.photo.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete photo" });
  }
});

app.get("/api/years", async (req, res) => {
  try {
    const years = await prisma.year.findMany({
      orderBy: { value: "asc" },
    });
    res.json(years);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch years" });
  }
});

app.post("/api/years", checkAdminKey, async (req, res) => {
  try {
    const { value } = req.body;
    const year = await prisma.year.create({
      data: { value },
    });
    res.json(year);
  } catch (err) {
    res.status(500).json({ error: "Failed to create year" });
  }
});

app.delete("/api/years/:value", checkAdminKey, async (req, res) => {
  try {
    const value = parseInt(req.params.value as string);
    await prisma.year.delete({ where: { value } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete year" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
