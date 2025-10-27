import React, { useCallback, useEffect, useState } from "react";
import {
  PiHeartStraightBold,
  PiUsersThreeBold,
  PiPlusCircleBold,
  PiSparkleBold,
} from "react-icons/pi";
import { apiClient, extractResults } from "../utils/api";

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [addedBy, setAddedBy] = useState([]);
  const [showUserCards, setShowUserCards] = useState(false);
  const [users, setUsers] = useState([]);

  const fetchFavorites = useCallback(async () => {
    try {
      const { data } = await apiClient.get("/account/favorites/");
      setFavorites(extractResults(data));
    } catch (error) {
      console.log(error);
    }
  }, []);

  const fetchViewers = useCallback(async () => {
    try {
      const { data } = await apiClient.get("/account/profiles/viewers/");
      setAddedBy(extractResults(data));
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
    fetchViewers();
  }, [fetchFavorites, fetchViewers]);

  const handleAddFavorite = async () => {
    try {
      const { data } = await apiClient.get("/account/profiles/discover/");
      setUsers(data?.matches || []);
      setShowUserCards(true);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddFromSuggestions = async (userId) => {
    if (!userId) {
      return;
    }

    try {
      await apiClient.post("/account/favorites/", { user_id: userId });
      fetchFavorites();
      setShowUserCards(false);
    } catch (error) {
      console.log(error);
    }
  };

  const EmptyState = ({ title, description, icon: Icon }) => (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-slate-200 bg-white/60 px-6 py-12 text-center text-sm text-slate-500">
      <Icon className="h-10 w-10 text-brand/60" />
      <p className="text-base font-semibold text-charcoal">{title}</p>
      <p>{description}</p>
    </div>
  );

  return (
    <div className="min-h-full px-2 py-6 sm:px-4 lg:px-0">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="flex flex-col gap-6 rounded-3xl bg-white/70 p-8 shadow-soft backdrop-blur-xl md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
              Favorites hub
            </div>
            <h1 className="text-3xl font-semibold text-charcoal">
              Keep track of the people who brighten your feed
            </h1>
            <p className="text-sm text-slate-600">
              Curate your circle by favoriting profiles you’d love to get to
              know better and see who’s already interested in you.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <button
              className="brand-pill w-full justify-center px-5 py-3 text-sm md:w-auto"
              onClick={handleAddFavorite}
              type="button"
            >
              <PiPlusCircleBold className="mr-2 h-5 w-5" />
              Discover new favorites
            </button>
            <p className="text-xs text-slate-400">
              {favorites.length} saved · {addedBy.length} admirers
            </p>
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="glass-card space-y-6 p-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                  <PiHeartStraightBold className="h-4 w-4" />
                  My favorites
                </div>
                <h2 className="mt-3 text-2xl font-semibold text-charcoal">
                  Profiles I’m following closely
                </h2>
              </div>
              <span className="text-sm font-semibold text-brand">
                {favorites.length}
              </span>
            </div>

            {favorites.length > 0 ? (
              <div className="space-y-4">
                {favorites.map((favorite) => {
                  const profile = favorite.favorite_user;
                  return (
                    <div
                      key={favorite.id}
                      className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/70 px-4 py-3 shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={profile?.profile_picture}
                          alt={profile?.username}
                          className="h-12 w-12 rounded-2xl object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-charcoal">
                            {profile?.username}
                          </p>
                          <p className="text-xs text-slate-500">
                            {profile?.university_display}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-brand">
                        favorite
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No favorites yet"
                description="Start adding profiles that you’d like to connect with later."
                icon={PiSparkleBold}
              />
            )}
          </div>

          <div className="glass-card space-y-6 p-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                  <PiUsersThreeBold className="h-4 w-4" />
                  Admirers
                </div>
                <h2 className="mt-3 text-2xl font-semibold text-charcoal">
                  They’ve added you as a favorite
                </h2>
              </div>
              <span className="text-sm font-semibold text-brand">
                {addedBy.length}
              </span>
            </div>

            {addedBy.length > 0 ? (
              <div className="space-y-4">
                {addedBy.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/70 px-4 py-3 shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={user.profile_picture}
                        alt={user.username}
                        className="h-12 w-12 rounded-2xl object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-charcoal">
                          {user.username}
                        </p>
                        <p className="text-xs text-slate-500">
                          {user.university_display}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      admired you
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No admirers yet"
                description="Keep engaging with the community — your admirers will show up here."
                icon={PiUsersThreeBold}
              />
            )}
          </div>
        </div>

        {showUserCards && (
          <div className="glass-card space-y-8 p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-charcoal">
                Suggested favorites for you
              </h2>
              <button
                onClick={() => setShowUserCards(false)}
                className="text-sm font-medium text-brand"
                type="button"
              >
                Close
              </button>
            </div>

            {users.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {users.map((user) => {
                  const profile = user.user_info ?? {};
                  return (
                    <div
                      key={user.id}
                      className="flex flex-col rounded-3xl border border-white/60 bg-white/70 p-6 shadow-soft"
                    >
                      <img
                        src={profile.profile_picture || user.photos?.[0]}
                        alt={profile.username}
                        className="h-40 w-full rounded-2xl object-cover"
                      />
                      <div className="mt-4 space-y-1">
                        <p className="text-base font-semibold text-charcoal">
                          {profile.username || "New match"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {profile.university_display || "University withheld"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {user.age ? `${user.age} yrs` : "Age unknown"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddFromSuggestions(profile.id)}
                        className="brand-pill mt-4 justify-center px-4 py-2 text-sm disabled:opacity-60"
                        disabled={!profile.id}
                      >
                        Add to favorites
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No suggested profiles yet"
                description="Once you interact more, we’ll recommend profiles aligned with your taste."
                icon={PiSparkleBold}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
