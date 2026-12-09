
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import api from "../api";

const TaskDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [prevId, setPrevId] = useState(id);
    const [task, setTask] = useState(null);
    const [loadingTask, setLoadingTask] = useState(true);
    const [showAI, setShowAI] = useState(false);
    const [prompt, setPrompt] = useState("");
    const [analysis, setAnalysis] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (prevId !== id) {
        setPrevId(id);
        setTask(null);
        setLoadingTask(true);
        setError("");
        setAnalysis("");
    }

    useEffect(() => {
        let ignore = false;

        api.get(`/api/tasks/${id}`)
            .then((res) => {
                if (!ignore) {
                    setTask(res.data);
                }
            })
            .catch((requestError) => {
                console.error("Task Error:", requestError.response?.data);
                if (!ignore) {
                    setError(
                        requestError.response?.data?.message ||
                        "Task not found"
                    );
                }
            })
            .finally(() => {
                if (!ignore) {
                    setLoadingTask(false);
                }
            });

        return () => {
            ignore = true;
        };
    }, [id]);

    const handleAIAnalysis = async () => {
        if (!prompt.trim()) {
            setError("Please enter a prompt");
            return;
        }

        setLoading(true);
        setError("");
        setAnalysis("");

        try {
            const res = await api.post(`/api/ai/analyse/${id}`, {
                prompt: prompt.trim()
            });

            setAnalysis(res.data.result);

        } catch (error) {
            console.error("AI Analysis Error:", error.response?.data || error);

            setError(
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message ||
                "AI Analysis Failed"
            );
        } finally {
            setLoading(false);
        }
    };

    if (loadingTask) {
        return (
            <p className="text-center mt-20 text-gray-500">
                Loading task...
            </p>
        );
    }

    if (!task) {
        return (
            <div className="text-center mt-20">
                <h1 className="text-2xl font-bold">Task Not Found</h1>

                <button
                    onClick={() => navigate("/tasks")}
                    className="bg-[#5145CD] text-white px-5 py-3 rounded-xl mt-5"
                >
                    Back to Tasks
                </button>
            </div>
        );
    }

    const statusColor = ["done", "completed"].includes(
        String(task.status).toLowerCase()
    )
        ? "bg-green-100 text-green-700"
        : ["in-progress", "in progress", "inprogress"].includes(
            String(task.status).toLowerCase()
        )
        ? "bg-amber-100 text-amber-700"
        : "bg-blue-100 text-blue-700";

    return (
        <div className="max-w-3xl mx-auto">

            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-[#25233A]">
                    Task Details
                </h1>

                <button
                    onClick={() => navigate("/tasks")}
                    className="bg-gray-100 text-gray-700 px-5 py-3 rounded-xl hover:bg-gray-200"
                >
                    Back
                </button>
            </div>

            <div className="bg-white border border-[#E8E6F2] rounded-2xl p-8 mt-8 shadow-sm">

                <h2 className="text-2xl font-bold text-[#25233A]">
                    {task.title}
                </h2>

                <span className={`inline-block mt-5 px-4 py-2 rounded-full text-sm font-semibold ${statusColor}`}>
                    {task.status}
                </span>

                <div className="mt-8">
                    <h3 className="font-semibold text-gray-700">
                        Owner
                    </h3>

                    <p className="text-[#5145CD] font-semibold mt-2">
                        {task.owner || "Not assigned"}
                    </p>
                </div>

                <div className="mt-6">
                    <h3 className="font-semibold text-gray-700">
                        Description
                    </h3>

                    <p className="text-gray-500 mt-3 leading-7">
                        {task.description || "No description provided"}
                    </p>
                </div>

                <div className="mt-6">
                    <h3 className="font-semibold text-gray-700">
                        Attachments
                    </h3>

                    {task.attachments && task.attachments.length > 0 ? (
                        <div className="flex flex-col gap-3 mt-3">
                            {task.attachments.map((file, index) => (
                                <div
                                    key={index}
                                    className="flex justify-between items-center border border-[#E2DDF5] rounded-xl p-4"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="text-[#5145CD] text-xl">
                                            📎
                                        </span>

                                        <p className="text-gray-700 truncate">
                                            {file.originalName ?? file.name}
                                        </p>
                                    </div>

                                    <a
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[#5145CD] font-semibold hover:underline ml-4 shrink-0"
                                    >
                                        Open
                                    </a>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-400 mt-3">
                            No attachments added
                        </p>
                    )}
                </div>

                {/* AI Analysis */}

                <div className="mt-8 border-t border-[#E2DDF5] pt-6">

                    <button
                        onClick={() => setShowAI(!showAI)}
                        className="bg-[#5145CD] text-white px-6 py-3 rounded-xl hover:bg-[#4035B5]"
                    >
                        ✨ AI Analysis
                    </button>

                    {showAI && (
                        <div className="mt-5">

                            <h3 className="font-semibold text-[#25233A]">
                                Enter your prompt
                            </h3>

                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="What would you like AI to analyse about this task?"
                                className="w-full border border-[#E2DDF5] rounded-xl p-4 mt-3 min-h-32 focus:outline-none focus:ring-2 focus:ring-[#5145CD]"
                            />

                            <button
                                onClick={handleAIAnalysis}
                                disabled={loading || !prompt.trim()}
                                className="bg-[#5145CD] text-white px-6 py-3 rounded-xl mt-4 hover:bg-[#4035B5] disabled:opacity-50"
                            >
                                {loading ? "Analysing..." : "Generate Analysis"}
                            </button>

                            {error && (
                                <p className="text-red-500 mt-4">
                                    {error}
                                </p>
                            )}

                            {analysis && (
                                <div className="mt-6 bg-[#F7F7FC] border border-[#E2DDF5] rounded-xl p-6">

                                    <h3 className="font-bold text-[#25233A] text-lg mb-5">
                                        ✨ AI Analysis Result
                                    </h3>

                                    <div className="text-gray-700 leading-7 whitespace-pre-wrap">
                                        {analysis}
                                    </div>

                                </div>
                            )}

                        </div>
                    )}

                </div>

            </div>
        </div>
    );
};

export default TaskDetailPage;
