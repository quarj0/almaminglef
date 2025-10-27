import React from "react";
import { Link } from "react-router-dom";
import {
  PiChatsBold,
  PiHeartStraightBold,
  PiUsersThreeBold,
  PiRocketBold,
} from "react-icons/pi";

const stats = [
  {
    label: "Active chats",
    value: "04",
    description: "Keep the conversation flowing with timely replies.",
    icon: PiChatsBold,
    to: "/session/chat/list",
  },
  {
    label: "Favorites",
    value: "12",
    description: "Students you’ve bookmarked for later.",
    icon: PiHeartStraightBold,
    to: "/session/favorite",
  },
  {
    label: "Profile views (7d)",
    value: "27",
    description: "Curious minds checking you out this week.",
    icon: PiUsersThreeBold,
    to: "/session/views",
  },
];

const AccountOverview = ({ user, loading }) => {
  const displayName = user?.username || "Explorer";

  return (
    <div className="flex h-full flex-col gap-10">
    <div className="glass-card flex flex-col gap-6 p-10 shadow-soft">
      <div className="flex flex-col gap-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
          Dashboard
        </div>
        <h1 className="text-3xl font-semibold text-charcoal">
          {loading ? "Loading your dashboard..." : `Welcome back, ${displayName}!`}
        </h1>
        <p className="text-sm text-slate-600">
          This is your home base for all things flirts. Jump into chats,
          refine your profile, or discover new people in seconds.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map(({ label, value, description, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="flex flex-col gap-4 rounded-3xl border border-white/60 bg-white/70 p-6 shadow-sm transition hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <Icon className="h-6 w-6" />
              </div>
              <span className="text-2xl font-semibold text-charcoal">
                {value}
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-charcoal">{label}</p>
              <p className="text-xs text-slate-500">{description}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-3xl bg-brand px-8 py-6 text-white">
        <div className="flex items-center gap-3">
          <PiRocketBold className="h-6 w-6" />
          <div>
            <p className="text-lg font-semibold">
              Tip: Profiles with photos get 2.7× more likes.
            </p>
            <p className="text-sm text-white/80">
              Refresh yours in under five minutes to stay ahead.
            </p>
          </div>
        </div>
      </div>
    </div>

    <div className="grid gap-8 md:grid-cols-2">
      <div className="glass-card space-y-4 p-8">
        <h2 className="text-xl font-semibold text-charcoal">
          Quick actions
        </h2>
        <div className="grid gap-3 text-sm text-slate-600">
          <Link to="/session/profile" className="brand-outline-btn justify-center py-2">
            Update profile bio
          </Link>
          <Link to="/session/find-mate" className="brand-outline-btn justify-center py-2">
            Explore fresh matches
          </Link>
          <Link to="/session/settings" className="brand-outline-btn justify-center py-2">
            Adjust notifications
          </Link>
        </div>
      </div>
      <div className="glass-card space-y-4 p-8">
        <h2 className="text-xl font-semibold text-charcoal">
          Keep it genuine
        </h2>
        <p className="text-sm text-slate-600">
          flirts is built on respect and authenticity. Share stories that
          reflect who you are, be thoughtful in your messages, and report any
          behavior that feels off. Together we keep this community positive.
        </p>
      </div>
    </div>
    </div>
  );
};

export default AccountOverview;
