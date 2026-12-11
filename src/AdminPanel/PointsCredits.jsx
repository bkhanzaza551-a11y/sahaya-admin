import React, { useState, useEffect } from "react";
import axiosInstance from "../utiles/axiosInstance";
import { toast } from "react-toastify";

const blockNegativeKeys = (e) => {
  if (["-", "+", "e", "E"].includes(e.key)) {
    e.preventDefault();
  }
};

const sanitizeWholeNumber = (value) => {
  if (value === "") return "";
  const digitsOnly = String(value).replace(/[^0-9]/g, "");
  return digitsOnly;
};

const sanitizePositiveDecimal = (value) => {
  if (value === "") return "";
  const cleaned = String(value).replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length > 2) {
    return `${parts[0]}.${parts.slice(1).join("")}`;
  }
  return cleaned;
};

const PointsCredits = () => {
  const [points, setPoints] = useState("10");
  const [ratio, setRatio] = useState("1");
  const [creditsPerJobApplication, setCreditsPerJobApplication] = useState("5");
  const [pointsPerStaffReferral, setPointsPerStaffReferral] = useState("10");
  const [staffReferralPointsPerCredit, setStaffReferralPointsPerCredit] = useState("10");
  const [creditPurchasePrice, setCreditPurchasePrice] = useState("10");
  const [referralNewUserBonus, setReferralNewUserBonus] = useState("10");

  const [loading, setLoading] = useState(false);

  const referralCreditExample = Math.floor(
    Number(pointsPerStaffReferral || 0) /
      Math.max(1, Number(staffReferralPointsPerCredit || 1))
  );

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await axiosInstance.get("/admin/settings");
      if (res.data?.success) {
        const settings = res.data.data || [];
        const findVal = (key) => settings.find((s) => s.key === key)?.value;

        if (findVal("points_per_action") !== undefined) setPoints(findVal("points_per_action"));
        if (findVal("point_to_inr_ratio") !== undefined) setRatio(findVal("point_to_inr_ratio"));
        if (findVal("credits_per_job_application") !== undefined) {
          setCreditsPerJobApplication(findVal("credits_per_job_application"));
        }
        const staffRefPts = findVal("points_per_staff_referral") ?? findVal("credits_per_staff_referral");
        if (staffRefPts !== undefined) setPointsPerStaffReferral(staffRefPts);
        if (findVal("staff_referral_points_per_credit") !== undefined) {
          setStaffReferralPointsPerCredit(findVal("staff_referral_points_per_credit"));
        }
        if (findVal("credit_purchase_price") !== undefined) {
          setCreditPurchasePrice(findVal("credit_purchase_price"));
        }
        if (findVal("referral_new_user_bonus") !== undefined) {
          setReferralNewUserBonus(findVal("referral_new_user_bonus"));
        }
      }
    } catch (error) {
      console.log("Failed to load points & credit settings", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const pAction = parseInt(points, 10);
    const pRatio = parseFloat(ratio);
    const cpJob = parseInt(creditsPerJobApplication, 10);
    const referralPoints = parseInt(pointsPerStaffReferral, 10);
    const exchangePoints = parseInt(staffReferralPointsPerCredit, 10);
    const cpPrice = parseFloat(creditPurchasePrice);
    const newUserBonus = parseInt(referralNewUserBonus, 10);

    if (isNaN(pAction) || pAction < 0) {
      toast.warning("Points per referral invite must be 0 or more");
      return;
    }
    if (isNaN(pRatio) || pRatio <= 0) {
      toast.warning("INR value per point must be greater than 0");
      return;
    }
    if (isNaN(cpJob) || cpJob < 1) {
      toast.warning("Credits per job application must be at least 1");
      return;
    }
    if (isNaN(referralPoints) || referralPoints < 1) {
      toast.warning("Points per successful staff referral must be at least 1");
      return;
    }
    if (isNaN(exchangePoints) || exchangePoints < 1) {
      toast.warning("Points required for 1 credit must be at least 1");
      return;
    }
    if (isNaN(newUserBonus) || newUserBonus < 0) {
      toast.warning("Referral signup bonus must be 0 or more");
      return;
    }
    if (isNaN(cpPrice) || cpPrice <= 0) {
      toast.warning("Credit purchase price must be greater than 0");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        settings: [
          { key: "points_per_action", value: String(pAction) },
          { key: "point_to_inr_ratio", value: String(pRatio) },
          { key: "credits_per_job_application", value: String(cpJob) },
          { key: "points_per_staff_referral", value: String(referralPoints) },
          { key: "staff_referral_points_per_credit", value: String(exchangePoints) },
          { key: "referral_new_user_bonus", value: String(newUserBonus) },
          { key: "credit_purchase_price", value: String(cpPrice) },
        ],
      };

      const res = await axiosInstance.post("/admin/settings/store", payload);
      if (res.data?.success) {
        toast.success("Points & Credit settings saved successfully");
      } else {
        toast.error(res.data?.message || "Failed to save settings");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid p-4" style={{ minHeight: "100vh" }}>
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Points, Referral & Credit System</h2>
        <small className="text-muted">
          Configure referral rewards, point-to-INR conversion, and staff job application credits. Only non-negative numbers are allowed.
        </small>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="card p-4 h-100">
              <h5 className="fw-bold mb-3">Referral & Discount Points</h5>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Referral Reward Points (House Owner)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  onKeyDown={blockNegativeKeys}
                  className="form-control"
                  placeholder="e.g. 10"
                  value={points}
                  onChange={(e) => setPoints(sanitizeWholeNumber(e.target.value))}
                  required
                />
                <small className="text-muted">
                  Points awarded when a user successfully invites a friend using their referral code.
                </small>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Value of 1 Point in INR (₹)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  onKeyDown={blockNegativeKeys}
                  className="form-control"
                  placeholder="e.g. 1 or 0.5"
                  value={ratio}
                  onChange={(e) => setRatio(sanitizePositiveDecimal(e.target.value))}
                  required
                />
                <small className="text-muted">
                  Discount value per point (e.g., 10 points at ₹1 = ₹10 discount; at ₹0.5 = ₹5 discount).
                </small>
              </div>

              <div className="mb-0">
                <label className="form-label fw-semibold">
                  New User Welcome Bonus (Credits)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  onKeyDown={blockNegativeKeys}
                  className="form-control"
                  placeholder="e.g. 10"
                  value={referralNewUserBonus}
                  onChange={(e) => setReferralNewUserBonus(sanitizeWholeNumber(e.target.value))}
                  required
                />
                <small className="text-muted">
                  Credits given to a new user when they register using a referral code.
                </small>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card p-4 h-100">
              <h5 className="fw-bold mb-3">Staff Job Application Credits</h5>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Credits Required Per Job Application
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  onKeyDown={blockNegativeKeys}
                  className="form-control"
                  placeholder="e.g. 5"
                  value={creditsPerJobApplication}
                  onChange={(e) => setCreditsPerJobApplication(sanitizeWholeNumber(e.target.value))}
                  required
                />
                <small className="text-muted">
                  Credits deducted each time a staff member applies for a job.
                </small>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Points Earned Per Staff Referral
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  onKeyDown={blockNegativeKeys}
                  className="form-control"
                  placeholder="e.g. 10"
                  value={pointsPerStaffReferral}
                  onChange={(e) => setPointsPerStaffReferral(sanitizeWholeNumber(e.target.value))}
                  required
                />
                <small className="text-muted">
                  Points earned when a staff referral is completed.
                </small>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Points Needed for 1 Job Credit
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  onKeyDown={blockNegativeKeys}
                  className="form-control"
                  placeholder="e.g. 10"
                  value={staffReferralPointsPerCredit}
                  onChange={(e) => setStaffReferralPointsPerCredit(sanitizeWholeNumber(e.target.value))}
                  required
                />
                <small className="text-muted">
                  At current settings, 1 successful referral converts to {referralCreditExample} job credit{referralCreditExample === 1 ? "" : "s"}.
                </small>
              </div>

              <div className="mb-0">
                <label className="form-label fw-semibold">
                  Price to Buy 1 Credit (INR ₹)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  onKeyDown={blockNegativeKeys}
                  className="form-control"
                  placeholder="e.g. 10"
                  value={creditPurchasePrice}
                  onChange={(e) => setCreditPurchasePrice(sanitizePositiveDecimal(e.target.value))}
                  required
                />
                <small className="text-muted">
                  Amount in INR a staff member pays via Razorpay to purchase 1 credit.
                </small>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <button
            type="submit"
            className="btn btn-primary px-4"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Points & Credit Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PointsCredits;
