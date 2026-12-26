import { useCallback, useEffect, useState } from "react";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";
import { PageHeader } from "../../components/ui/PageHeader";
import { Ic } from "../../components/ui/Icons";

const formatRelativeTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((Date.now() - date) / 1000);
  if (diffInSeconds < 60) return "Just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} mins ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return "Yesterday";
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short" });
};

const customerNameOf = (job) =>
  job.user?.first_name
    ? `${job.user.first_name} ${job.user.last_name || ""}`.trim()
    : "Eco customer";

const RecyclerOverview = ({ user }) => {
  const isUnverified =
    user?.role?.toUpperCase() === "RECYCLER" && !user?.is_verified_recycler;
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(!isUnverified);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [acceptingId, setAcceptingId] = useState(null);

  const loadJobs = useCallback(
    () =>
      authApiClient
        .get("pickups/")
        .then((res) => asList(res.data)),
    [],
  );

  const refreshJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRequests(await loadJobs());
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError("Failed to fetch pickup requests.");
    } finally {
      setLoading(false);
    }
  }, [loadJobs]);

  useEffect(() => {
    if (isUnverified) return undefined;
    let active = true;
    loadJobs()
      .then((data) => {
        if (active) {
          setRequests(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error fetching jobs:", err);
        if (active) {
          setError("Failed to fetch pickup requests.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [loadJobs, isUnverified]);

  const handleAcceptJob = async (jobId) => {
    setAcceptingId(jobId);
    setNotice(null);
    try {
      await authApiClient.post(`pickups/${jobId}/accept/`);
      setNotice({ type: "success", message: "Job accepted successfully." });
      await refreshJobs();
    } catch (err) {
      console.error("Accept error:", err);
      setNotice({
        type: "error",
        message: err.response?.data?.error || "Failed to accept the job.",
      });
    } finally {
      setAcceptingId(null);
    }
  };

  const pendingJobs = requests.filter((job) => job.status?.toUpperCase() === "PENDING");

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-7">
      <PageHeader
        title="Collection jobs"
        subtitle="Manage and view available waste pickup requests."
      />

      {isUnverified && (
        <div className="card mb-4 p-6 text-center" role="status">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-primary dark:text-accent">
            <Ic n="shield" s={22} />
          </span>
          <h2 className="mt-3 font-bold text-ink">Recycler approval pending</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">
            Your recycler account is waiting for admin approval. Once approved,
            available pickup jobs will appear here and you can start accepting
            collections. No action is needed from you right now.
          </p>
        </div>
      )}

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={
            notice.type === "error"
              ? "alert-error mb-4"
              : "mb-4 flex items-center gap-2 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm font-medium text-primary dark:text-accent"
          }
        >
          {notice.type === "success" && <Ic n="check" s={16} />}
          {notice.message}
        </div>
      )}

      {isUnverified ? null : loading ? (
        <div className="card p-10 text-center text-sm text-muted" role="status">
          Loading pickup requests…
        </div>
      ) : error ? (
        <div className="card p-10 text-center">
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
          <button type="button" onClick={refreshJobs} className="btn-outline mt-4">
            Try again
          </button>
        </div>
      ) : pendingJobs.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-line bg-surface px-6 py-14 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-primary dark:text-accent">
            <Ic n="package" s={22} />
          </span>
          <p className="mt-3 text-sm font-medium text-muted">
            No active pickup requests available right now.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pendingJobs.map((job) => (
            <article key={job.id} className="card flex flex-col p-5 transition-shadow hover:shadow-md">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="rounded-md bg-accent-soft px-2.5 py-1 text-[11px] font-bold tracking-wide text-primary uppercase dark:text-accent">
                  {job.category_detail?.name || "General waste"}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted">
                  <Ic n="clock" s={12} /> {formatRelativeTime(job.created_at)}
                </span>
              </div>

              <h3 className="truncate text-[15px] font-bold text-ink">{customerNameOf(job)}</h3>
              <p className="mt-1.5 flex items-start gap-1.5 text-sm text-muted">
                <span className="mt-0.5 shrink-0">
                  <Ic n="location" s={14} />
                </span>
                <span className="break-words">{job.pickup_address || "No address provided"}</span>
              </p>
              {job.estimated_weight ? (
                <p className="mt-2 text-[13px] font-medium text-ink">
                  Est. weight: {job.estimated_weight} kg
                </p>
              ) : null}

              <div className="min-h-4 flex-1" />
              <div className="flex gap-2 border-t border-line pt-4">
                <span className="flex flex-1 items-center justify-center gap-1.5 px-2 text-center text-[12px] font-medium text-muted">
                  <Ic n="shield" s={13} /> Exact location after acceptance
                </span>
                <button
                  type="button"
                  onClick={() => handleAcceptJob(job.id)}
                  disabled={acceptingId === job.id}
                  className="btn-primary flex-1 px-3 py-2.5 text-[13px]"
                >
                  {acceptingId === job.id ? "Accepting…" : "Accept job"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

    </div>
  );
};

export default RecyclerOverview;
