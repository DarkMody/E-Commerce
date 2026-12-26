import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Nav from "../../components/nav/nav";
import Footer from "../../components/footer/footer";
import Button from "../../components/button/button";
import Modal from "../../components/modal/modal";
import OtpForm from "../../components/otpForm/OtpForm";
import { Skeleton, useDelayedLoading } from "../../components/loading";
import {
  describeDevice,
  relativeTime,
  exactTime,
  isSoon,
} from "../../utils/deviceInfo";
import { SERVER_URL } from "../../config";
import "./linkedDevices.css";

const BackIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 12H5M12 5l-7 7 7 7" />
  </svg>
);

const getUserEmail = () => {
  try {
    return JSON.parse(localStorage.getItem("userData") || "{}")?.email || "";
  } catch {
    return "";
  }
};

/* ---------- Confirm + OTP: remove a device ---------- */
function RemoveDeviceModal({ device, onClose, onRemoved }) {
  const [step, setStep] = useState("confirm");
  const [removing, setRemoving] = useState(false);
  const info = describeDevice(device.user_agent);
  const email = getUserEmail();

  const handleRemove = async () => {
    setRemoving(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/unlink/${device.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        if (data.message === "OTP Required") {
          setStep("otp");
          window.toast("success", "Verification code sent to your email");
        } else {
          window.toast(data.status, data.message);
          onRemoved(device);
        }
      } else {
        window.toast(data.status || "error", data.message);
      }
    } catch {
      window.toast("error", "Network error. Please try again.");
    } finally {
      setRemoving(false);
    }
  };

  return (
    <Modal
      title={step === "otp" ? "Verify OTP" : "Remove device"}
      onClose={onClose}
      closeDisabled={removing}
      size="sm"
      footer={
        step === "otp" ? (
          <>
            <Button variant="outline" onClick={onClose} disabled={removing}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="unlink-otp-form"
              variant="danger"
              loading={removing}
            >
              Verify &amp; Remove
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={removing}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleRemove} loading={removing}>
              Remove device
            </Button>
          </>
        )
      }
    >
      {step === "otp" ? (
        <OtpForm
          formId="unlink-otp-form"
          email={email}
          purpose="unlinkDevice"
          extraPayload={{ d_id: device.id }}
          showSubmitButton={false}
          onLoadingChange={setRemoving}
          description={
            <>
              Enter the 6-digit code sent to <strong>{email}</strong> to remove{" "}
              <strong>{info.name}</strong>.
            </>
          }
          onSuccess={(data) => {
            window.toast(data.status, data.message);
            onRemoved(device);
          }}
        />
      ) : (
        <>
          <p className="mb-2">
            Remove <strong>{info.name}</strong>?
          </p>
          <p className="text-secondary small mb-0">
            {device.is_current
              ? "This is the device you're using right now. You can continue your session, but you'll need an OTP the next time you come to DarkZon."
              : "It will need a new verification code the next time someone signs in from it."}
          </p>
        </>
      )}
    </Modal>
  );
}

/* ---------- Confirm + OTP: unlink ALL devices ---------- */
function UnlinkAllModal({ onClose, onUnlinkedAll }) {
  const [step, setStep] = useState("confirm");
  const [submitting, setSubmitting] = useState(false);
  const email = getUserEmail();

  const handleRequestUnlinkAll = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/unlink-all`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        if (data.message === "OTP Required") {
          setStep("otp");
          window.toast("success", "Verification code sent to your email");
        } else {
          window.toast(data.status, data.message);
          onUnlinkedAll();
        }
      } else {
        window.toast(data.status || "error", data.message);
      }
    } catch {
      window.toast("error", "Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={step === "otp" ? "Verify OTP" : "Unlink all devices"}
      onClose={onClose}
      closeDisabled={submitting}
      size="sm"
      footer={
        step === "otp" ? (
          <>
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="unlink-all-otp-form"
              variant="danger"
              loading={submitting}
            >
              Verify &amp; Unlink All
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleRequestUnlinkAll}
              loading={submitting}
            >
              Unlink all devices
            </Button>
          </>
        )
      }
    >
      {step === "otp" ? (
        <OtpForm
          formId="unlink-all-otp-form"
          email={email}
          purpose="unlinkAllDevices"
          showSubmitButton={false}
          onLoadingChange={setSubmitting}
          description={
            <>
              Enter the 6-digit code sent to <strong>{email}</strong> to unlink
              all devices.
            </>
          }
          onSuccess={(data) => {
            window.toast(data.status, data.message);
            onUnlinkedAll();
          }}
        />
      ) : (
        <>
          <p className="mb-2">
            Unlink <strong>all linked devices</strong>?
          </p>
          <p className="text-secondary small mb-0">
            Every trusted device will be removed and you will be logged out of
            your current session.
          </p>
        </>
      )}
    </Modal>
  );
}

/* ---------- One device ---------- */
function DeviceCard({ device, onRemove }) {
  const info = describeDevice(device.user_agent);
  const soon = isSoon(device.expires_at);

  return (
    <li className={`device-card${device.is_current ? " is-current" : ""}`}>
      <span className="device-card__icon" aria-hidden="true">
        <i className={info.icon}></i>
      </span>

      <div className="device-card__info">
        <div className="device-card__head">
          <h2 className="device-card__name">{info.name}</h2>
          {device.is_current && (
            <span className="device-card__badge">Current device</span>
          )}
        </div>
        <p className="device-card__meta">
          {info.type}
          {device.ip ? ` · IP ${device.ip}` : ""}
        </p>

        <dl className="device-card__times">
          <div>
            <dt>Last active</dt>
            <dd>
              <time dateTime={new Date(device.last_used_at).toISOString()}>
                {relativeTime(device.last_used_at)}
              </time>
              <small>{exactTime(device.last_used_at)}</small>
            </dd>
          </div>
          <div>
            <dt>Expires</dt>
            <dd className={soon ? "is-soon" : ""}>
              <time dateTime={new Date(device.expires_at).toISOString()}>
                {relativeTime(device.expires_at)}
              </time>
              <small>{exactTime(device.expires_at)}</small>
            </dd>
          </div>
        </dl>
      </div>

      <div className="device-card__action">
        <Button
          variant="outline"
          size="sm"
          className="device-remove"
          onClick={() => onRemove(device)}
          aria-label={`Remove ${info.name}`}
        >
          Remove
        </Button>
      </div>
    </li>
  );
}

export default function LinkedDevices() {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [removing, setRemoving] = useState(null);
  const [unlinkingAll, setUnlinkingAll] = useState(false);
  const showSkeleton = useDelayedLoading(loading);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${SERVER_URL}/api/linked-devices`, {
          credentials: "include",
        });
        const data = await res.json();
        if (!res.ok)
          throw new Error(data.message || "Could not load your devices.");
        if (!cancelled) setDevices(data.data);
        console.log("Linked devices:", data.data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRemoved = (device) => {
    setDevices((prev) => prev.filter((d) => d.id !== device.id));
    setRemoving(null);
  };

  const handleUnlinkedAll = async () => {
    setUnlinkingAll(false);
    try {
      await fetch(`${SERVER_URL}/api/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore if session cookies were already cleared
    }
    localStorage.setItem("userData", JSON.stringify({}));
    window.loggedIn = false;
    navigate("/");
  };

  let content;
  if (loading) {
    content = showSkeleton ? (
      <div className="device-list" role="status" aria-busy="true">
        <span className="visually-hidden">Loading your devices…</span>
        {[0, 1, 2].map((i) => (
          <div className="device-card" key={i}>
            <Skeleton circle width="3.25rem" height="3.25rem" />
            <div className="device-card__info d-flex flex-column gap-2">
              <Skeleton width="55%" height="1.1rem" />
              <Skeleton width="35%" height="0.8rem" />
              <Skeleton width="80%" height="2rem" />
            </div>
          </div>
        ))}
      </div>
    ) : null;
  } else if (error) {
    content = (
      <div
        className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2"
        role="alert"
      >
        <span>{error}</span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setReloadKey((k) => k + 1)}
        >
          Try again
        </Button>
      </div>
    );
  } else if (devices.length === 0) {
    content = (
      <div className="text-center py-5">
        <h2 className="h5 fw-bold mb-2">No linked devices</h2>
        <p className="text-secondary mb-0">
          When you sign in and choose to trust a device, it appears here.
        </p>
      </div>
    );
  } else {
    content = (
      <ul className="device-list">
        {devices.map((device) => (
          <DeviceCard key={device.id} device={device} onRemove={setRemoving} />
        ))}
      </ul>
    );
  }

  return (
    <>
      <Nav />
      <main className="devices-page container py-4 py-lg-5">
        <div className="devices-wrap">
          <Button
            variant="ghost"
            size="sm"
            className="mb-3"
            icon={<BackIcon />}
            onClick={() => navigate("/user/profile")}
          >
            Back to profile
          </Button>

          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
            <div>
              <h1 className="devices-title mb-2">Linked devices</h1>
              <p className="text-secondary mb-0">
                These devices don&apos;t need a verification code to sign in. If
                you don&apos;t recognize one, remove it.
              </p>
            </div>
            {!loading && !error && devices.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="device-remove"
                onClick={() => setUnlinkingAll(true)}
              >
                Unlink all devices
              </Button>
            )}
          </div>

          {content}
        </div>
      </main>

      {removing && (
        <RemoveDeviceModal
          device={removing}
          onClose={() => setRemoving(null)}
          onRemoved={handleRemoved}
        />
      )}

      {unlinkingAll && (
        <UnlinkAllModal
          onClose={() => setUnlinkingAll(false)}
          onUnlinkedAll={handleUnlinkedAll}
        />
      )}
      <Footer />
    </>
  );
}
