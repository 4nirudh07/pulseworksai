import { Router } from "express";
import Task from "../models/Task.js";
const router = Router();
router.get("/", async (req, res) => {
    try {
        const tasks = await Task.find({ userId: req.user.userId });
        res.json(tasks);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});
router.get("/:id", async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json(task);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});
router.post("/", async (req, res) => {
    console.log("POST TASK ROUTE HIT");
    console.log("Logged-in user:", req.user);
    console.log("User ID:", req.user?.id);

    try {
        const { title, description = "", status = "todo", owner } = req.body;

        const task = await Task.create({
            title,
            description,
            status,
            owner,
            userId: req.user.userId
        });

        console.log("Created task:", task);

        res.status(201).json(task);

    } catch (err) {
        console.log("Task creation error:", err.message);
        res.status(400).json({ message: err.message });
    }
});
router.put("/:id", async (req, res) => {
    try {
        const { title, description, status, owner } = req.body;

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            {
                $set: { title, description, status, owner }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json(updatedTask);

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});
router.delete("/:id", async (req, res) => {
    try {
        console.log("Deleting ID:", req.params.id);

        const deletedTask = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!deletedTask) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json({
            message: "Deleted successfully",
            task: deletedTask
        });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

export default router;
