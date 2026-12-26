import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Ic } from "../ui/Icons";
import authApiClient from "../../services/auth-api-client";

const REDEEM_COST = 500;

const RedeemCard = () => {
  const [wallet, setWallet] = useState(null);
  const [redeeming, setRedeeming] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadWallet = useCallback(
    () =>
      authApiClient
        .get("rewards/my-wallet/")
        .then((res) => setWallet(res.data))
        .catch((err) => console.error("Failed to fetch wallet:", err)),
    [],
  );

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  const balance = wallet?.current_points ?? 0;
  const canRedeem = balance >= REDEEM_COST;
  const history = (wallet?.transactions || []).filter(
    (t) => t.transaction_type === "REDEEMED",
  );

  const handleRedeem = async () => {
    setRedeeming(true);
    setNotice(null);
    try {
      const res = await authApiClient.post("rewards/redeem/");
      setNotice({
        type: "success",
        message: `Voucher code: ${res.data.redemption_code} — show this code to claim your reward.`,
      });
      await loadWallet();
    } catch (err) {
      setNotice({
        type: "error",
        message: err.response?.data?.error || "Could not redeem points right now.",
      });
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.34, duration: 0.35, ease: "easeOut" }}
      className="card p-5"
      aria-label="Redeem Green Points"
    >
      <h3 className="font-semibold text-ink">Redeem Green Points</h3>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">
        Balance: <span className="font-bold text-ink">{balance.toLocaleString()} pts</span>.
        One reward voucher costs {REDEEM_COST} pts.
      </p>

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={
            notice.type === "error"
              ? "alert-error mt-3"
              : "mt-3 flex items-start gap-2 rounded-xl border border-accent/30 bg-accent-soft px-3.5 py-3 text-[13px] font-semibold break-words text-primary dark:text-accent"
          }
        >
          {notice.type === "success" && <Ic n="trophy" s={15} />}
          {notice.message}
        </div>
      )}

      <button
        type="button"
        onClick={handleRedeem}
        disabled={!canRedeem || redeeming}
        className="btn-primary mt-4 w-full py-2.5"
      >
        {redeeming
          ? "Redeeming…"
          : canRedeem
            ? `Redeem ${REDEEM_COST} pts for a voucher`
            : `Need ${REDEEM_COST - balance} more pts`}
      </button>

      {history.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-line pt-3">
          {history.slice(0, 3).map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-3 text-[13px]">
              <span className="font-mono font-semibold text-ink">
                {t.redemption_code || "Voucher"}
              </span>
              <span className="text-muted">
                {new Date(t.created_at).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </motion.section>
  );
};

export default RedeemCard;
