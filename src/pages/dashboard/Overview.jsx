import { Ic } from "../../components/ui/Icons";
import { PageHeader } from "../../components/ui/PageHeader";
import AchivementBadge from "../../components/userOverview/AchivementBadge";
import Pickups from "../../components/userOverview/Pickups";
import Chart from "../../components/userOverview/Chart";
import StatCards from "../../components/userOverview/StatCards";
import RedeemCard from "../../components/userOverview/RedeemCard";

export function Overview({ setPage }) {
  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-7">
      <PageHeader
        title="Your"
        accent="eco impact"
        subtitle="A live look at the waste you've diverted and the CO₂ you've avoided."
        action={
          <button type="button" onClick={() => setPage("pickup")} className="btn-primary">
            <Ic n="plus" s={15} c="#fff" /> New pickup
          </button>
        }
      />
      <StatCards />
      <Chart />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_320px]">
        <Pickups />
        <div className="space-y-4">
          <AchivementBadge />
          <RedeemCard />
        </div>
      </div>
    </div>
  );
}
