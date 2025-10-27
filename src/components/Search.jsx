import React, { useEffect, useState } from "react";
import { apiClient } from "../utils/api";
import { PiSparkleBold, PiHeartStraightBold, PiXBold } from "react-icons/pi";

const Search = () => {
  const [potentialMatches, setPotentialMatches] = useState([]);
  const [swipeInfo, setSwipeInfo] = useState(null);

  useEffect(() => {
    // Fetch potential matches from the backend
    const fetchPotentialMatches = async () => {
      try {
        const { data } = await apiClient.get("/account/profiles/discover/");
        setPotentialMatches(data?.matches || []);
        setSwipeInfo(data?.swipe_info || null);
      } catch (error) {
        console.log(error);
      }
    };

    fetchPotentialMatches();
  }, []);

  const handleLike = async (matchId) => {
    try {
      await apiClient.post("/account/swipe/like/", { user_id: matchId });
    } catch (error) {
      console.log(error);
    }
  };

  const handleDislike = async (matchId) => {
    try {
      await apiClient.post("/account/swipe/pass/", { user_id: matchId });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-full px-2 py-6 sm:px-4 lg:px-0">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="glass-card flex flex-col gap-6 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
              Discover
            </div>
            <h1 className="mt-3 text-3xl font-semibold text-charcoal">
              Find students who match your energy
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Curated suggestions based on your interests, passions, and
              campus.
            </p>
          </div>
          <div className="rounded-3xl bg-brand text-white px-6 py-5 text-sm">
            <p className="font-semibold">Daily dose</p>
            <p className="mt-2 text-white/80">
              Swipe with intention—leave a thoughtful message when you like
              someone.
            </p>
          </div>
        </header>

        {swipeInfo && swipeInfo.can_swipe === false && (
          <div className="rounded-3xl border border-yellow-200 bg-yellow-50 px-5 py-4 text-sm text-yellow-700">
            {swipeInfo.message ||
              "You’ve reached today’s swipe limit. Come back later or consider upgrading for more swipes."}
          </div>
        )}

        {potentialMatches.length === 0 ? (
          <div className="glass-card flex flex-col items-center justify-center gap-4 p-12 text-center text-slate-500">
            <PiSparkleBold className="h-12 w-12 text-brand/60" />
            <h2 className="text-xl font-semibold text-charcoal">
              No matches yet
            </h2>
            <p className="text-sm text-slate-500">
              Update your passions and explore more profiles to help us tailor
              suggestions for you.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {potentialMatches.map((match) => (
              <div
                key={match.id}
                className="flex flex-col rounded-3xl border border-white/60 bg-white/70 p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-48 w-full overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src={match.user_info?.profile_picture || match.photos?.[0]}
                    alt={`${match.user_info?.username || "Profile"} avatar`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-3 right-3 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-brand">
                    {match.age ? `${match.age} yrs` : "New"}
                  </span>
                </div>
                <div className="mt-5 flex flex-1 flex-col">
                  <div>
                    <p className="text-lg font-semibold text-charcoal">
                      {match.user_info?.username || "Anonymous"}
                    </p>
                    <p className="text-sm text-slate-500">
                      {match.user_info?.university_display || "University withheld"}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-brand">
                      {match.interests?.join(" · ") || "Share your interests to match faster"}
                    </p>
                  </div>
                  <div className="mt-auto flex gap-3 pt-6">
                    <button
                      type="button"
                      onClick={() =>
                        handleDislike(match.user_info?.id || match.id)
                      }
                      className="brand-outline-btn flex-1 justify-center px-4 py-3 text-sm font-semibold"
                    >
                      <PiXBold className="mr-2 h-4 w-4" />
                      Pass
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleLike(match.user_info?.id || match.id)
                      }
                      className="brand-pill flex-1 justify-center px-4 py-3 text-sm font-semibold"
                    >
                      <PiHeartStraightBold className="mr-2 h-4 w-4" />
                      Connect
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
