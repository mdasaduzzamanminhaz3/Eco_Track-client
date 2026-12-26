import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AreaChart from "../charts/AreaChart";
import Gauge from "../charts/Gauge";
import authApiClient from "../../services/auth-api-client";

const Chart = () => {
  const chartLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    authApiClient
      .get("rewards/my-wallet/")
      .then((res) => setWallet(res.data))
      .catch((err) => console.error("Failed to fetch wallet data:", err));
  }, []);

  const getWeeklyData = () => {
    const weeklyPoints = new Array(7).fill(0);
    if (!wallet || !Array.isArray(wallet.transactions)) return weeklyPoints;
    wallet.transactions.forEach((t) => {
      if (t.created_at && typeof t.points === "number") {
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
    <div className="mb-4 grid gap-4 xl:grid-cols-[1fr_320px]">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.35, ease: "easeOut" }}
        className="card min-w-0 p-5"
        aria-label="Weekly activity"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-ink">Weekly Green Points</h3>
            <p className="mt-0.5 text-xs text-muted">Points earned per day from verified pickups</p>
          </div>
          <span className="shrink-0 rounded-lg bg-soft px-2.5 py-1 text-xs font-medium text-muted">
            This week
          </span>
        </div>
        <AreaChart data={getWeeklyData()} labels={chartLabels} />
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22, duration: 0.35, ease: "easeOut" }}
        className="card flex flex-col p-5"
        aria-label="Sustainability score"
      >
        <h3 className="font-semibold text-ink">Sustainability score</h3>
        <div className="flex flex-1 items-center justify-center py-2">
          <Gauge pct={scorePct} />
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-muted">Next: Forest Guardian</span>
            <span className="font-semibold text-primary dark:text-accent">
              {Math.min(totalPoints, levelTarget)}/{levelTarget}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-soft">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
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
