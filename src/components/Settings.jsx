import React, { useState } from "react";
import {
  PiBellSimpleBold,
  PiEnvelopeSimpleBold,
  PiShieldCheckBold,
  PiTrashBold,
  PiKeyBold,
} from "react-icons/pi";

const ToggleRow = ({ label, description, checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onChange}
    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${checked
        ? "border-brand bg-brand/10 text-brand"
        : "border-transparent bg-white/70 text-charcoal hover:border-brand/40 hover:bg-brand/5"
      }`}
  >
    <div>
      <p className="text-sm font-semibold">{label}</p>
      {description && (
        <p className="text-xs text-slate-500">{description}</p>
      )}
    </div>
    <span
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${checked ? "bg-brand" : "bg-slate-300"
        }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${checked ? "translate-x-5" : "translate-x-1"
          }`}
      />
    </span>
  </button>
);

const Settings = ({ onRequestDelete }) => {
  const [soundNotifications, setSoundNotifications] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState({
    all: false,
    newChat: false,
    newProfileView: false,
    receivedLike: false,
    favoritesOnline: false,
    profileUpdates: false,
    favoritedMe: false,
    newMatch: false,
    seasonalOffers: false,
  });
  const [pushNotifications, setPushNotifications] = useState({
    all: false,
    newMessages: false,
    viewedMe: false,
    flirtedWithMe: false,
    favoritedMe: false,
    newMatch: false,
    seasonalOffers: false,
  });

  const handleSoundNotificationsToggle = () => {
    setSoundNotifications((prevState) => !prevState);
  };

  const handleEmailNotificationsToggle = (option) => {
    setEmailNotifications((prevState) => ({
      ...prevState,
      [option]: !prevState[option],
    }));
  };

  const handlePushNotificationsToggle = (option) => {
    setPushNotifications((prevState) => ({
      ...prevState,
      [option]: !prevState[option],
    }));
  };

  const handleEmailAllToggle = () => {
    setEmailNotifications((prevState) => {
      const newState = { ...prevState };
      const allValue = !prevState.all;
      Object.keys(newState).forEach((key) => {
        newState[key] = allValue;
      });
      return newState;
    });
  };

  const handlePushAllToggle = () => {
    setPushNotifications((prevState) => {
      const newState = { ...prevState };
      const allValue = !prevState.all;
      Object.keys(newState).forEach((key) => {
        newState[key] = allValue;
      });
      return newState;
    });
  };

  const handleChangePassword = () => {
    console.log("Changing password...");
  };

  const emailOptions = [
    {
      key: "newChat",
      label: "New chat",
      description: "Alerts when someone sends you a fresh message",
    },
    {
      key: "newProfileView",
      label: "Profile viewed",
      description: "Know when someone checks your profile out",
    },
    {
      key: "receivedLike",
      label: "Received like",
      description: "Get notified when a student likes your profile",
    },
    {
      key: "favoritesOnline",
      label: "Favorites are online",
      description: "Quick heads-up when your favorites go live",
    },
    {
      key: "profileUpdates",
      label: "Profile updates",
      description: "Reminders to keep your story fresh",
    },
    {
      key: "favoritedMe",
      label: "Favorited me",
      description: "See who added you to their favorites list",
    },
    {
      key: "newMatch",
      label: "New match",
      description: "Celebrate new connections instantly",
    },
    {
      key: "seasonalOffers",
      label: "Seasonal spotlights",
      description: "Exclusive campus events and curated meetups",
    },
  ];

  const pushOptions = [
    {
      key: "newMessages",
      label: "New messages",
      description: "Real-time alerts when someone continues the chat",
    },
    {
      key: "viewedMe",
      label: "Viewed me",
      description: "Quick nudge so you can say hi back",
    },
    {
      key: "flirtedWithMe",
      label: "Flirted with me",
      description: "Know who’s showing extra interest",
    },
    {
      key: "favoritedMe",
      label: "Favorited me",
      description: "Stay in the loop when admirers appear",
    },
    {
      key: "newMatch",
      label: "New match",
      description: "Celebrate matches right as they happen",
    },
    {
      key: "seasonalOffers",
      label: "Seasonal offers",
      description: "Push notifications for campus stories & highlights",
    },
  ];

  return (
    <div className="min-h-full px-2 py-6 sm:px-4 lg:px-0">
      <div className="mx-auto max-w-5xl space-y-12">
        <header className="glass-card flex flex-col gap-6 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
              Profile preferences
            </div>
            <h1 className="mt-3 text-3xl font-semibold text-charcoal">
              Fine-tune how flirts keeps you in the loop
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Choose the notifications, alerts, and account settings that match
              your vibe.
            </p>
          </div>
          <div className="rounded-3xl bg-brand text-white px-6 py-5 text-sm">
            <p className="font-semibold">Pro tip</p>
            <p className="mt-2 text-white/80">
              Enable new match alerts so you can respond while the spark is
              fresh.
            </p>
          </div>
        </header>

        <section className="glass-card space-y-6 p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                <PiShieldCheckBold className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-charcoal">
                  Account controls
                </h2>
                <p className="text-xs text-slate-500">
                  Manage your security and personal preferences
                </p>
              </div>
            </div>
          </div>

          <ToggleRow
            label="Sound in messages"
            description="Play a subtle chime when new messages arrive"
            checked={soundNotifications}
            onChange={handleSoundNotificationsToggle}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <button
              type="button"
              onClick={handleChangePassword}
              className="flex items-center justify-between rounded-2xl border border-transparent bg-white/80 px-4 py-3 text-sm font-semibold text-charcoal shadow-sm transition hover:border-brand hover:bg-brand/5"
            >
              <span className="flex items-center gap-3">
                <PiKeyBold className="h-5 w-5 text-brand" />
                Change password
              </span>
              <span className="text-xs text-slate-400">Secure your account</span>
            </button>
            <button
              type="button"
              onClick={() => onRequestDelete?.()}
              className="flex items-center justify-between rounded-2xl border border-transparent bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 shadow-sm transition hover:border-red-200 hover:bg-red-100"
            >
              <span className="flex items-center gap-3">
                <PiTrashBold className="h-5 w-5" />
                Delete account
              </span>
              <span className="text-xs text-red-400">Irreversible</span>
            </button>
          </div>
        </section>

        <section className="glass-card space-y-6 p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                <PiEnvelopeSimpleBold className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-charcoal">
                  Email notifications
                </h2>
                <p className="text-xs text-slate-500">
                  Weekly roundups and important updates
                </p>
              </div>
            </div>
            <button
              type="button"
              className="brand-outline-btn px-4 py-2 text-xs"
              onClick={handleEmailAllToggle}
            >
              {emailNotifications.all ? "Disable all" : "Enable all"}
            </button>
          </div>

          <div className="grid gap-3">
            {emailOptions.map(({ key, label, description }) => (
              <ToggleRow
                key={key}
                label={label}
                description={description}
                checked={emailNotifications[key]}
                onChange={() => handleEmailNotificationsToggle(key)}
              />
            ))}
          </div>
        </section>

        <section className="glass-card space-y-6 p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                <PiBellSimpleBold className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-charcoal">
                  Push notifications
                </h2>
                <p className="text-xs text-slate-500">
                  Get nudges right on your device
                </p>
              </div>
            </div>
            <button
              type="button"
              className="brand-outline-btn px-4 py-2 text-xs"
              onClick={handlePushAllToggle}
            >
              {pushNotifications.all ? "Disable all" : "Enable all"}
            </button>
          </div>

          <div className="grid gap-3">
            {pushOptions.map(({ key, label, description }) => (
              <ToggleRow
                key={key}
                label={label}
                description={description}
                checked={pushNotifications[key]}
                onChange={() => handlePushNotificationsToggle(key)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;
