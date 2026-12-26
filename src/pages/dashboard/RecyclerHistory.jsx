import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";
import AreaChart from "../../components/charts/AreaChart";
import { PageHeader } from "../../components/ui/PageHeader";
import { Ic } from "../../components/ui/Icons";
import Pill from "./Pill";
import { SkeletonRows, SkeletonStats } from "../../components/ui/Skeleton";
import { formatSchedule } from "../../services/schedule-utils";

export function RecyclerHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collectingId, setCollectingId] = useState(null);
  const [weightInput, setWeightInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadHistory = useCallback(
    () =>
      authApiClient
        .get("pickups/?dashboard=true")
        .then((res) => asList(res.data)),
    [],
  );

  const refreshHistory = useCallback(async () => {
    try {
      setHistory(await loadHistory());
    } catch (err) {
      console.error("Error fetching history:", err);
      setNotice({ type: "error", message: "Failed to load your collection history." });
    } finally {
      setLoading(false);
    }
  }, [loadHistory]);

  useEffect(() => {
    let active = true;
    loadHistory()
      .then((data) => {
        if (active) {
          setHistory(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error fetching history:", err);
        if (active) {
          setNotice({ type: "error", message: "Failed to load your collection history." });
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [loadHistory]);

  const accepted = useMemo(() => history.filter((j) => j.status === "ACCEPTED"), [history]);
  const pending = useMemo(() => history.filter((j) => j.status === "PENDING"), [history]);
  const collected = useMemo(() => history.filter((j) => j.status === "COLLECTED"), [history]);

  const totalWeight = useMemo(
    () => collected.reduce((acc, curr) => acc + (parseFloat(curr.actual_weight) || 0), 0),
    [collected],
  );

  const categoryStats = useMemo(
    () =>
      collected.reduce((acc, curr) => {
        const cat = curr.category_detail?.name || "Other";
        acc[cat] = (acc[cat] || 0) + (parseFloat(curr.actual_weight) || 0);
        return acc;
      }, {}),
    [collected],
  );

  const chartData = useMemo(
    () => collected.map((h) => parseFloat(h.actual_weight) || 0),
    [collected],
  );
  const chartLabels = useMemo(
    () =>
      collected.map((h) =>
        new Date(h.updated_at).toLocaleDateString("en-US", { day: "numeric", month: "short" }),
      ),
    [collected],
  );

  const handleCollect = async (id) => {
    if (!weightInput || parseFloat(weightInput) <= 0) {
      setNotice({ type: "error", message: "Please enter a valid weight." });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      await authApiClient.post(`pickups/${id}/complete/`, {
        actual_weight: parseFloat(weightInput),
      });
      setCollectingId(null);
      setWeightInput("");
      setNotice({ type: "success", message: "Collection recorded. Green Points updated." });
      await refreshHistory();
    } catch (err) {
      console.error(err);
      setNotice({
        type: "error",
        message: err.response?.data?.error || "Failed to update status.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleViewLocation = (lat, lng) => {
    if (!lat || !lng) {
      setNotice({ type: "error", message: "Location coordinates are not available for this request." });
      return;
    }
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, "_blank", "noopener");
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-7">
        <PageHeader
          eyebrow="Recycler account"
          title="History"
          subtitle="Your accepted jobs and collected weight."
        />
        <SkeletonStats cells={4} label="Loading your history numbers" />
        <div className="mt-6">
          <SkeletonRows rows={5} label="Loading your jobs" />
        </div>
      </div>
    );
  }

  const summary = [
    { l: "Accepted", v: accepted.length, cls: "text-ink" },
    { l: "Pending", v: pending.length, cls: "text-amber" },
    { l: "Collected", v: collected.length, cls: "text-success" },
  ];

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-7">
      <PageHeader eyebrow="Recycler account" title="History" subtitle="Your accepted jobs and collected weight." />

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={
            notice.type === "error"
              ? "alert-error mb-4"
              : "mb-4 flex items-center gap-2 rounded-md border border-line bg-success-soft px-4 py-3 text-sm font-medium text-ink"
          }
        >
          {notice.type === "success" && <Ic n="check" s={16} />}
          {notice.message}
        </div>
      )}

      <div className="mb-4 grid grid-cols-3 border border-line bg-surface">
        {summary.map((item, i) => (
          <div key={item.l} className={`min-w-0 p-3 sm:p-5 ${i < 2 ? "border-r border-line" : ""}`}>
            <p className="font-mono text-[10px] font-medium tracking-[0.1em] text-muted uppercase">
              {item.l}
            </p>
            <p className={`num mt-1.5 truncate text-xl leading-none font-semibold sm:text-[26px] ${item.cls}`}>
              {item.v}
            </p>
          </div>
        ))}
      </div>

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        {chartData.length > 0 && (
          <section className="card min-w-0 p-5" aria-label="Collection trend">
            <h3 className="mb-4 text-[17px] font-bold text-ink">
              Collection trend{" "}
              <span className="text-sm font-medium text-muted">({totalWeight.toFixed(1)} kg total)</span>
            </h3>
            <AreaChart data={chartData} labels={chartLabels} />
          </section>
        )}

        <section className="card p-5" aria-label="Category distribution">
          <h3 className="text-[17px] font-bold text-ink">Collected by category</h3>
          {Object.keys(categoryStats).length === 0 ? (
            <p className="mt-4 text-sm text-muted">No collected data available yet.</p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {Object.entries(categoryStats).map(([cat, weight]) => {
                const percentage = totalWeight > 0 ? (weight / totalWeight) * 100 : 0;
                return (
                  <div key={cat}>
                    <div className="mb-1 flex justify-between text-[13px]">
                      <span className="text-ink">{cat}</span>
                      <span className="num font-semibold text-ink">{weight.toFixed(1)} kg</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-[2px] bg-soft">
                      <motion.div
                        className="h-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section aria-label="Active requests">
        <h3 className="mb-3 text-[17px] font-bold text-ink">Accepted — to collect</h3>
        {accepted.length === 0 ? (
          <div className="card p-6 text-center text-sm text-muted">
            No active accepted pickups. Accept a job from Collection jobs to get started.
          </div>
        ) : (
          <ul className="space-y-3">
            {accepted.map((job) => (
              <li key={job.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                    {job.category_detail?.name || "Unassigned"}
                    <Pill s={job.status} />
                  </p>
                  <p className="mt-1 flex items-start gap-1.5 text-[13px] text-muted">
                    <span className="mt-0.5 shrink-0">
                      <Ic n="location" s={13} />
                    </span>
                    <span className="break-words">{job.pickup_address || "No address provided"}</span>
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                    <Ic n="clock" s={13} /> {formatSchedule(job)}
                  </p>
                  {job.notes && (
                    <p className="mt-1 text-[13px] break-words text-muted">
                      Notes: {job.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleViewLocation(job.latitude, job.longitude)}
                    className="btn-outline px-3.5 py-2 text-[13px]"
                  >
                    <Ic n="map" s={15} /> Location
                  </button>

                  {collectingId === job.id ? (
                    <>
                      <label className="sr-only" htmlFor={`weight-${job.id}`}>
                        Actual weight in kilograms
                      </label>
                      <input
                        id={`weight-${job.id}`}
                        type="number"
                        step="0.1"
                        min="0"
                        inputMode="decimal"
                        placeholder="kg"
                        autoFocus
                        className="input w-24 px-3 py-2"
                        value={weightInput}
                        onChange={(e) => setWeightInput(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => handleCollect(job.id)}
                        disabled={saving}
                        className="btn-primary px-4 py-2 text-[13px]"
                      >
                        {saving ? "Saving…" : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCollectingId(null);
                          setWeightInput("");
                        }}
                        className="btn-ghost px-3 py-2 text-[13px]"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCollectingId(job.id)}
                      className="btn-primary px-4 py-2 text-[13px]"
                    >
                      Collect
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
