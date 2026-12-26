import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Ic } from "../ui/Icons";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";

// Badges unlock from real account activity: completed pickups and
// lifetime Green Points from the wallet.
const BADGES = [
  { name: "Sprout", requirement: "1 pickup", test: (s) => s.collected >= 1 },
  { name: "Recycler", requirement: "100 pts", test: (s) => s.totalPoints >= 100 },
  { name: "Forest", requirement: "500 pts", test: (s) => s.totalPoints >= 500 },
  { name: "Ocean", requirement: "1,000 pts", test: (s) => s.totalPoints >= 1000 },
  { name: "Aurora", requirement: "2,500 pts", test: (s) => s.totalPoints >= 2500 },
  { name: "Titan", requirement: "5,000 pts", test: (s) => s.totalPoints >= 5000 },
];

const AchivementBadge = () => {
  const [stats, setStats] = useState({ collected: 0, totalPoints: 0 });

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      authApiClient.get("rewards/my-wallet/"),
      authApiClient.get("pickups/?status=COLLECTED&page_size=1"),
    ]).then(([walletRes, pickupsRes]) => {
      if (!active) return;
      const wallet = walletRes.status === "fulfilled" ? walletRes.value.data : null;
      const pickupsData = pickupsRes.status === "fulfilled" ? pickupsRes.value.data : null;
      setStats({
        totalPoints: wallet?.total_points || 0,
        collected:
          pickupsData && typeof pickupsData.count === "number"
            ? pickupsData.count
            : asList(pickupsData).length,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.35, ease: "easeOut" }}
      className="card p-5"
      aria-label="Achievement badges"
    >
      <h3 className="mb-4 font-semibold text-ink">Achievement badges</h3>
      <div className="grid grid-cols-3 gap-4">
        {BADGES.map((badge) => {
          const unlocked = badge.test(stats);
          return (
            <div
              key={badge.name}
              className={`flex flex-col items-center gap-1.5 ${unlocked ? "" : "opacity-45"}`}
              title={unlocked ? `${badge.name} unlocked` : `Unlock at ${badge.requirement}`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full border-2 ${
                  unlocked
                    ? "border-accent/50 bg-accent-soft text-primary dark:text-accent"
                    : "border-line bg-soft text-muted"
                }`}
              >
                <Ic n="trophy" s={18} />
              </span>
              <span className={`text-[11px] font-medium ${unlocked ? "text-ink" : "text-muted"}`}>
                {badge.name}
              </span>
              <span className="text-[10px] text-muted">{badge.requirement}</span>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
};

export default AchivementBadge;
