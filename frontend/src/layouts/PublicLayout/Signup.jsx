
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../../api";

const Signup = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);

    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Account created. You can now sign in.",
        },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to create your account. Check that the API server is running."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full max-w-md rounded-2xl border border-stone-200 bg-[#fffdf8] p-6 shadow-[0_18px_50px_-24px_rgba(68,64,60,0.28)] sm:p-8">

      <div className="mb-6">
        <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-stone-500">
          Get started
        </p>

        <h1 className="text-2xl font-semibold text-[#292524]">
          Create account
        </h1>

        <p className="mt-1.5 text-sm text-stone-600">
          Sign up to get started with PulseWorks.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">

        <label className="block text-xs font-medium text-stone-700">
          Name
          <input
            name="name"
            type="text"
            autoComplete="name"
            required
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
          />
        </label>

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
            autoComplete="new-password"
            minLength={8}
            required
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
          />
          <span className="mt-1 block font-normal text-stone-500">
            Use at least 8 characters.
          </span>
        </label>

        <label className="block text-xs font-medium text-stone-700">
          Confirm password
          <input
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full rounded-lg bg-[#292524] px-4 py-2.5 text-sm font-semibold text-[#fffdf8] shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>

      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-amber-800 underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>

    </section>
  );
};

export default Signup;
