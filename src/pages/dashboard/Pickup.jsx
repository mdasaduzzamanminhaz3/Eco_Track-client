import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ic } from "../../components/ui/Icons";
import { PageHeader } from "../../components/ui/PageHeader";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";

const STEPS = ["Category", "Details", "Location", "Review"];

export function Pickup() {
  const [step, setStep] = useState(1);
  const [cat, setCat] = useState("");
  const [done, setDone] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    weight: "",
    notes: "",
    location: "",
    lat: "",
    lng: "",
  });

  useEffect(() => {
    authApiClient
      .get("/waste-categories/")
      .then((res) => setCategories(asList(res.data)))
      .catch((err) => console.error("Error fetching categories:", err))
      .finally(() => setLoadingCategories(false));
  }, []);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({
          ...prev,
          lat: latitude.toString(),
          lng: longitude.toString(),
        }));
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          const data = await response.json();
          setFormData((prev) => ({
            ...prev,
            location:
              data?.display_name ||
              `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
          }));
        } catch (err) {
          console.error("Geocoding error:", err);
          setFormData((prev) => ({
            ...prev,
            location: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
          }));
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setError("Unable to retrieve your location. Please enter the address manually.");
      },
    );
  };

  const handleSubmit = async () => {
    setError("");
    const weight = parseFloat(formData.weight);
    if (!cat || !(weight > 0) || weight > 1000) {
      setError("Please choose a category and a weight between 0 and 1000 kg.");
      return;
    }
    if (!formData.location.trim()) {
      setError("Please add a pickup address, or use your current location.");
      setStep(3);
      return;
    }
    const hasLat = formData.lat !== "";
    const hasLng = formData.lng !== "";
    if (hasLat !== hasLng) {
      setError("Location coordinates are incomplete. Please use current location again or clear them.");
      setStep(3);
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        category: parseInt(cat, 10),
        estimated_weight: weight,
        pickup_address: formData.location.trim(),
        notes: formData.notes.trim(),
        ...(hasLat
          ? {
              latitude: parseFloat(formData.lat).toFixed(6),
              longitude: parseFloat(formData.lng).toFixed(6),
            }
          : {}),
      };
      await authApiClient.post("/pickups/", payload);
      setDone(true);
    } catch (err) {
      console.error("Submission failed:", err.response?.data || err);
      const data = err.response?.data;
      const detail =
        data?.detail ||
        (data && typeof data === "object"
          ? Object.values(data).flat().join(" ")
          : "") ||
        "Failed to submit request. Please check the details and try again.";
      setError(detail);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === cat);
  const estimatedPoints = selectedCategory
    ? (parseFloat(formData.weight) || 0) * (selectedCategory.points_multiplier || 0)
    : 0;

  if (done) {
    return (
      <div className="mx-auto flex max-w-6xl justify-center p-4 pt-14 sm:p-6 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="card w-full max-w-sm p-8 text-center"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-primary dark:text-accent">
            <Ic n="check" s={26} />
          </span>
          <h2 className="mt-4 text-xl font-bold text-ink">Request submitted!</h2>
          <p className="mt-1.5 text-sm text-muted">A recycler near you will accept shortly.</p>
          <button
            type="button"
            onClick={() => {
              setDone(false);
              setStep(1);
              setCat("");
              setFormData({ weight: "", notes: "", location: "", lat: "", lng: "" });
            }}
            className="btn-primary mt-6"
          >
            New request
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-7">
      <PageHeader title="New pickup" subtitle="Schedule a waste collection in a few steps." />

      <div className="max-w-xl">
        {/* Stepper */}
        <ol className="mb-7 flex items-start" aria-label="Pickup request steps">
          {STEPS.map((name, i) => {
            const n = i + 1;
            const state = step > n ? "done" : step === n ? "current" : "todo";
            return (
              <li key={name} className={`flex items-start ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
                <div className="flex flex-col items-center gap-1.5">
                  <span
                    aria-current={state === "current" ? "step" : undefined}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-[13px] font-bold ${
                      state === "done"
                        ? "border-primary bg-primary text-white"
                        : state === "current"
                          ? "border-accent bg-accent-soft text-primary dark:text-accent"
                          : "border-line bg-surface text-muted"
                    }`}
                  >
                    {state === "done" ? <Ic n="check" s={14} c="#fff" /> : n}
                  </span>
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      state === "current" ? "text-primary dark:text-accent" : "text-muted"
                    }`}
                  >
                    {name}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <span
                    className={`mx-2 mt-4 h-0.5 flex-1 rounded ${step > n ? "bg-primary" : "bg-line"}`}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ol>

        {error && (
          <div className="alert-error mb-4" role="alert">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.section
              key="s1"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="card p-5 sm:p-6"
            >
              <h3 className="mb-4 font-semibold text-ink">What are you recycling?</h3>
              {loadingCategories ? (
                <p className="py-8 text-center text-sm text-muted" role="status">
                  Loading categories…
                </p>
              ) : categories.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted">
                  No waste categories available right now.
                </p>
              ) : (
                <div className="mb-5 grid grid-cols-2 gap-3 min-[420px]:grid-cols-3">
                  {categories.map((item) => {
                    const selected = cat === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setCat(item.id)}
                        className={`cursor-pointer rounded-2xl border p-4 text-center transition-colors ${
                          selected
                            ? "border-accent bg-accent-soft"
                            : "border-line bg-surface hover:bg-soft"
                        }`}
                      >
                        <span className="text-xl" aria-hidden="true">
                          {item.icon || "♻️"}
                        </span>
                        <span
                          className={`mt-1.5 block text-[13px] font-medium ${
                            selected ? "text-primary dark:text-accent" : "text-muted"
                          }`}
                        >
                          {item.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              <button
                type="button"
                disabled={!cat}
                onClick={() => setStep(2)}
                className="btn-primary w-full py-3"
              >
                Continue
              </button>
            </motion.section>
          )}

          {step === 2 && (
            <motion.section
              key="s2"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="card space-y-4 p-5 sm:p-6"
            >
              <div>
                <label htmlFor="pickup-weight" className="label">
                  Estimated weight (kg)
                </label>
                <input
                  id="pickup-weight"
                  type="number"
                  min="0"
                  step="0.1"
                  inputMode="decimal"
                  placeholder="e.g. 4.5"
                  className="input"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="pickup-notes" className="label">
                  Notes <span className="font-normal">(optional)</span>
                </label>
                <input
                  id="pickup-notes"
                  type="text"
                  placeholder="Anything the recycler should know?"
                  className="input"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setStep(1)} className="btn-outline flex-1">
                  Back
                </button>
                <button
                  type="button"
                  disabled={!formData.weight}
                  onClick={() => setStep(3)}
                  className="btn-primary flex-1"
                >
                  Continue
                </button>
              </div>
            </motion.section>
          )}

          {step === 3 && (
            <motion.section
              key="s3"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="card space-y-4 p-5 sm:p-6"
            >
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locating}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent-soft px-4 py-3 text-sm font-semibold text-primary transition-opacity disabled:opacity-60 dark:text-accent"
              >
                <Ic n="location" s={16} />
                {locating ? "Finding your location…" : "Use current location"}
              </button>
              <div>
                <label htmlFor="pickup-address" className="label">
                  Pickup address
                </label>
                <p className="mb-2 text-xs text-muted">
                  Your exact address and coordinates are shared with a recycler
                  only after they accept the job.
                </p>
                <input
                  id="pickup-address"
                  type="text"
                  required
                  placeholder="Enter address manually"
                  className="input"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value, lat: "", lng: "" })}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setStep(2)} className="btn-outline flex-1">
                  Back
                </button>
                <button
                  type="button"
                  disabled={!formData.location}
                  onClick={() => setStep(4)}
                  className="btn-primary flex-1"
                >
                  Continue
                </button>
              </div>
            </motion.section>
          )}

          {step === 4 && (
            <motion.section
              key="s4"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="card p-5 sm:p-6"
            >
              <h3 className="mb-2 font-semibold text-ink">Confirm request</h3>
              <dl className="divide-y divide-line">
                {[
                  ["Category", selectedCategory?.name || "N/A"],
                  ["Est. weight (kg)", formData.weight || "0"],
                  ["Location", formData.location || "Location not set"],
                  [
                    "Coordinates",
                    formData.lat ? "Shared after acceptance" : "Not provided",
                  ],
                  ...(formData.notes ? [["Notes", formData.notes]] : []),
                  ["Status", "Pending"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4 py-3">
                    <dt className="shrink-0 text-sm text-muted">{label}</dt>
                    <dd className="text-right text-sm font-medium break-words text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 flex items-center gap-2 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm font-medium text-primary dark:text-accent">
                <Ic n="trophy" s={16} />
                You'll earn approximately +{estimatedPoints.toFixed(0)} Green Points
              </p>
              <div className="mt-5 flex gap-3">
                <button type="button" onClick={() => setStep(3)} className="btn-outline flex-1">
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn-primary flex-1"
                >
                  {submitting ? "Submitting…" : "Submit request"}
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
