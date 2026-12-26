import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Counter } from "../../components/eco/AnimatedCounter";
import { Ic } from "../../components/ui/Icons";

const STATS = [
  { label: "Total waste diverted", targetValue: 3142, icon: "recycle", suffix: " Tons" },
  { label: "CO₂ emissions saved", targetValue: 842.6, icon: "leaf", suffix: " Tons", decimals: 1 },
  { label: "Verified recycling hubs", targetValue: 1240, icon: "location", suffix: "+" },
  { label: "Green Rewards issued", targetValue: 4.8, icon: "trophy", suffix: "M Points", decimals: 1 },
];

export function ImpactSection() {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: "-60px" });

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
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.08, duration: 0.4, ease: "easeOut" }}
            className="card p-5 transition-shadow hover:shadow-md"
          >
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-primary dark:text-accent">
              <Ic n={stat.icon} s={18} />
            </span>
            <p className="text-[26px] leading-none font-extrabold tracking-tight text-ink">
              {isInView ? (
                <Counter to={stat.targetValue} decimals={stat.decimals || 0} suffix={stat.suffix} />
              ) : (
                `0${stat.suffix}`
              )}
            </p>
            <p className="mt-2 text-[13px] font-medium text-muted">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
