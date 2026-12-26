import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";
import { PageHeader } from "../../components/ui/PageHeader";
import { Ic } from "../../components/ui/Icons";

function displayName(entry) {
  // Slim public shape: { id, name, total_points }. Legacy shape nested the
  // full user under user_details — support both during the transition.
  if (entry?.name) return entry.name;
  const details = entry?.user_details || {};
  return details.first_name || "Eco user";
}

function entryId(entry) {
  return entry?.id ?? entry?.user_details?.id;
}

export function Leaderboard({ user }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authApiClient
      .get("rewards/leaderboard/")
      .then((res) => setLeaderboard(asList(res.data)))
      .catch((err) => console.error("Failed to fetch leaderboard data:", err))
      .finally(() => setLoading(false));
  }, []);

  const podiumOrder = [1, 0, 2].filter((i) => leaderboard[i]);

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-7">
      <PageHeader title="Leaderboard" subtitle="Your global eco-warrior ranking." />

      {loading ? (
        <div className="card p-10 text-center text-sm text-muted" role="status">
          Loading leaderboard…
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="card p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-primary dark:text-accent">
            <Ic n="trophy" s={22} />
          </span>
          <p className="mt-3 text-sm text-muted">
            No rankings yet — complete a pickup to earn your first Green Points.
          </p>
        </div>
      ) : (
        <>
          {/* Podium */}
          <section className="card mb-4 p-5 sm:p-6" aria-label="Top three">
            <div className="flex items-end justify-center gap-4 sm:gap-8">
              {podiumOrder.map((rankIndex) => {
                const entry = leaderboard[rankIndex];
                const first = rankIndex === 0;
                const name = displayName(entry);
                const height = first ? "h-20" : rankIndex === 1 ? "h-14" : "h-11";
                return (
                  <div key={entryId(entry) ?? rankIndex} className="flex w-20 flex-col items-center gap-1.5 sm:w-24">
                    {first && (
                      <span className="text-primary dark:text-accent" aria-hidden="true">
                        <Ic n="trophy" s={20} />
                      </span>
                    )}
                    <span
                      className={`flex items-center justify-center rounded-full font-bold ${
                        first
                          ? "h-13 w-13 bg-gradient-to-br from-accent to-primary text-lg text-white"
                          : "h-11 w-11 bg-soft text-sm text-ink"
                      }`}
                    >
                      {name[0]?.toUpperCase()}
                    </span>
                    <span className="w-full truncate text-center text-xs font-semibold text-ink">{name}</span>
                    <span className="text-xs font-bold text-primary dark:text-accent">
                      {(entry.total_points ?? 0).toLocaleString()} pts
                    </span>
                    <span
                      className={`flex w-14 items-end justify-center rounded-t-lg border pb-2 text-base sm:w-16 ${height} ${
                        first ? "border-accent/40 bg-accent-soft" : "border-line bg-soft"
                      }`}
                      aria-label={`Rank ${rankIndex + 1}`}
                    >
                      {["🥇", "🥈", "🥉"][rankIndex]}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Full ranking */}
          <section className="card overflow-hidden" aria-label="All rankings">
            <ul className="divide-y divide-line">
              {leaderboard.map((entry, i) => {
                const isMe = entryId(entry) === user?.id;
                const name = displayName(entry);
                return (
                  <motion.li
                    key={entryId(entry) ?? i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i, 10) * 0.04, duration: 0.3, ease: "easeOut" }}
                    className={`flex items-center gap-3 px-4 py-3 sm:px-5 ${isMe ? "bg-accent-soft/60" : ""}`}
                  >
                    <span className="w-8 shrink-0 text-sm font-bold text-muted">
                      {i < 3 ? ["🥇", "🥈", "🥉"][i] : `#${i + 1}`}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                        isMe
                          ? "bg-gradient-to-br from-accent to-primary text-white"
                          : "bg-soft text-ink"
                      }`}
                    >
                      {name[0]?.toUpperCase()}
                    </span>
                    <span
                      className={`min-w-0 flex-1 truncate text-sm font-medium ${
                        isMe ? "text-primary dark:text-accent" : "text-ink"
                      }`}
                    >
                      {name}
                      {isMe && " (you)"}
                    </span>
                    <span className="shrink-0 text-sm font-bold text-primary tabular-nums dark:text-accent">
                      {(entry.total_points ?? 0).toLocaleString()}
                      <span className="ml-1 text-xs font-medium text-muted">pts</span>
                    </span>
                  </motion.li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
