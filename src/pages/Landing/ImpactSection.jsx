import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Counter } from "../../components/eco/AnimatedCounter";
import { Ic } from "../../components/ui/Icons";
import apiClient from "../../services/api-client";

const STAT_DEFS = [
  { key: "collected_pickups", label: "Pickups collected", icon: "recycle", suffix: "" },
  { key: "total_waste_kg", label: "Waste diverted", icon: "package", suffix: " kg", decimals: 1 },
  { key: "co2_saved_kg", label: "CO₂ emissions saved", icon: "leaf", suffix: " kg", decimals: 1 },
  { key: "green_points_issued", label: "Green Points issued", icon: "trophy", suffix: "" },
];

export function ImpactSection() {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: "-60px" });
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    apiClient
      .get("/stats/")
      .then((res) => {
        if (active) setStats(res.data);
      })
      .catch(() => {
        // Stats are decorative on the landing page: show honest zeros
        // rather than invented numbers when the API is unreachable.
        if (active) setStats({});
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="impact" ref={containerRef} className="scroll-mt-20 border-t border-line py-12 sm:py-16">
      <div className="mb-8 text-center">
        <p className="text-xs font-bold tracking-[0.14em] text-primary uppercase dark:text-accent">
          Our impact so far
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Small pickups, <span className="text-primary dark:text-accent">collective change</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {STAT_DEFS.map((stat, i) => {
          const value = Number(stats?.[stat.key]) || 0;
          return (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.08, duration: 0.4, ease: "easeOut" }}
              className="card p-5 transition-shadow hover:shadow-md"
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-primary dark:text-accent">
                <Ic n={stat.icon} s={18} />
              </span>
              <p className="text-[26px] leading-none font-extrabold tracking-tight text-ink">
                {isInView && stats ? (
                  <Counter to={value} decimals={stat.decimals || 0} suffix={stat.suffix} />
                ) : (
                  `0${stat.suffix}`
                )}
              </p>
              <p className="mt-2 text-[13px] font-medium text-muted">{stat.label}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
