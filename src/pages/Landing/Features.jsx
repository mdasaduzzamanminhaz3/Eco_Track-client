import { motion } from "framer-motion";
import { Ic } from "../../components/ui/Icons";

const FEATURES = [
  {
    id: "scheduling",
    title: "Smart scheduling & logistics",
    subtitle: "On-demand eco logistics",
    desc: "Request waste pickups with pinpoint location accuracy. Our system matches you instantly with verified local recyclers using optimized route-mapping.",
    points: [
      "Automated route optimization for a lower fuel footprint",
      "Real-time tracking of the pickup vehicle",
      "Multi-stop dynamic collection",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Abstract 3D render representing smart logistics routing",
    badge: "Real-time routing",
  },
  {
    id: "analytics",
    title: "Impact analytics dashboard",
    subtitle: "Transparent carbon mapping",
    desc: "Watch your dashboard convert kilograms of collected plastic, glass, or paper into direct carbon-emission offset metrics.",
    points: [
      "Verifiable emission-reduction records",
      "Historical charts of monthly waste diversion",
      "Weekly sustainability score and progress",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Analytics dashboard with charts on a screen",
    badge: "Impact analytics",
  },
  {
    id: "rewards",
    title: "Community green rewards",
    subtitle: "Gamified environmental stewardship",
    desc: "Earn Green Points for every successful pickup. Climb the leaderboard to claim eco-badges and community perks.",
    points: [
      "Green Points for every verified collection",
      "Achievement badges as you level up",
      "Regional and global eco leaderboards",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Hands holding a young green plant",
    badge: "Green rewards",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 border-t border-line py-12 sm:py-16">
      <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
        <p className="text-xs font-bold tracking-[0.14em] text-primary uppercase dark:text-accent">
          Engineered for accountability
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
          Everything you need to <span className="text-primary dark:text-accent">automate sustainability</span>
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Orchestrate waste collection or track personal carbon-offset data in real time.
        </p>
      </div>

      <div className="space-y-12 sm:space-y-16">
        {FEATURES.map((feature, index) => {
          const reversed = index % 2 === 1;
          return (
            <div key={feature.id} className="grid items-center gap-6 sm:gap-10 lg:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className={reversed ? "lg:order-2" : ""}
              >
                <span className="badge">{feature.badge}</span>
                <p className="mt-4 text-[13px] font-semibold tracking-wide text-primary uppercase dark:text-accent">
                  {feature.subtitle}
                </p>
                <h3 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">{feature.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{feature.desc}</p>
                <ul className="mt-5 space-y-2.5">
                  {feature.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-ink">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary dark:text-accent">
                        <Ic n="check" s={12} />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, ease: "easeOut", delay: 0.08 }}
                className={`overflow-hidden rounded-3xl border border-line shadow-sm ${reversed ? "lg:order-1" : ""}`}
              >
                <img
                  src={feature.imageUrl}
                  alt={feature.imageAlt}
                  loading="lazy"
                  className="h-56 w-full object-cover transition-transform duration-500 hover:scale-[1.03] sm:h-72"
                />
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
