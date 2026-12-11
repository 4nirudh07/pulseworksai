import { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router";
import { API_BASE_URL } from "../../api";

const API_URL = `${API_BASE_URL}/api/auth/login`;

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    setIsSubmitting(true);
    try {
      const { data } = await axios.post(API_URL, { email, password });
      if (!data.token) {
        setError("The server did not return a login token. Please try again.");
        return;
      }
      localStorage.setItem("token", data.token);
      onLogin?.(data.token);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ??
          "Unable to sign in. Check that the API server is running."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full max-w-md rounded-2xl border border-stone-200 bg-[#fffdf8] p-6 shadow-[0_18px_50px_-24px_rgba(68,64,60,0.28)] sm:p-8">
      <div className="mb-6">
        <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-stone-500">
          Welcome back
        </p>
        <h1 className="text-2xl font-semibold text-[#292524]">
          Sign in
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Enter your credentials to continue to your workspace.
        </p>
        {location.state?.message && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800"
          >
            {location.state.message}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-xs font-medium text-stone-700">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
          />
        </label>

        <label className="block text-xs font-medium text-stone-700">
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full rounded-lg bg-[#292524] px-4 py-2.5 text-sm font-semibold text-[#fffdf8] shadow-sm transition hover:bg-amber-700"
        >
          {isSubmitting ? "Signing in..." : "Login"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        New to PulseWorks?{" "}
        <Link
          to="/signup"
          className="font-semibold text-amber-800 underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </section>
  );
};

export default Login;
