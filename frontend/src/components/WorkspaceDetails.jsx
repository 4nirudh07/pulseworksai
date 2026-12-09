import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "../api";

const memberSchema = z.object({
  email: z.string().trim().email("Enter a valid member email address."),
});

/**
 * Workspace details and member management view.
 */
const WorkspaceDetails = () => {
  const { workspaceId } = useParams();
  const navigate = useNavigate();

  const [prevWorkspaceId, setPrevWorkspaceId] = useState(workspaceId);
  const [workspace, setWorkspace] = useState(null);
  const [members, setMembers] = useState([]);
  const [canManageMembers, setCanManageMembers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [memberMessage, setMemberMessage] = useState("");
  const [memberError, setMemberError] = useState("");

  if (prevWorkspaceId !== workspaceId) {
    setPrevWorkspaceId(workspaceId);
    setWorkspace(null);
    setMembers([]);
    setCanManageMembers(false);
    setLoading(true);
    setError("");
    setMemberMessage("");
    setMemberError("");
  }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(memberSchema),
    defaultValues: { email: "" },
  });

  const loadWorkspace = useCallback(async () => {
    const { data } = await api.get(`/api/workspaces/${workspaceId}`);
    setWorkspace(data.workspace ?? null);
    setMembers(data.members ?? []);
    setCanManageMembers(Boolean(data.canManageMembers));
  }, [workspaceId]);

  useEffect(() => {
    let ignore = false;

    api
      .get(`/api/workspaces/${workspaceId}`)
      .then(({ data }) => {
        if (!ignore) {
          setWorkspace(data.workspace ?? null);
          setMembers(data.members ?? []);
          setCanManageMembers(Boolean(data.canManageMembers));
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setError(
            requestError.response?.data?.message ??
              "Unable to load workspace details."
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
  }, [workspaceId]);

  const handleAddMember = async (formData) => {
    setMemberError("");
    setMemberMessage("");
    try {
      const { data } = await api.post(`/api/workspaces/addUser/${workspaceId}`, {
        email: formData.email,
      });
      setMemberMessage(data.message || "User added to workspace.");
      reset({ email: "" });
      await loadWorkspace();
    } catch (requestError) {
      setMemberError(
        requestError.response?.data?.message ?? "Unable to add member."
      );
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading workspace...</p>;
  }

  if (!workspace) {
    return (
      <section className="rounded-lg border border-slate-300 bg-white p-6 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-[#203f68]">
          Workspace Not Found
        </h1>
        {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
        <button
          type="button"
          onClick={() => navigate("/workspaces")}
          className="mt-4 rounded-md bg-[#203f68] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173252]"
        >
          Back to Workspaces
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl min-w-0">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
            Workspace
          </p>
          <h1 className="text-2xl font-semibold text-[#203f68]">
            {workspace.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate("/workspaces")}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back to Workspaces
        </button>
      </div>

      {canManageMembers && (
        <form
          onSubmit={handleSubmit(handleAddMember)}
          className="mb-6 rounded-lg border border-slate-300 bg-white p-5 shadow-sm"
        >
          <h2 className="mb-3 text-base font-semibold text-[#203f68]">
            Add Member
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex-1">
              <input
                type="email"
                placeholder="member@example.com"
                {...register("email")}
                aria-invalid={Boolean(errors.email)}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#315b8e] focus:ring-2 focus:ring-blue-100"
              />
              {errors.email && (
                <span role="alert" className="mt-1 block text-xs text-red-700">
                  {errors.email.message}
                </span>
              )}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-[#203f68] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173252] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Adding..." : "Add Member"}
            </button>
          </div>

          {memberMessage && (
            <p
              role="status"
              className="mt-3 rounded-md bg-emerald-50 p-2.5 text-xs font-medium text-emerald-800"
            >
              {memberMessage}
            </p>
          )}
          {memberError && (
            <p
              role="alert"
              className="mt-3 rounded-md bg-red-50 p-2.5 text-xs font-medium text-red-700"
            >
              {memberError}
            </p>
          )}
        </form>
      )}

      <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#203f68]">
            Members ({members.length})
          </h2>
          <span className="rounded-full bg-[#e6edf6] px-2.5 py-1 text-xs font-medium text-[#203f68]">
            {canManageMembers ? "Owner" : "Member"}
          </span>
        </div>

        {members.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {members.map((member) => (
              <li
                key={member._id ?? member.id ?? member.email}
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
              >
                <span className="text-sm font-medium text-slate-800">
                  {member.name}
                </span>
                <span className="text-xs text-slate-500">{member.email}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">No members in this workspace.</p>
        )}
      </div>
    </section>
  );
};

export default WorkspaceDetails;
