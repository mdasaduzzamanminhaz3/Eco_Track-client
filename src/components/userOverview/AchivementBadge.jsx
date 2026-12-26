import { motion } from "framer-motion";
import { Ic } from "../ui/Icons";

const BADGES = ["Sprout", "Recycler", "Forest", "Ocean", "Aurora", "Titan"];
const UNLOCKED = 4;

const AchivementBadge = () => (
  <motion.section
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.3, duration: 0.35, ease: "easeOut" }}
    className="card p-5"
    aria-label="Achievement badges"
  >
    <h3 className="mb-4 font-semibold text-ink">Achievement badges</h3>
    <div className="grid grid-cols-3 gap-4">
      {BADGES.map((badge, i) => {
        const unlocked = i < UNLOCKED;
        return (
          <div key={badge} className={`flex flex-col items-center gap-1.5 ${unlocked ? "" : "opacity-45"}`}>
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
              {badge}
            </span>
          </div>
        );
      })}
    </div>
  </motion.section>
);

export default AchivementBadge;
