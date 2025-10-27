import React, { useState } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import {
  PiEnvelopeSimpleBold,
  PiHeartBold,
  PiShieldCheckBold,
  PiLightningBold,
} from "react-icons/pi";
import { buildApiUrl } from "../utils/api";

function ResetPasswd() {
  const [errorMessage, setErrorMessage] = useState("");
  const [resetPasswordEmail, setResetPasswordEmail] = useState("");

  const handleResetPassword = async (event) => {
    event.preventDefault();

    // Make API request to reset password
    try {
      const response = await fetch(buildApiUrl("/account/auth/reset-password/"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: resetPasswordEmail,
        }),
      });

      const data = await response.json();

      if (response.ok && data?.success) {
        // Password reset email sent successfully
        toast("Password reset email sent. Please check your inbox.");
      } else {
        setErrorMessage(data?.error || data?.message || "Unable to process password reset.");
      }
    } catch (error) {
      console.error("An error occurred during password reset:", error);
      toast("An error occurred during password reset. Please try again later.");
    }
  };

  return (
    <div className="relative flex min-h-screen">
      <div className="absolute inset-0 -z-10 h-full w-full bg-gradient-radial opacity-60" />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-16 lg:flex-row lg:px-12">
        <section className="flex w-full flex-col justify-center space-y-8 lg:w-1/2">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand"
          >
            <PiLightningBold className="h-4 w-4" />
            Back to sign in
          </Link>
          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full bg-brand/10 px-4 py-1 text-sm font-semibold text-brand">
              Reset your password
            </span>
            <h1 className="text-4xl font-bold text-charcoal sm:text-5xl">
              Let’s secure your flirts account.
            </h1>
            <p className="text-base text-slate-600">
              Tell us the email you used to sign up. We’ll send you a reset link
              so you can create a new password and rejoin your chats securely.
            </p>
          </div>
          <div className="rounded-3xl bg-white/70 p-6 text-sm text-slate-500 shadow-soft backdrop-blur-lg">
            <div className="flex items-center gap-3">
              <PiShieldCheckBold className="h-6 w-6 text-brand" />
              <p>
                We’ll never share your email. Reset links expire in 30 minutes
                for security.
              </p>
            </div>
          </div>
        </section>

        <section className="flex w-full items-center lg:w-5/12">
          <div className="glass-card w-full space-y-6 p-10 shadow-soft backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
                <PiEnvelopeSimpleBold className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-charcoal">
                  Check your inbox
                </h2>
                <p className="text-sm text-slate-500">
                  We’ll email reset instructions in moments.
                </p>
              </div>
            </div>

            {errorMessage && (
              <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {errorMessage}
              </p>
            )}

            <form className="space-y-5" onSubmit={handleResetPassword}>
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-slate-600"
                >
                  Email address
                </label>
                <input
                  type="email"
                  id="email"
                  value={resetPasswordEmail}
                  onChange={(e) => setResetPasswordEmail(e.target.value)}
                  required
                  placeholder="you@school.edu"
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                />
              </div>

              <button
                type="submit"
                className="brand-pill w-full justify-center py-3 text-base font-semibold"
              >
                Send reset link
              </button>
            </form>

            <div className="rounded-2xl bg-white/70 p-6 text-sm text-slate-500">
              <p className="flex items-center gap-2">
                <PiHeartBold className="h-5 w-5 text-brand" />
                Remembered it already?{" "}
                <Link to="/login" className="font-semibold text-brand">
                  Return to sign in
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ResetPasswd;
