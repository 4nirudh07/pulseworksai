import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "../api";

const workspaceSchema = z.object({
  name: z.string().trim().min(1, "Enter a workspace name."),
});

const getWorkspaceId = (workspace) => workspace?._id ?? workspace?.id;

/**
 * Workspace directory and creation view rendered inside AppLayout.
 */
const Workspaces = () => {
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(workspaceSchema),
    defaultValues: { name: "" },
  });

  useEffect(() => {
    let ignore = false;

    api
      .get("/api/workspaces")
      .then(({ data }) => {
        if (!ignore) {
          setWorkspaces(data.workspaces ?? []);
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setError(
            requestError.response?.data?.message ??
              "Unable to load workspaces. Check that the API server is running."
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const closeForm = () => {
    reset({ name: "" });
    setIsFormOpen(false);
  };

  const handleCreate = async (formData) => {
    setError("");
    try {
      const { data } = await api.post("/api/workspaces/add", {
        name: formData.name,
      });
      if (data.workspace) {
        setWorkspaces((current) => [...current, data.workspace]);
      }
      closeForm();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? "Unable to create workspace."
      );
    }
  };

  return (
    <section className="min-w-0">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
            Collaboration
          </p>
          <h1 className="text-2xl font-semibold text-[#203f68]">Workspaces</h1>
        </div>
        {!isFormOpen && (
          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="rounded-md bg-[#203f68] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173252]"
          >
            + New Workspace
          </button>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {isFormOpen && (
        <form
          onSubmit={handleSubmit(handleCreate)}
          className="mb-6 rounded-lg border border-slate-300 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2 className="mb-4 text-lg font-semibold text-[#203f68]">
            New Workspace
          </h2>

          <label className="block text-xs font-medium text-slate-600">
            Workspace Name
            <input
              {...register("name")}
              placeholder="e.g. Engineering Team"
              aria-invalid={Boolean(errors.name)}
              className="mt-1.5 w-full rounded border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315b8e] focus:ring-2 focus:ring-blue-100"
            />
            {errors.name && (
              <span role="alert" className="mt-1 block text-xs text-red-700">
                {errors.name.message}
              </span>
            )}
          </label>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-[#203f68] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#173252] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Creating..." : "Create workspace"}
            </button>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading workspaces...</p>
      ) : workspaces.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {workspaces.map((workspace) => {
            const workspaceId = getWorkspaceId(workspace);
            return (
              <article
                key={workspaceId}
                className="flex flex-col justify-between rounded-lg border border-slate-300 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <h2 className="mb-2 text-base font-semibold text-slate-800">
                    {workspace.name}
                  </h2>
                  <span className="inline-block rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    {workspace.role || "member"}
                  </span>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/workspaces/${workspaceId}`)}
                    className="rounded border border-[#b8c8dc] px-3 py-1.5 text-xs font-medium text-[#203f68] hover:bg-[#edf3fa]"
                  >
                    Open workspace
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        !error && (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No workspaces yet. Create one to start collaborating.
          </div>
        )
      )}
    </section>
  );
};

export default Workspaces;
