import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthLayout } from "./Login";
import client, { payload } from "../../api/client";
import endpoints from "../../api/endpoints";

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();
    const password = form.password;

    if (fullName.length < 2) {
      toast.error("Full name must contain at least 2 characters.");
      return;
    }

    if (!email) {
      toast.error("Please enter your email address.");
      return;
    }

    if (!phone) {
      toast.error("Please enter your phone number.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    setBusy(true);

    try {
      const response = await client.post(endpoints.auth.register, {
        fullName,
        email,
        phone,
        password,
      });

      const result = payload(response);

      sessionStorage.setItem("pendingVerificationEmail", email);

      toast.success(
        result?.message ||
          "Account created. Verification code sent to your email.",
      );

      navigate("/verify-otp", {
        state: { email },
      });
    } catch (error) {
      const status = error.response?.status;

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (status === 409
          ? "An account with this email or phone number already exists. Please log in or use different details."
          : status === 503
            ? "Email verification is temporarily unavailable. Please try again later."
            : status === 429
              ? "Too many requests. Please wait before trying again."
              : !error.response
                ? "Could not connect to the server. Please check your connection and try again."
                : "Registration failed. Please try again.");

      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Get started with your support workspace"
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="form-label">Full name</span>

          <input
            className="input"
            name="fullName"
            required
            minLength={2}
            autoComplete="name"
            placeholder="Your full name"
            value={form.fullName}
            onChange={handleChange}
            disabled={busy}
          />
        </label>

        <label className="block">
          <span className="form-label">Email address</span>

          <input
            className="input"
            name="email"
            required
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            disabled={busy}
          />
        </label>

        <label className="block">
          <span className="form-label">Phone number</span>

          <input
            className="input"
            name="phone"
            required
            type="tel"
            autoComplete="tel"
            placeholder="+91..."
            value={form.phone}
            onChange={handleChange}
            disabled={busy}
          />
        </label>

        <label className="block">
          <span className="form-label">Password</span>

          <input
            className="input"
            name="password"
            required
            minLength={8}
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={handleChange}
            disabled={busy}
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-slate-500">
        Already registered?{" "}
        <Link to="/login" className="font-semibold text-indigo-600">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}