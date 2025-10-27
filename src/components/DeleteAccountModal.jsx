import React, { useState } from "react";
import { toast } from "react-toastify";
import { PiWarningDiamondBold } from "react-icons/pi";
import { apiClient, clearAuthTokens } from "../utils/api";

function DeleteAccountModal({ showModal, onClose }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);
  };

  const handleDeleteAccount = () => {
    // Send a request to your Django backend to delete the account
    apiClient
      .post("/account/auth/delete-account/", { password })
      .then((response) => {
        // Account deleted successfully
        toast(response?.data?.message || "Account deleted successfully.");
        clearAuthTokens();
        window.localStorage.removeItem("flirts.currentUser");
        window.location.href = "/";
      })
      .catch((error) => {
        // Error occurred during account deletion
        const message =
          error?.response?.data?.error ||
          error?.response?.data?.message ||
          "Incorrect password. Please try again.";
        toast(message);
        setError(message);
        console.log(error);
      });
  };

  if (!showModal) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur">
      <div className="glass-card w-full max-w-lg space-y-6 p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
            <PiWarningDiamondBold className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-charcoal">
              Confirm account deletion
            </h2>
            <p className="text-sm text-slate-500">
              This action is permanent. All messages, favorites, and profile
              data will be removed.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
          <p>
            To protect your data, we need your password to confirm this action.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="delete-password"
            className="text-sm font-semibold text-slate-600"
          >
            Password
          </label>
          <input
            id="delete-password"
            type="password"
            value={password}
            onChange={handlePasswordChange}
            placeholder="Enter your password"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
          />
          {error && (
            <p className="text-xs font-medium text-red-500">{error}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            className="brand-outline-btn px-5 py-2 text-sm"
            onClick={onClose}
          >
            Keep my account
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full bg-red-500 px-5 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-red-600"
            onClick={handleDeleteAccount}
          >
            Permanently delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteAccountModal;
