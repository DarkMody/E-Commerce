import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Nav from "../../components/nav/nav";
import Footer from "../../components/footer/footer";
import Button from "../../components/button/button";
import Input from "../../components/input/input";
import Modal from "../../components/modal/modal";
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
  const [otp, setOtp] = useState("");
  const [touched, setTouched] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const info = describeDevice(device.user_agent);
  const email = getUserEmail();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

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
          setCooldown(60);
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

  const otpInvalid = !/^\d{6}$/.test(otp.trim());

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (removing) return;
    setTouched(true);
    if (otpInvalid) {
      window.toast("invalid", "Please enter the 6-digit OTP code");
      return;
    }

    setRemoving(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/otp/verify`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp: otp.trim(),
          purpose: "unlinkDevice",
          d_id: device.id,
        }),
      });
      const data = await res.json();
      window.toast(data.status, data.message);
      if (res.ok && data.status === "success") {
        onRemoved(device);
      }
    } catch {
      window.toast("error", "Network error. Please try again.");
    } finally {
      setRemoving(false);
    }
  };

  const handleResend = async () => {
    if (resending || cooldown > 0 || !email) return;
    setResending(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/otp/resend`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "unlinkDevice" }),
      });
      const data = await res.json();
      if (data.status === "success") {
        window.toast("success", data.message || "OTP sent");
        setCooldown(60);
      } else {
        window.toast("error", data.message || "Could not resend OTP");
      }
    } catch {
      window.toast("error", "Network error. Please try again.");
    } finally {
      setResending(false);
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
        <form id="unlink-otp-form" onSubmit={handleVerifyOtp} noValidate>
          <p className="small text-secondary mb-2">
            Enter the 6-digit code sent to <strong>{email}</strong> to remove{" "}
            <strong>{info.name}</strong>.
          </p>
          <p className="small text-secondary mb-3">
            Check spam messages if the otp not in inbox.
          </p>
          <Input
            label="OTP Code"
            type="text"
            name="otp"
            placeholder="Enter 6-digit code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            onBlur={() => setTouched(true)}
            error={
              touched && otpInvalid
                ? "Enter the 6-digit verification code"
                : undefined
            }
            required
            disabled={removing}
          />
          <div className="d-flex justify-content-between align-items-center mt-2 small text-secondary">
            <span>Didn&apos;t receive the code?</span>
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
              onClick={handleResend}
              disabled={resending || cooldown > 0}
            >
              {resending
                ? "Sending..."
                : cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : "Resend OTP"}
            </button>
          </div>
        </form>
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

          <h1 className="devices-title mb-2">Linked devices</h1>
          <p className="text-secondary mb-4">
            These devices don't need a verification code to sign in. If you
            don't recognize one, remove it.
          </p>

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
      <Footer />
    </>
  );
}
