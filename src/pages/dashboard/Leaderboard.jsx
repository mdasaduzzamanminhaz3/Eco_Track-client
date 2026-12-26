import { useEffect, useState } from "react";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";
import { PageHeader } from "../../components/ui/PageHeader";
import { SkeletonRows } from "../../components/ui/Skeleton";

function displayName(entry) {
  if (entry?.name) return entry.name;
  const details = entry?.user_details || {};
  return details.first_name || "EcoTrack user";
}

function entryId(entry) {
  return entry?.id ?? entry?.user_details?.id;
}

export function Leaderboard({ user }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    authApiClient
      .get("rewards/leaderboard/")
      .then((res) => setLeaderboard(asList(res.data)))
      .catch((err) => {
        console.error("Failed to fetch leaderboard data:", err);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-7">
      <PageHeader
        eyebrow="Points ranking"
        title="Leaderboard"
        subtitle="Ranked by total points from collected pickups."
      />

      {loading ? (
        <SkeletonRows rows={8} label="Loading leaderboard" />
      ) : failed ? (
        <p className="border border-line bg-surface px-4 py-5 text-sm text-muted" role="alert">
          Could not load the leaderboard. Check your connection and refresh.
        </p>
      ) : leaderboard.length === 0 ? (
        <p className="border border-line bg-surface px-4 py-5 text-sm text-muted">
          No points on the board yet. Complete a pickup to earn your first points.
        </p>
      ) : (
        <section aria-label="All rankings" className="ledger bg-surface px-4 sm:px-5">
          <div className="flex items-center gap-4 py-2.5 font-mono text-[10px] tracking-[0.12em] text-muted uppercase">
            <span className="w-10">Rank</span>
            <span className="flex-1">Name</span>
            <span className="hidden sm:block">CO₂ avoided</span>
            <span className="w-20 text-right">Points</span>
          </div>
          {leaderboard.map((entry, i) => {
            const isMe = entryId(entry) === user?.id;
            const rank = entry.rank ?? i + 1;
            return (
              <div
                key={entryId(entry) ?? i}
                className={`flex min-h-14 items-center gap-4 py-2.5 ${isMe ? "-mx-4 bg-accent-soft px-4 sm:-mx-5 sm:px-5" : ""}`}
              >
                <span
                  className={`num w-10 text-lg font-semibold ${rank === 1 ? "text-accent" : "text-muted"}`}
                >
                  {String(rank).padStart(2, "0")}
                </span>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-display text-[13px] font-extrabold ${
                    isMe ? "bg-accent text-white" : "border border-line bg-soft text-ink"
                  }`}
                  aria-hidden="true"
                >
                  {displayName(entry)[0]?.toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-ink">
                  {displayName(entry)}
                  {isMe && <span className="ml-2 badge">You</span>}
                </span>
                <span className="num hidden text-sm text-muted sm:block">
                  {Number(entry.total_carbon_saved || 0).toFixed(1)} kg
                </span>
                <span className="num w-20 text-right text-[15px] font-semibold text-ink">
                  {(entry.total_points ?? 0).toLocaleString()}
                </span>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
