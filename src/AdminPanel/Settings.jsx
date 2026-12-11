import React from "react";
import { Link } from "react-router-dom";

const Settings = () => {
  return (
    <div className="container-fluid p-4" style={{ minHeight: "100vh" }}>
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Settings</h2>
        <small className="text-muted">Manage platform configuration and compliance modules.</small>
      </div>

      <div className="row g-4">
        <div className="col-md-6 col-lg-4">
          <div className="card p-4 h-100">
            <h5 className="fw-bold mb-2">Points, Referral & Credits</h5>
            <p className="text-muted small mb-3">
              Referral rewards, point-to-INR conversion, and staff job application credit pricing have moved to a dedicated section.
            </p>
            <Link to="/admin/points-credits" className="btn btn-primary btn-sm mt-auto align-self-start">
              Open Points & Credits
            </Link>
          </div>
        </div>

        <div className="col-md-6 col-lg-4">
          <div className="card p-4 h-100">
            <h5 className="fw-bold mb-2">Legal Consents</h5>
            <p className="text-muted small mb-3">
              View user legal consent acceptance logs and timestamps.
            </p>
            <Link to="/admin/legal-consents" className="btn btn-outline-primary btn-sm mt-auto align-self-start">
              View Legal Consents
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
