import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";
import { Ic } from "../ui/Icons";
import { SkeletonStats } from "../ui/Skeleton";
import { CountUp } from "../ui/Reveal";

const StatCards = () => {
  const [wallet, setWallet] = useState(null);
  const [pickups, setPickups] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loaded, setLoaded] = useState(0);
  const [failed, setFailed] = useState(false);
  const fail = () => setFailed(true);

  useEffect(() => {
    const done = () => setLoaded((n) => n + 1);
    authApiClient
      .get("pickups/")
      .then((res) => setPickups(asList(res.data)))
      .catch(fail)
      .finally(done);
    authApiClient
      .get("rewards/my-wallet/")
      .then((res) => setWallet(res.data))
      .catch(fail)
      .finally(done);
    authApiClient
      .get("rewards/leaderboard/")
      .then((res) => setLeaderboard(asList(res.data)))
      .catch(fail)
      .finally(done);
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

  if (loaded < 3) {
    return (
      <div className="mb-4">
        <SkeletonStats label="Loading your numbers" />
      </div>
    );
  }

  return (
    <>
    {failed && (
      <p className="alert-error mb-4" role="alert">
        Some of your numbers could not be loaded. Refresh to try again.
      </p>
    )}
    <div className="mb-4 grid min-w-0 grid-cols-2 border border-line bg-surface xl:grid-cols-4">
      {stats.map((s, i) => (
        <motion.div
          key={s.l}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06, duration: 0.35, ease: "easeOut" }}
          className={`min-w-0 border-line p-4 sm:p-5 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b xl:border-b-0" : ""} ${i < 3 ? "xl:border-r" : ""}`}
        >
          <div className="mb-3 flex items-start justify-between gap-2">
            <span className="font-mono text-[10px] font-medium tracking-[0.1em] text-muted uppercase">
              {s.l}
            </span>
            <span className="text-primary">
              <Ic n={s.ic} s={16} />
            </span>
          </div>
          <p className="num truncate text-[26px] leading-none font-semibold text-ink">
            {s.v === null || s.v === undefined ? (
              "—"
            ) : (
              <>
                {s.pre || ""}
                <CountUp value={Number(s.v)} decimals={s.dec || 0} suffix={s.suf || ""} />
              </>
            )}
          </p>
        </motion.div>
      ))}
    </div>
    </>
  );
};

export default StatCards;