import { Ic } from "../../components/ui/Icons";
import { PageHeader } from "../../components/ui/PageHeader";
import AchivementBadge from "../../components/userOverview/AchivementBadge";
import Pickups from "../../components/userOverview/Pickups";
import Chart from "../../components/userOverview/Chart";
import StatCards from "../../components/userOverview/StatCards";
import RedeemCard from "../../components/userOverview/RedeemCard";

export function Overview({ setPage }) {
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 p-4 sm:p-6 lg:p-7">
      <PageHeader
        eyebrow="Household account"
        title="Overview"
        subtitle="Your collected weight, points balance and recent pickups."
        action={
          <button type="button" onClick={() => setPage("pickup")} className="btn-primary">
            <Ic n="plus" s={15} /> New pickup
          </button>
        }
      />
      <StatCards />
      <Chart />
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Pickups />
        <div className="min-w-0 space-y-4">
          <AchivementBadge />
          <RedeemCard />
        </div>
      </div>
    </div>
  );
}
