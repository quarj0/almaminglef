import React, { useState, useEffect } from "react";
import { PiSparkleBold, PiXBold } from "react-icons/pi";

const Passion = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedPassions, setSelectedPassions] = useState([]);
  const [, setSavedPassions] = useState([]);

  // Load saved passions from local storage on component mount
  useEffect(() => {
    const savedPassions = localStorage.getItem("selectedPassions");
    if (savedPassions) {
      setSelectedPassions(JSON.parse(savedPassions));
    }
  }, []);

  // Save selected passions to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem("selectedPassions", JSON.stringify(selectedPassions));
  }, [selectedPassions]);

  const handleShowModal = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleAddPassion = (passion) => {
    if (!selectedPassions.includes(passion)) {
      setSelectedPassions([...selectedPassions, passion]);
    }
  };

  const handleRemovePassion = (passion) => {
    const updatedPassions = selectedPassions.filter((p) => p !== passion);
    setSelectedPassions(updatedPassions);
  };

  const availablePassions = [
    "Passion 1",
    "Passion 2",
    "Passion 3",
    "Passion 4",
    "Passion 5",
    "Passion 6",
    "Passion 7",
    "Passion 8",
    "Passion 9",
    "Passion 10",
    // Add more passions as needed
  ];

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {selectedPassions.map((passion, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-2 text-sm font-medium text-brand"
          >
            {passion}
            <button
              aria-label={`Remove ${passion}`}
              className="rounded-full bg-white/80 p-1 text-brand transition hover:bg-brand hover:text-white"
              onClick={() => handleRemovePassion(passion)}
              type="button"
            >
              <PiXBold className="h-4 w-4" />
            </button>
          </span>
        ))}
      </div>

      <button
        type="button"
        className="brand-pill mt-4 justify-center px-6 py-3"
        onClick={handleShowModal}
      >
        Add Passion
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur">
          <div className="glass-card w-full max-w-xl space-y-6 p-8 shadow-soft">
            <div className="flex items-start justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                  <PiSparkleBold className="h-4 w-4" />
                  Personalize
                </div>
                <h2 className="mt-3 text-2xl font-semibold text-charcoal">
                  Select your passions
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose interests that describe you best. They help surface
                  better matches and spark conversations.
                </p>
              </div>
              <button
                type="button"
                className="rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
                onClick={handleCloseModal}
                aria-label="Close passions modal"
              >
                <PiXBold className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {availablePassions.map((passion, index) => {
                const isSelected = selectedPassions.includes(passion);
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleAddPassion(passion)}
                    className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                      isSelected
                        ? "border-brand bg-brand text-white shadow-soft"
                        : "border-slate-200 bg-white/70 text-slate-600 hover:border-brand hover:text-brand"
                    }`}
                  >
                    {passion}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                className="brand-outline-btn px-6 py-2"
                onClick={handleCloseModal}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Passion;
