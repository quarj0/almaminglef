import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PiEyeBold, PiCompassBold, PiStarBold } from "react-icons/pi";
import { apiClient, extractResults } from "../utils/api";

const UserProfile = () => {
  const [profileViews, setProfileViews] = useState([]);
  const [recentMatches, setRecentMatches] = useState([]);
  const [profileStats, setProfileStats] = useState(null);

  const fetchProfileViews = useCallback(async () => {
    try {
      const { data } = await apiClient.get("/account/profiles/viewers/");
      setProfileViews(extractResults(data));
    } catch (error) {
      console.log(error);
    }
  }, []);

  const fetchMatches = useCallback(async () => {
    try {
      const { data } = await apiClient.get("/account/matches/");
      setRecentMatches(extractResults(data));
    } catch (error) {
      console.log(error);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await apiClient.get("/account/profiles/stats/");
      setProfileStats(data);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchProfileViews();
    fetchMatches();
    fetchStats();
  }, [fetchProfileViews, fetchMatches, fetchStats]);

  return (
    <div className="min-h-full px-2 py-6 sm:px-4 lg:px-0">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="glass-card flex flex-col gap-6 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
              Insights
            </div>
            <h1 className="mt-3 text-3xl font-semibold text-charcoal">
              See who’s curious about your profile
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Track the students checking you out and revisit the profiles that
              caught your eye.
            </p>
          </div>
          <div className="rounded-3xl bg-brand text-white px-6 py-5 text-sm">
            <p className="font-semibold">Conversation tip</p>
            <p className="mt-2 text-white/80">
              Start with something you noticed on their profile to show genuine
              interest.
            </p>
          </div>
        </header>

        <div className="grid gap-10 lg:grid-cols-2">
          <section className="glass-card space-y-6 p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <PiEyeBold className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-charcoal">
                    Profiles that viewed me
                  </h2>
                  <p className="text-xs text-slate-500">
                    Who’s curious about your story
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-brand">
                {profileStats?.profile_views ?? profileViews.length}
              </span>
            </div>

            {profileViews.length > 0 ? (
              <div className="space-y-4">
                {profileViews.map((profile) => (
                  <Link
                    key={profile.id}
                    to={`/session/profile/${profile.id}`}
                    className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/70 px-4 py-3 shadow-sm transition hover:border-brand hover:bg-brand/10"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={profile.profile_picture}
                        alt={profile.username}
                        className="h-12 w-12 rounded-2xl object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-charcoal">
                          {profile.username}
                        </p>
                        <p className="text-xs text-slate-500">
                          {profile.university_display}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                      {profile.age ? `${profile.age} yrs` : "New"}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center text-sm text-slate-500">
                <p>Nobody has viewed your profile yet.</p>
                <p className="mt-2">
                  Engage with more profiles to appear on their radar.
                </p>
              </div>
            )}
          </section>

          <section className="glass-card space-y-6 p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <PiCompassBold className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-charcoal">
                    Recent matches
                  </h2>
                  <p className="text-xs text-slate-500">
                    Continue conversations with the people you’ve matched with
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-brand">
                {profileStats?.matches ?? recentMatches.length}
              </span>
            </div>

            {recentMatches.length > 0 ? (
              <div className="space-y-4">
                {recentMatches.map((match) => (
                  <Link
                    key={match.id}
                    to={`/session/profile/${match.other_user?.id}`}
                    className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/70 px-4 py-3 shadow-sm transition hover:border-brand hover:bg-brand/10"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={match.other_user?.profile_picture}
                        alt={match.other_user?.username}
                        className="h-12 w-12 rounded-2xl object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-charcoal">
                          {match.other_user?.username}
                        </p>
                        <p className="text-xs text-slate-500">
                          {match.other_user?.university_display}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                      {match.other_user?.age ? `${match.other_user.age} yrs` : "New"}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center text-sm text-slate-500">
                <p>No matches yet.</p>
                <p className="mt-2">
                  Browse suggestions and add favorites to build momentum.
                </p>
              </div>
            )}
          </section>
        </div>

        <footer className="rounded-3xl bg-white/70 p-6 text-sm text-slate-500 shadow-soft">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <PiStarBold className="h-6 w-6 text-brand" />
              <p className="font-medium text-charcoal">
                Pro tip: Reach out within 24 hours to keep the spark alive.
              </p>
            </div>
            <Link to="/session/find-mate" className="brand-pill px-6 py-2 text-sm">
              Discover new profiles
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default UserProfile;
