import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";
import Pill from "../../pages/dashboard/Pill";

const PAGE_SIZE = 4;

const Pickups = () => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    authApiClient
      .get("pickups/")
      .then((res) => setPickups(asList(res.data)))
      .catch((err) => console.error("Failed to fetch pickups:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (pickupId) => {
    setCancellingId(pickupId);
    setCancelError("");
    try {
      const res = await authApiClient.post(`pickups/${pickupId}/cancel/`);
      setPickups((prev) =>
        prev.map((p) => (p.id === pickupId ? { ...p, status: res.data?.status || "CANCELLED" } : p)),
      );
      setConfirmId(null);
    } catch (err) {
      setCancelError(err.response?.data?.error || "Could not cancel this pickup.");
    } finally {
      setCancellingId(null);
    }
  };

  const displayed = pickups.slice(0, visibleCount);
  const hasMore = visibleCount < pickups.length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.26, duration: 0.35, ease: "easeOut" }}
      className="card p-5"
      aria-label="Recent pickup requests"
    >
      <h3 className="mb-2 font-semibold text-ink">Recent pickup requests</h3>
      {cancelError && (
        <div className="alert-error mb-3" role="alert">
          {cancelError}
        </div>
      )}

      {loading ? (
        <p className="py-6 text-center text-sm text-muted" role="status">
          Loading pickups…
        </p>
      ) : displayed.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">
          No pickup requests yet. Create your first one from “New pickup”.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {displayed.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {p.category_detail?.name || "General waste"}
                  {p.estimated_weight ? (
                    <span className="font-normal text-muted"> · {p.estimated_weight} kg</span>
                  ) : null}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {p.notes || p.pickup_address || "Awaiting a recycler"}
                </p>
              </div>
              <span className="flex shrink-0 items-center gap-2">
                <Pill s={p.status} />
                {(p.status === "PENDING" || p.status === "ACCEPTED") &&
                  (confirmId === p.id ? (
                    <>
                      <button
                        type="button"
                        disabled={cancellingId === p.id}
                        onClick={() => handleCancel(p.id)}
                        className="cursor-pointer text-[12px] font-bold text-red-600 hover:underline disabled:opacity-60 dark:text-red-400"
                      >
                        {cancellingId === p.id ? "Cancelling…" : "Confirm cancel"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="cursor-pointer text-[12px] font-semibold text-muted hover:underline"
                      >
                        Keep
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(p.id)}
                      className="cursor-pointer text-[12px] font-semibold text-muted hover:text-red-600 hover:underline dark:hover:text-red-400"
                    >
                      Cancel
                    </button>
                  ))}
              </span>
            </li>
          ))}
        </ul>
      )}

      {(hasMore || visibleCount > PAGE_SIZE) && (
        <div className="mt-2 flex gap-4">
          {hasMore && (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="cursor-pointer text-[13px] font-semibold text-primary hover:underline dark:text-accent"
            >
              View more
            </button>
          )}
          {visibleCount > PAGE_SIZE && (
            <button
              type="button"
              onClick={() => setVisibleCount(PAGE_SIZE)}
              className="cursor-pointer text-[13px] font-semibold text-primary hover:underline dark:text-accent"
            >
              Show less
            </button>
          )}
        </div>
      )}
    </motion.section>
  );
};

export default Pickups;
