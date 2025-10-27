import React, { useState } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import {
  PiArrowLeftBold,
  PiLockBold,
  PiHeartBold,
  PiChatCircleDotsBold,
} from "react-icons/pi";
import { apiClient, setAuthTokens } from "../utils/api";

const LoginPage = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleUsernameChange = (event) => {
    setUsername(event.target.value);
  };

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const { data } = await apiClient.post("/account/auth/login/", {
        username,
        password,
      });

      if (data?.tokens) {
        setAuthTokens(data.tokens);
      }

      if (data?.user) {
        window.localStorage.setItem(
          "flirts.currentUser",
          JSON.stringify(data.user)
        );
        onLoginSuccess?.(data.user);
      }

      toast("Welcome back! You're signed in.");
      navigate("/session");
    } catch (error) {
      console.error(error);
      const apiError =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        "Failed to log in";
      setError(apiError);
      toast(apiError);
    }
  };

  return (
    <div className="relative flex min-h-screen">
      <div className="absolute inset-0 -z-10 h-full w-full bg-gradient-radial opacity-60" />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-16 lg:flex-row lg:px-12">
        <section className="flex w-full flex-col justify-center space-y-8 lg:w-1/2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand"
          >
            <PiArrowLeftBold className="h-4 w-4" />
            Back to register
          </Link>
          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full bg-brand/10 px-4 py-1 text-sm font-semibold text-brand">
              Welcome back to flirts
            </span>
            <h1 className="text-4xl font-bold text-charcoal sm:text-5xl">
              Jump back into conversations that matter.
            </h1>
            <p className="text-base text-slate-600">
              Your matches, chats, and campus moments are waiting. Sign in to
              pick up where you left off, meet someone new, or keep growing the
              connections that make campus feel like home.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                icon: PiHeartBold,
                title: "Meaningful matches",
                description:
                  "Algorithms tuned for campus life so you meet people who get you.",
              },
              {
                icon: PiChatCircleDotsBold,
                title: "Genuine conversations",
                description:
                  "Break the ice with prompts that spark thoughtful replies.",
              },
            ].map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl bg-white/60 p-6 shadow-sm backdrop-blur-lg"
              >
                <Icon className="h-7 w-7 text-brand" />
                <h3 className="mt-4 text-lg font-semibold text-charcoal">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex w-full items-center lg:w-5/12">
          <div className="glass-card w-full space-y-8 p-10 shadow-soft backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
                <PiLockBold className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-charcoal">
                  Sign in to your account
                </h2>
                <p className="text-sm text-slate-500">
                  We missed you! Let’s pick up the conversation.
                </p>
              </div>
            </div>

            {error && (
              <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label
                  htmlFor="username"
                  className="text-sm font-medium text-slate-600"
                >
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={handleUsernameChange}
                  required
                  placeholder="Enter your username"
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-600"
                >
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={handlePasswordChange}
                  required
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <Link to="/forget-password" className="font-medium text-brand">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className="brand-pill w-full justify-center py-3 text-base font-semibold"
              >
                Sign in
              </button>
            </form>

            <div className="rounded-2xl bg-white/70 p-6 text-sm text-slate-500">
              <p>
                New to flirts?{" "}
                <Link to="/register" className="font-semibold text-brand">
                  Create an account
                </Link>{" "}
                and start meeting students around you.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
