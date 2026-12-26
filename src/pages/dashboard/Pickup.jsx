import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ic } from "../../components/ui/Icons";
import { PageHeader } from "../../components/ui/PageHeader";
import authApiClient from "../../services/auth-api-client";
import { asList, dedupeCategories } from "../../services/api-utils";
import { CategoryIcon } from "../../components/ui/Visuals";
import { SkeletonBlock, SkeletonRegion } from "../../components/ui/Skeleton";

const STEPS = ["Category", "Details", "Location", "Review"];

export function Pickup({ setPage }) {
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

  const [categoriesFailed, setCategoriesFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    authApiClient
      .get("/waste-categories/")
      .then((res) => active && setCategories(dedupeCategories(asList(res.data))))
      .catch(() => active && setCategoriesFailed(true))
      .finally(() => active && setLoadingCategories(false));
    return () => {
      active = false;
    };
  }, [reloadKey]);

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
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-md border border-line bg-success-soft text-success">
            <Ic n="check" s={26} />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-ink">Pickup booked</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">A verified recycler can now accept this job. You will get a notification, then you can chat about timing.</p>
          <div className="mt-6 grid gap-2.5">
            {setPage && (
              <button
                type="button"
                onClick={() => setPage("overview")}
                className="btn-primary w-full"
              >
                Back to overview
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setDone(false);
                setStep(1);
                setCat("");
                setFormData({ weight: "", notes: "", location: "", lat: "", lng: "" });
              }}
              className="btn-outline w-full"
            >
              New request
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-7">
      <PageHeader eyebrow="Household account" title="New pickup" subtitle="Category, weight, address. Points are paid on the actual weight at your door." />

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
                    className={`num flex h-9 w-9 items-center justify-center rounded-md border text-[13px] font-semibold ${
                      state === "done"
                        ? "border-primary bg-primary text-on-primary"
                        : state === "current"
                          ? "border-accent bg-accent text-white"
                          : "border-line bg-surface text-muted"
                    }`}
                  >
                    {state === "done" ? <Ic n="check" s={14} /> : n}
                  </span>
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      state === "current" ? "font-semibold text-ink" : "text-muted"
                    }`}
                  >
                    {name}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <span
                    className={`mx-2 mt-[18px] h-0.5 flex-1 transition-colors duration-500 ${step > n ? "bg-accent" : "bg-line"}`}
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
              <h3 className="mb-4 text-[17px] font-bold text-ink">What are you recycling?</h3>
              {loadingCategories ? (
                <SkeletonRegion
                  label="Loading categories"
                  className="mb-5 grid grid-cols-2 gap-3 min-[420px]:grid-cols-3"
                >
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="border border-line p-4">
                      <SkeletonBlock className="mx-auto h-8 w-8" />
                      <SkeletonBlock className="mx-auto mt-3 h-3.5 w-16" />
                      <SkeletonBlock className="mx-auto mt-1.5 h-3 w-20" />
                    </div>
                  ))}
                </SkeletonRegion>
              ) : categoriesFailed ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-muted" role="alert">
                    Could not load categories. Check your connection.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoadingCategories(true);
                      setCategoriesFailed(false);
                      setReloadKey((k) => k + 1);
                    }}
                    className="btn-outline mt-3 px-4"
                  >
                    Try again
                  </button>
                </div>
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
                        className={`min-h-24 cursor-pointer rounded-md border p-4 text-center transition-colors ${
                          selected
                            ? "border-accent bg-accent-soft"
                            : "border-line bg-surface hover:border-ink/40"
                        }`}
                      >
                        <span className={`flex justify-center ${selected ? "text-accent" : "text-primary"}`}>
                          <CategoryIcon name={item.name} size={30} />
                        </span>
                        <span
                          className={`mt-2 block text-[13px] font-semibold ${
                            selected ? "text-ink" : "text-muted"
                          }`}
                        >
                          {item.name}
                        </span>
                        <span className="num mt-0.5 block text-[11px] text-muted">
                          {item.points_multiplier} pts/kg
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
                  aria-invalid={
                    formData.weight !== "" &&
                    !(parseFloat(formData.weight) > 0 && parseFloat(formData.weight) <= 1000)
                  }
                />
                {formData.weight !== "" &&
                  !(parseFloat(formData.weight) > 0 && parseFloat(formData.weight) <= 1000) && (
                    <span className="field-error" role="alert">
                      Enter a weight between 0.1 and 1000 kg.
                    </span>
                  )}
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
                  disabled={!(parseFloat(formData.weight) > 0 && parseFloat(formData.weight) <= 1000)}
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
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-line bg-soft px-4 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink/40 disabled:opacity-60"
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
              <p className="mt-4 flex items-center gap-2 rounded-md border border-line bg-soft px-4 py-3 text-sm font-medium text-ink">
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
