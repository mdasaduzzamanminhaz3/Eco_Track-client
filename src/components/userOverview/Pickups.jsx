import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";
import Pill from "../../pages/dashboard/Pill";
import { SkeletonRows } from "../ui/Skeleton";
import { Ic } from "../ui/Icons";
import { formatSchedule } from "../../services/schedule-utils";

const PAGE_SIZE = 4;

const Pickups = () => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const [notice, setNotice] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    authApiClient
      .get("pickups/")
      .then((res) => active && setPickups(asList(res.data)))
      .catch(() => active && setLoadFailed(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reloadKey]);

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

  const handleDelete = async (pickupId) => {
    setDeletingId(pickupId);
    setCancelError("");
    setNotice("");
    try {
      await authApiClient.delete(`pickups/${pickupId}/`);
      setPickups((prev) => prev.filter((p) => p.id !== pickupId));
      setConfirmDeleteId(null);
      setNotice("Cancelled pickup deleted.");
    } catch (err) {
      setCancelError(
        err.response?.data?.detail ||
          err.response?.data?.error ||
          "Could not delete this pickup. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const displayed = pickups.slice(0, visibleCount);
  const hasMore = visibleCount < pickups.length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.26, duration: 0.35, ease: "easeOut" }}
      className="card min-w-0 overflow-hidden p-5"
      aria-label="Recent pickup requests"
    >
      <h3 className="mb-2 text-[17px] font-bold text-ink">Recent pickups</h3>
      {cancelError && (
        <div className="alert-error mb-3" role="alert">
          {cancelError}
        </div>
      )}
      {notice && (
        <div
          className="mb-3 flex items-center gap-2 rounded-md border border-line bg-success-soft px-4 py-3 text-sm font-medium text-ink"
          role="status"
        >
          <Ic n="check" s={16} /> {notice}
        </div>
      )}

      {loading ? (
        <SkeletonRows rows={4} label="Loading your pickups" />
      ) : loadFailed ? (
        <div className="py-6 text-center">
          <p className="text-sm text-muted" role="alert">
            Could not load your pickups. Check your connection.
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadFailed(false);
              setReloadKey((k) => k + 1);
            }}
            className="btn-outline mt-3 px-4"
          >
            Try again
          </button>
        </div>
      ) : displayed.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">
          No pickup requests yet. Create your first one from “New pickup”.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {displayed.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3">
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
                <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-muted">
                  <Ic n="clock" s={12} /> {formatSchedule(p)}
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
                        className="flex min-h-11 cursor-pointer items-center px-2 text-[13px] font-bold text-danger hover:underline disabled:opacity-60"
                      >
                        {cancellingId === p.id ? "Cancelling…" : "Confirm cancel"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="flex min-h-11 cursor-pointer items-center px-2 text-[13px] font-semibold text-muted hover:underline"
                      >
                        Keep
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(p.id)}
                      className="flex min-h-11 cursor-pointer items-center px-2 text-[13px] font-semibold text-muted hover:text-danger hover:underline"
                    >
                      Cancel
                    </button>
                  ))}
                {p.status === "CANCELLED" &&
                  (confirmDeleteId === p.id ? (
                    <>
                      <button
                        type="button"
                        disabled={deletingId === p.id}
                        onClick={() => handleDelete(p.id)}
                        className="flex min-h-11 cursor-pointer items-center px-2 text-[13px] font-bold text-danger hover:underline disabled:opacity-60"
                      >
                        {deletingId === p.id ? "Deleting…" : "Confirm delete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="flex min-h-11 cursor-pointer items-center px-2 text-[13px] font-semibold text-muted hover:underline"
                      >
                        Keep
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(p.id)}
                      aria-label={`Delete cancelled pickup ${p.category_detail?.name || ""}`.trim()}
                      className="flex min-h-11 cursor-pointer items-center px-2 text-[13px] font-semibold text-muted hover:text-danger hover:underline"
                    >
                      Delete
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
              className="cursor-pointer text-[13px] font-semibold text-primary underline underline-offset-4 hover:text-accent"
            >
              View more
            </button>
          )}
          {visibleCount > PAGE_SIZE && (
            <button
              type="button"
              onClick={() => setVisibleCount(PAGE_SIZE)}
              className="cursor-pointer text-[13px] font-semibold text-primary underline underline-offset-4 hover:text-accent"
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
