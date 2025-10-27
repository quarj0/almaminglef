import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { FaCamera } from "react-icons/fa";
import {
  PiCalendarBlankBold,
  PiPersonSimpleRunBold,
  PiPulseBold,
  PiUserBold,
  PiGraduationCapBold,
  PiHeartStraightBold,
} from "react-icons/pi";
import Passion from "./passionModal";
import profilePlaceholder from "../assets/user-profile.png";
import { apiClient } from "../utils/api";

const formatDateTime = (value) => {
  if (!value) {
    return "N/A";
  }

  try {
    return new Date(value).toLocaleString();
  } catch (error) {
    return value;
  }
};

const Profile = () => {
  const { profileId } = useParams();
  const [profileData, setProfileData] = useState(null);
  const [aboutMe, setAboutMe] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isOwnProfile = !profileId;

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const endpoint = profileId
          ? `/account/profiles/${profileId}/`
          : "/account/profiles/me/";

        const { data } = await apiClient.get(endpoint);
        const profile = data?.profile || data;

        if (!profile) {
          throw new Error("Profile not found");
        }

        if (isMounted) {
          setProfileData(profile);
          setAboutMe(profile.about_section || "");
          setErrorMessage("");
        }

        if (profileId) {
          apiClient
            .post(`/account/profiles/${profileId}/view/`)
            .catch(() => null);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error?.response?.data?.error ||
              error?.response?.data?.message ||
              "Unable to load profile."
          );
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [profileId]);

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    // Placeholder for future upload implementation
    // eslint-disable-next-line no-console
    console.log("Selected profile picture:", file.name);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!isOwnProfile) {
      return;
    }

    setSaving(true);

    try {
      const { data } = await apiClient.patch("/account/profiles/me/", {
        about_section: aboutMe,
      });

      const updatedProfile = data?.profile;

      if (updatedProfile) {
        setProfileData((prev) => ({
          ...prev,
          ...updatedProfile,
        }));
        setAboutMe(updatedProfile.about_section || "");
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn("Failed to update profile bio", error);
    } finally {
      setSaving(false);
    }
  };

  const infoItems = useMemo(() => {
    if (!profileData) {
      return [];
    }

    return [
      {
        label: "University",
        value: profileData.university_display || "N/A",
        icon: PiGraduationCapBold,
      },
      {
        label: "Email",
        value: profileData.email || "N/A",
        icon: PiUserBold,
      },
      {
        label: "Gender",
        value: profileData.gender || "N/A",
        icon: PiPersonSimpleRunBold,
      },
      {
        label: "Age",
        value: profileData.age ? `${profileData.age} yrs` : "N/A",
        icon: PiPulseBold,
      },
      {
        label: "Last active",
        value: formatDateTime(profileData.last_active),
        icon: PiCalendarBlankBold,
      },
    ];
  }, [profileData]);

  const galleryImages = useMemo(() => {
    if (!profileData) {
      return [];
    }

    if (Array.isArray(profileData.photos) && profileData.photos.length > 0) {
      return profileData.photos;
    }

    if (profileData.gallery) {
      return [profileData.gallery];
    }

    return [];
  }, [profileData]);

  const passionStatement = useMemo(() => {
    if (!profileData) {
      return "";
    }

    if (Array.isArray(profileData.passions)) {
      return profileData.passions.join(", ");
    }

    return profileData.passions || "";
  }, [profileData]);

  const renderLayout = (data, { readOnly } = {}) => (
    <div className="space-y-10">
      <div className="glass-card flex flex-col gap-8 p-10 sm:flex-row">
        <div className="relative mx-auto h-48 w-48 flex-shrink-0 overflow-hidden rounded-3xl bg-slate-100">
          <img
            src={data.profile_picture || profilePlaceholder}
            alt="Profile"
            className="h-full w-full object-cover"
          />
          {readOnly ? null : (
            <>
              <label
                htmlFor="file-input"
                className="absolute bottom-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-brand text-white shadow-lg transition hover:bg-brand-dark"
              >
                <FaCamera className="h-4 w-4" />
              </label>
              <input
                id="file-input"
                type="file"
                onChange={handleFileSelect}
                className="sr-only"
              />
            </>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div>
            <div className="inline-flex items-center rounded-full bg-brand/10 px-4 py-1 text-xs font-semibold text-brand">
              @{data.username || "username"}
            </div>
            <h1 className="mt-3 text-3xl font-semibold text-charcoal">
              {data.username || "New Explorer"}
            </h1>
            <p className="text-sm text-slate-500">
              {data.age ? `${data.age} years old` : "Age pending"} ·{" "}
              {data.university_display || "Campus not shared"}
            </p>
          </div>
          {readOnly ? (
            <div className="flex flex-wrap gap-3">
              <span className="brand-pill px-6 py-2 text-sm">
                Viewing community profile
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <span className="brand-pill px-6 py-2 text-sm">
                Seeking meaningful connections
              </span>
              <span className="brand-outline-btn px-6 py-2 text-sm">
                Edit preferences
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[2fr,1fr]">
        <div className="glass-card space-y-6 p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-charcoal">About me</h2>
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              share your story
            </span>
          </div>
          {readOnly ? (
            <p className="text-sm text-slate-600">
              {data.about_section ||
                "This student hasn’t shared their story yet. Spark a conversation to learn more."}
            </p>
          ) : (
            <>
              <form onSubmit={handleSave} className="space-y-4">
                <textarea
                  placeholder="What makes your campus experience unique?"
                  value={aboutMe}
                  onChange={(event) => setAboutMe(event.target.value)}
                  disabled={saving}
                  className="min-h-[120px] w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30 disabled:opacity-70"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>
                    Tip: include your go-to hangout spots and passions.
                  </span>
                  <span>{aboutMe.length}/500</span>
                </div>
              </form>
              <button
                className="brand-pill justify-center px-6 py-2 text-sm"
                disabled={saving}
                onClick={handleSave}
                type="button"
              >
                {saving ? "Saving..." : "Save bio"}
              </button>
            </>
          )}
        </div>
        <div className="glass-card space-y-6 p-8">
          <h2 className="text-2xl font-semibold text-charcoal">Quick stats</h2>
          <div className="space-y-4">
            {infoItems.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/70 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-brand" />
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                </div>
                <p className="text-sm font-semibold text-charcoal">
                  {value || "N/A"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="glass-card space-y-6 p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-charcoal">Gallery</h2>
            {readOnly ? null : (
              <label
                htmlFor="gallery-upload"
                className="brand-outline-btn cursor-pointer px-5 py-2 text-xs"
              >
                Upload photos
              </label>
            )}
            {!readOnly && (
              <input id="gallery-upload" type="file" multiple className="sr-only" />
            )}
          </div>
          {galleryImages.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {galleryImages.map((imageUrl) => (
                <div
                  key={imageUrl}
                  className="aspect-video overflow-hidden rounded-2xl bg-slate-100"
                >
                  <img
                    src={imageUrl}
                    alt="Gallery item"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500">
              <PiHeartStraightBold className="mb-3 h-8 w-8 text-brand/60" />
              <p>No photos yet. Show your campus life to spark conversations.</p>
            </div>
          )}
        </div>
        <div className="glass-card space-y-6 p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-charcoal">Passions</h2>
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              add 3-5 for best matches
            </span>
          </div>
          {readOnly ? (
            <div className="rounded-2xl bg-white/70 px-4 py-3 text-sm text-slate-600">
              {passionStatement ||
                "This student is still crafting their passion list. Check back soon!"}
            </div>
          ) : (
            <>
              <Passion />
              <div className="rounded-2xl bg-brand/10 px-4 py-3 text-xs text-brand">
                Highlight shared interests to make your profile instantly relatable.
              </div>
            </>
          )}
        </div>
      </div>

      <div className="glass-card space-y-6 p-8">
        <h2 className="text-2xl font-semibold text-charcoal">What I’m into</h2>
        <p className="text-sm text-slate-600">
          {passionStatement ||
            "You haven’t added a passion statement yet. Share what keeps you energized on campus and beyond."}
        </p>
      </div>
    </div>
  );

  if (errorMessage && !profileData) {
    return (
      <div className="min-h-full px-2 py-6 sm:px-4 lg:px-0">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white/70 p-10 text-center text-slate-600 shadow-soft">
          <p>{errorMessage}</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-full px-2 py-6 sm:px-4 lg:px-0">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="glass-card animate-pulse p-10">
            <div className="flex flex-col gap-8 sm:flex-row">
              <div className="h-48 w-48 rounded-3xl bg-slate-200" />
              <div className="space-y-6">
                <div className="h-6 w-40 rounded-full bg-slate-200" />
                <div className="h-10 w-64 rounded-full bg-slate-200" />
                <div className="h-4 w-56 rounded-full bg-slate-200" />
              </div>
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass-card h-72 animate-pulse p-8" />
            <div className="glass-card h-72 animate-pulse p-8" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full px-2 py-6 sm:px-4 lg:px-0">
      <div className="mx-auto max-w-6xl">
        {errorMessage && (
          <div className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorMessage}
          </div>
        )}
        {renderLayout(profileData, { readOnly: !isOwnProfile })}
      </div>
    </div>
  );
};

export default Profile;
