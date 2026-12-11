import { Router } from "express";
import Task from "../models/Task.js";
import parseTaskAttachments from "../middlewares/taskAttachments.js";
import {
    deleteCloudinaryAttachment,
    uploadTaskAttachments
} from "../lib/cloudinary.js";

const router = Router();

const removeUploadedAttachments = async (attachments) => {
    const results = await Promise.allSettled(
        attachments.map(deleteCloudinaryAttachment)
    );
    return results
        .filter((result) => result.status === "rejected")
        .map((result) => result.reason.message);
};

const uploadErrorStatus = (error) =>
    error.code === "CLOUDINARY_NOT_CONFIGURED" ? 503 : 502;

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
router.post("/", parseTaskAttachments, async (req, res) => {
    let attachments = [];
    const hasFiles = (req.files?.length ?? 0) > 0;
    try {
        const { title, description = "", status = "todo", owner } = req.body;
        attachments = await uploadTaskAttachments(req.files ?? []);

        const task = await Task.create({
            title,
            description,
            status,
            owner,
            userId: req.user.userId,
            attachments
        });

        res.status(201).json(task);
    } catch (err) {
        const cleanupErrors = await removeUploadedAttachments(attachments);
        const message = cleanupErrors.length
            ? `${err.message}; failed to clean up uploaded files: ${cleanupErrors.join(", ")}`
            : err.message;
        res.status(hasFiles ? uploadErrorStatus(err) : 400).json({ message });
    }
});
router.put("/:id", parseTaskAttachments, async (req, res) => {
    let attachments = [];
    const hasFiles = (req.files?.length ?? 0) > 0;
    try {
        const { title, description, status, owner } = req.body;
        attachments = await uploadTaskAttachments(req.files ?? []);

        const update = {
            $set: { title, description, status, owner }
        };
        if (attachments.length) {
            update.$push = { attachments: { $each: attachments } };
        }

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            update,
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedTask) {
            const cleanupErrors = await removeUploadedAttachments(attachments);
            if (cleanupErrors.length) {
                return res.status(502).json({
                    message: `Task not found; failed to clean up uploaded files: ${cleanupErrors.join(", ")}`
                });
            }
            return res.status(404).json({ message: "Task not found" });
        }

        res.json(updatedTask);
    } catch (err) {
        const cleanupErrors = await removeUploadedAttachments(attachments);
        const message = cleanupErrors.length
            ? `${err.message}; failed to clean up uploaded files: ${cleanupErrors.join(", ")}`
            : err.message;
        res.status(hasFiles ? uploadErrorStatus(err) : 400).json({ message });
    }
});
router.delete("/:id", async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        for (const attachment of task.attachments) {
            await deleteCloudinaryAttachment(attachment);
        }

        await task.deleteOne();

        res.json({
            message: "Deleted successfully",
            task
        });
    } catch (err) {
        res.status(uploadErrorStatus(err)).json({ message: err.message });
    }
});

export default router;
