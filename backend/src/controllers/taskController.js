import mongoose from "mongoose";
import Task from "../models/Task.js";

function validId(id) {
  return mongoose.isValidObjectId(id);
}

export async function getTasks(req, res, next) {
  try {
    const filter = { owner: req.user._id };
    if (req.query.completed === "true") filter.completed = true;
    if (req.query.completed === "false") filter.completed = false;

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const title = String(req.body.title || "").trim();
    const description = String(req.body.description || "").trim();
    const dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;

    if (!title) return res.status(400).json({ message: "Task title is required." });
    if (title.length > 120) return res.status(400).json({ message: "Title must be 120 characters or fewer." });
    if (description.length > 1000) return res.status(400).json({ message: "Description must be 1000 characters or fewer." });
    if (dueDate && Number.isNaN(dueDate.getTime())) return res.status(400).json({ message: "Enter a valid due date." });

    const task = await Task.create({
      title,
      description,
      dueDate,
      owner: req.user._id
    });
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });

    const updates = {};
    if (req.body.title !== undefined) {
      const title = String(req.body.title).trim();
      if (!title) return res.status(400).json({ message: "Task title cannot be empty." });
      if (title.length > 120) return res.status(400).json({ message: "Title must be 120 characters or fewer." });
      updates.title = title;
    }
    if (req.body.description !== undefined) {
      const description = String(req.body.description).trim();
      if (description.length > 1000) return res.status(400).json({ message: "Description must be 1000 characters or fewer." });
      updates.description = description;
    }
    if (req.body.completed !== undefined) {
      if (typeof req.body.completed !== "boolean") return res.status(400).json({ message: "Completed must be true or false." });
      updates.completed = req.body.completed;
    }
    if (req.body.dueDate !== undefined) {
      if (req.body.dueDate === "" || req.body.dueDate === null) {
        updates.dueDate = null;
      } else {
        const dueDate = new Date(req.body.dueDate);
        if (Number.isNaN(dueDate.getTime())) return res.status(400).json({ message: "Enter a valid due date." });
        updates.dueDate = dueDate;
      }
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ task });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ message: "Task deleted successfully." });
  } catch (error) {
    next(error);
  }
}
