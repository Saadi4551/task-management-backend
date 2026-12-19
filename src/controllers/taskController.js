const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// Escape characters like ( ) . * so user search text can't break the regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueSoon: { dueDate: 1 },
  title: { title: 1 },
};

// POST /api/tasks
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, dueDate } = req.body;

  const task = await Task.create({
    title,
    description,
    status,
    dueDate,
    userId: req.user._id, // taken from the token, never from the request body
  });

  res.status(201).json({ success: true, task });
});

// GET /api/tasks?search=&status=&sort=
const getTasks = asyncHandler(async (req, res) => {
  const { search, status, sort } = req.query;

  const filter = { userId: req.user._id }; // only MY tasks

  if (status) filter.status = status;

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i"); // case-insensitive
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const sortBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;
  const tasks = await Task.find(filter).sort(sortBy);

  res.json({ success: true, count: tasks.length, tasks });
});

// GET /api/tasks/:id
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
  if (!task) throw new AppError("Task not found", 404);

  res.json({ success: true, task });
});

// PUT /api/tasks/:id
const updateTask = asyncHandler(async (req, res) => {
  const body = req.body || {};

  // Whitelist: only these fields can change (stops anyone overwriting userId)
  const allowed = ["title", "description", "status", "dueDate"];
  const updates = {};
  allowed.forEach((field) => {
    if (body[field] !== undefined) updates[field] = body[field];
  });

  if (Object.keys(updates).length === 0) {
    throw new AppError("Provide at least one field to update", 400);
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    updates,
    { new: true, runValidators: true } // return updated doc, enforce schema rules
  );
  if (!task) throw new AppError("Task not found", 404);

  res.json({ success: true, task });
});

// PATCH /api/tasks/:id/complete
const markComplete = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { status: "completed" },
    { new: true }
  );
  if (!task) throw new AppError("Task not found", 404);

  res.json({ success: true, task });
});

// DELETE /api/tasks/:id
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!task) throw new AppError("Task not found", 404);

  res.json({ success: true, message: "Task deleted" });
});

module.exports = { createTask, getTasks, getTaskById, updateTask, markComplete, deleteTask };