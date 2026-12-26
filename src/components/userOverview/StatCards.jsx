import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";
import { Counter } from "../eco/AnimatedCounter";
import { Ic } from "../ui/Icons";

const StatCards = () => {
  const [wallet, setWallet] = useState(null);
  const [pickups, setPickups] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    authApiClient
      .get("pickups/")
      .then((res) => setPickups(asList(res.data)))
      .catch((err) => console.error("Failed to fetch pickups:", err));
    authApiClient
      .get("rewards/my-wallet/")
      .then((res) => setWallet(res.data))
      .catch((err) => console.error("Failed to fetch wallet data:", err));
    authApiClient
      .get("rewards/leaderboard/")
      .then((res) => setLeaderboard(asList(res.data)))
      .catch((err) => console.error("Failed to fetch leaderboard data:", err));
  }, []);

  const totalVerifiedWaste = pickups.reduce((acc, current) => {
    if (current.status === "COLLECTED" && current.actual_weight !== null) {
      return acc + (parseFloat(current.actual_weight) || 0);
    }
    return acc;
  }, 0);

  const rankIndex = leaderboard.findIndex(
    (entry) => (entry.id ?? entry.user_details?.id) === wallet?.user?.id,
  );
  const myRank = rankIndex >= 0 ? rankIndex + 1 : null;

  const stats = [
    { l: "Verified waste", v: totalVerifiedWaste, suf: " kg", ic: "recycle", dec: 1 },
    { l: "CO₂ saved", v: wallet?.total_carbon_saved || 0, suf: " kg", ic: "leaf", dec: 1 },
    { l: "Total points", v: wallet?.total_points || 0, suf: "", ic: "trophy" },
    { l: "Leaderboard rank", v: myRank, pre: "#", ic: "trend" },
  ];

  return (
    <div className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {stats.map((s, i) => (
        <motion.div
          key={s.l}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06, duration: 0.35, ease: "easeOut" }}
          className="card p-4 sm:p-5"
        >
          <div className="mb-3 flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-muted sm:text-[13px]">{s.l}</span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary dark:text-accent">
              <Ic n={s.ic} s={15} />
            </span>
          </div>
          <p className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            {s.v === null || s.v === undefined ? (
              "—"
            ) : (
              <Counter to={s.v} suffix={s.suf || ""} decimals={s.dec || 0} prefix={s.pre || ""} />
            )}
          </p>
        </motion.div>
      ))}
    </div>
  );
};

export default StatCards;
