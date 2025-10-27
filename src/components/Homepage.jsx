import React, { useState } from "react";
import { toast } from "react-toastify";
import {
  PiHeartBold,
  PiPhoneCallBold,
  PiShieldCheckBold,
  PiMapPinBold,
  PiCalendarBlankBold,
  PiGraduationCapBold,
} from "react-icons/pi";
import { Link } from "react-router-dom";
import { buildApiUrl, setAuthTokens } from "../utils/api";

const topUniversities = [
  "University of Cape Coast",
  "University of Ghana",
  "Kwame Nkrumah University of Science and Technology",
  "University for Development Studies",
  "University of Health and Allied Science",
  "University of Education, Winneba",
  "Ashesi University",
  "Central University",
  "Ghana Institute of Management and Public Administration (GIMPA)",
  "Valley View University",
  "University of Professional Studies, Accra (UPSA)",
  "Presbyterian University College",
  "Accra Technical University",
  "Kumasi Technical University",
  "University for Development Studies - Tamale Campus",
];

function Homepage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [university, setUniversity] = useState("");
  const [dobDay, setDobDay] = useState("");
  const [dobMonth, setDobMonth] = useState("");
  const [dobYear, setDobYear] = useState("");
  const [gender, setGender] = useState("");
  const [otp, setOtp] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();

    const dob = `${dobYear}-${dobMonth}-${dobDay}`;

    // Make API request to register user
    try {
      const response = await fetch(buildApiUrl("/account/auth/register/"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          password,
          university,
          dob,
          gender,
        }),
      });

      const data = await response.json();

      if (response.ok && data?.success) {
        setErrorMessage("");
        setIsRegistered(true);
      } else {
        setErrorMessage(data?.error || data?.message || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("An error occurred during registration:", error);
      toast(
        "An error occurred during registration. Please try again later."
      );
    }
  };

  const handleVerifyOTP = async (event) => {
    event.preventDefault();

    // Make API request to verify OTP
    try {
      const response = await fetch(buildApiUrl("/account/auth/verify/email/"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (response.ok && data?.success) {
        setErrorMessage("");
        if (data.tokens) {
          setAuthTokens(data.tokens);
        }
        if (data.user) {
          window.localStorage.setItem("flirts.currentUser", JSON.stringify(data.user));
        }
        window.location.href = "/session";
      } else {
        setErrorMessage(data?.error || data?.message || "Verification failed. Please try again.");
      }
    } catch (error) {
      console.error("An error occurred during OTP verification:", error);
      toast(
        "An error occurred during OTP verification. Please try again later."
      );
    }
  };

  const FormField = ({ children }) => (
    <div className="flex flex-col space-y-2">{children}</div>
  );

  const Label = ({ htmlFor, children }) => (
    <label
      htmlFor={htmlFor}
      className="text-sm font-medium text-slate-600 tracking-wide"
    >
      {children}
    </label>
  );

  if (isRegistered) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-16">
        <div className="glass-card max-w-md w-full p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
            <PiShieldCheckBold className="h-7 w-7" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-charcoal">
            Verify your email
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            We just sent a 6-digit code to <span className="font-medium">{email}</span>.
            Enter it below to activate your account.
          </p>
          {errorMessage && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
              {errorMessage}
            </p>
          )}
          <form className="mt-8 space-y-6" onSubmit={handleVerifyOTP}>
            <FormField>
              <Label htmlFor="otp">Verification code</Label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                maxLength={6}
                className="rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-center text-lg tracking-[0.4em] outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
              />
            </FormField>
            <button
              type="submit"
              className="brand-pill w-full justify-center py-3 text-base font-semibold"
            >
              Confirm account
            </button>
            <p className="text-xs text-slate-500">
              Didn’t get the code? Check your spam folder or{" "}
              <span className="font-medium text-brand">resend email</span>.
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 h-full w-full bg-gradient-radial opacity-60" />
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-16 px-6 pb-20 pt-16 lg:flex-row lg:px-12">
        <section className="flex w-full flex-col justify-center lg:w-1/2">
          <div className="max-w-xl space-y-8">
            <span className="inline-flex items-center rounded-full bg-brand/10 px-4 py-1 text-sm font-medium text-brand">
              Introducing flirts
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-charcoal sm:text-5xl">
              A campus-first space to meet{" "}
              <span className="text-brand">genuine connections</span>
            </h1>
            <p className="text-lg text-slate-600">
              Build your story with students who share your interests, values,
              and ambitions. flirts blends the warmth of a community with
              modern matchmaking tools that feel effortless.
            </p>
            {errorMessage && (
              <p className="rounded-2xl bg-red-50 px-5 py-3 text-sm text-red-600">
                {errorMessage}
              </p>
            )}
            <div className="glass-card space-y-8 p-8 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-charcoal">
                    Join the community
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    It only takes a few minutes to set up your profile.
                  </p>
                </div>
                <PiHeartBold className="h-10 w-10 text-brand" />
              </div>

              <form className="space-y-6" onSubmit={handleRegister}>
                <div className="grid gap-4 lg:grid-cols-2">
                  <FormField>
                    <Label htmlFor="username">Username</Label>
                    <input
                      type="text"
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      placeholder="Choose a unique name"
                      className="rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                    />
                  </FormField>
                  <FormField>
                    <Label htmlFor="email">Email</Label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="you@school.edu"
                      className="rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                    />
                  </FormField>
                  <FormField>
                    <Label htmlFor="password">Password</Label>
                    <input
                      type="password"
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Create a strong password"
                      className="rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                    />
                  </FormField>
                  <FormField>
                    <Label htmlFor="university">University</Label>
                    <select
                      id="university"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      required
                      className="rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                    >
                      <option value="">Select your campus</option>
                      {topUniversities.map((uni) => (
                        <option key={uni} value={uni}>
                          {uni}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <FormField>
                    <Label>Date of birth</Label>
                    <div className="grid grid-cols-3 gap-3">
                      <input
                        type="number"
                        min="1"
                        max="31"
                        placeholder="DD"
                        value={dobDay}
                        onChange={(e) => setDobDay(e.target.value)}
                        required
                        className="rounded-xl border border-slate-200 bg-white/70 px-3 py-3 text-sm text-center outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                      />
                      <input
                        type="number"
                        min="1"
                        max="12"
                        placeholder="MM"
                        value={dobMonth}
                        onChange={(e) => setDobMonth(e.target.value)}
                        required
                        className="rounded-xl border border-slate-200 bg-white/70 px-3 py-3 text-sm text-center outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                      />
                      <input
                        type="number"
                        min="1900"
                        max={new Date().getFullYear()}
                        placeholder="YYYY"
                        value={dobYear}
                        onChange={(e) => setDobYear(e.target.value)}
                        required
                        className="rounded-xl border border-slate-200 bg-white/70 px-3 py-3 text-sm text-center outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                      />
                    </div>
                  </FormField>
                  <FormField>
                    <Label htmlFor="gender">Gender</Label>
                    <select
                      id="gender"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      required
                      className="rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                    >
                      <option value="">Select one</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="non-binary">Non-binary</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </FormField>
                </div>

                <div className="space-y-5">
                  <button
                    type="submit"
                    className="brand-pill w-full justify-center py-3 text-base font-semibold"
                  >
                    Create my account
                  </button>
                  <p className="text-xs text-slate-500">
                    By joining, you agree to our{" "}
                    <span className="font-medium text-brand">Terms of Service</span> and{" "}
                    <span className="font-medium text-brand">Privacy Policy</span>.
                  </p>
                  <p className="text-sm text-slate-600">
                    Already have an account?{" "}
                    <Link className="font-semibold text-brand" to="/login">
                      Sign in
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </section>

        <section className="w-full space-y-10 lg:w-1/2">
          <div className="glass-card h-full space-y-10 p-10 shadow-soft backdrop-blur-2xl">
            <div>
              <h2 className="text-sm font-semibold uppercase text-brand/80">
                Why flirts?
              </h2>
              <p className="mt-3 text-2xl font-semibold text-charcoal">
                Designed exclusively for university students ready to build
                meaningful connections.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {[
                {
                  icon: PiMapPinBold,
                  title: "Smart discovery",
                  description:
                    "Filter by campus, departments, or interests to meet people who understand your world.",
                },
                {
                  icon: PiCalendarBlankBold,
                  title: "Moments that matter",
                  description:
                    "Share events, spontaneous coffee plans, or late-night study sessions that become memories.",
                },
                {
                  icon: PiGraduationCapBold,
                  title: "Shared growth",
                  description:
                    "Explore passions, projects, and goals with peers who challenge and inspire you.",
                },
                {
                  icon: PiShieldCheckBold,
                  title: "Safety first",
                  description:
                    "Verified university emails, robust privacy controls, and real-time moderation.",
                },
              ].map(({ icon: Icon, title, description }) => (
                <div key={title} className="rounded-2xl bg-white/60 p-6 shadow-sm">
                  <Icon className="h-7 w-7 text-brand" />
                  <h3 className="mt-4 text-lg font-semibold text-charcoal">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">{description}</p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl bg-brand text-white">
              <div className="space-y-4 p-8">
                <div className="inline-flex items-center rounded-full bg-white/15 px-4 py-1 text-xs font-medium uppercase tracking-wide">
                  Students love us
                </div>
                <p className="text-2xl font-semibold">
                  “I met my co-founder and best friend through flirts. It’s
                  more than dates—it’s a network.”
                </p>
                <p className="text-sm text-white/80">
                  — Kwaku O., Computer Science, KNUST
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-brand/20 bg-white/60 p-8 text-sm text-slate-500">
              <div className="flex items-center gap-3">
                <PiPhoneCallBold className="h-6 w-6 text-brand" />
                <div>
                  <p className="text-sm font-semibold text-charcoal">
                    Need help getting started?
                  </p>
                  <p className="text-xs text-slate-500">
                    Email us at{" "}
                    <a href="mailto:hello@flirts.com" className="text-brand">
                      hello@flirts.com
                    </a>{" "}
                    and we’ll walk you through.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <footer className="bg-white/60 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} flirts. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/contact">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Homepage;
