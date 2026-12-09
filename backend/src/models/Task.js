import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    resourceType: { type: String, default: "image" },
    format: { type: String },
    originalName: { type: String, required: true },
    bytes: { type: Number },
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  owner: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ["todo", "in-progress", "done"],
    default: "todo",
  },
  description: {
    type: String,
    required: false,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workspace",
    required: false,
    default: null,
  },
  taskVisibility: {
    type: String,
    enum: ["private", "public"],
    default: "private",
  },
  attachments: {
    type: [attachmentSchema],
    default: [],
  },
});

const Task = mongoose.model("Task", taskSchema, "Tasks");
export default Task;
