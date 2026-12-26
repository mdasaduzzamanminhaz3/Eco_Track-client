import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AreaChart from "../charts/AreaChart";
import Gauge from "../charts/Gauge";
import authApiClient from "../../services/auth-api-client";
import { SkeletonRegion } from "../ui/Skeleton";

const Chart = () => {
  const chartLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [wallet, setWallet] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [weekStart] = useState(() => Date.now() - 7 * 24 * 60 * 60 * 1000);

  useEffect(() => {
    authApiClient
      .get("rewards/my-wallet/")
      .then((res) => setWallet(res.data))
      .catch(() => setFailed(true))
      .finally(() => setLoaded(true));
  }, []);

  const getWeeklyData = () => {
    const weeklyPoints = new Array(7).fill(0);
    if (!wallet || !Array.isArray(wallet.transactions)) return weeklyPoints;
    const weekAgo = weekStart;
    wallet.transactions.forEach((t) => {
      if (
        t.created_at &&
        typeof t.points === "number" &&
        t.points > 0 &&
        new Date(t.created_at).getTime() >= weekAgo
      ) {
        const date = new Date(t.created_at);
        let dayIndex = date.getDay();
        dayIndex = dayIndex === 0 ? 6 : dayIndex - 1;
        weeklyPoints[dayIndex] += t.points;
      }
    });
    return weeklyPoints;
  };

  const totalPoints = wallet?.total_points || 0;
  const levelTarget = 1000;
  const scorePct = Math.min(100, (totalPoints / levelTarget) * 100);

  return (
    <div className="mb-4 grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.35, ease: "easeOut" }}
        className="card min-w-0 p-5"
        aria-label="Weekly activity"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[17px] font-bold text-ink">Points by day</h3>
            <p className="mt-0.5 text-xs text-muted">From collected pickups, by weekday</p>
          </div>
          <span className="badge shrink-0">This week</span>
        </div>
        {failed ? (
          <p className="py-10 text-center text-sm text-muted" role="alert">
            Could not load your points activity. Refresh to try again.
          </p>
        ) : loaded ? (
          <AreaChart data={getWeeklyData()} labels={chartLabels} />
        ) : (
          <SkeletonRegion label="Loading points chart" className="flex h-44 items-end gap-3 px-2">
            {[40, 65, 30, 80, 55, 90, 45].map((h, i) => (
              <div key={i} className="skeleton flex-1" style={{ height: `${h}%` }} aria-hidden="true" />
            ))}
          </SkeletonRegion>
        )}
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22, duration: 0.35, ease: "easeOut" }}
        className="card flex min-w-0 flex-col p-5"
        aria-label="Points progress"
      >
        <h3 className="text-[17px] font-bold text-ink">Points progress</h3>
        <div className="flex flex-1 items-center justify-center py-2">
          <Gauge pct={scorePct} />
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-muted">Toward 1,000 lifetime points</span>
            <span className="num font-semibold text-ink">
              {Math.min(totalPoints, levelTarget)}/{levelTarget}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-[2px] bg-soft">
            <motion.div
              className="h-full bg-accent"
              initial={{ width: 0 }}
              animate={{ width: `${scorePct}%` }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
          </div>
        </div>
      </motion.section>
    </div>
  );
};

export default Chart;
