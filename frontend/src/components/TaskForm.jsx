import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const taskSchema = z.object({
  title: z.string().trim().min(1, "Enter a task title."),
  description: z.string(),
  status: z.enum(["todo", "in-progress", "done"]),
  owner: z.string(),
  attachments: z.any().optional(),
});

const TaskForm = ({ task, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? "todo",
      owner: task?.owner ?? "",
    },
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mb-6 rounded-lg border border-slate-300 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="mb-5 text-lg font-semibold text-[#203f68]">
        {task ? "Edit task" : "New Task"}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-medium text-slate-600 sm:col-span-2">
          Title
          <input
            {...register("title")}
            aria-invalid={Boolean(errors.title)}
            className="mt-1.5 w-full rounded border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315b8e] focus:ring-2 focus:ring-blue-100"
          />
          {errors.title && (
            <span role="alert" className="mt-1 block text-xs text-red-700">
              {errors.title.message}
            </span>
          )}
        </label>

        <label className="block text-xs font-medium text-slate-600">
          Owner
          <input
            {...register("owner")}
            className="mt-1.5 w-full rounded border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315b8e] focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="block text-xs font-medium text-slate-600">
          Status
          <select
            {...register("status")}
            className="mt-1.5 w-full rounded border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315b8e] focus:ring-2 focus:ring-blue-100"
          >
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </label>

        <label className="block text-xs font-medium text-slate-600 sm:col-span-2">
          Description
          <textarea
            {...register("description")}
            rows={4}
            className="mt-1.5 w-full rounded border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315b8e] focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="block text-xs font-medium text-slate-600 sm:col-span-2">
          Attachments (up to 5 files, 10 MB each)
          <input
            {...register("attachments")}
            type="file"
            multiple
            className="mt-1.5 block w-full text-sm text-slate-600 file:mr-3 file:rounded file:border-0 file:bg-[#e6edf6] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#203f68]"
          />
          {task?.attachments?.length > 0 && (
            <span className="mt-1 block text-xs text-slate-500">
              New files will be added to the existing attachments.
            </span>
          )}
        </label>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-[#203f68] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#173252] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : task ? "Save changes" : "Save task"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default TaskForm