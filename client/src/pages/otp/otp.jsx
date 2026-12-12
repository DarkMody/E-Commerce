import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/authLayout/authLayout";
import Button from "../../components/button/button";
import Input from "../../components/input/input";
import { migrateLocalCart } from "../../utils/migrateLocalCart";
import { SERVER_URL } from "../../config";
import "./otp.css";

const ShieldIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const getPendingOtp = (state) => {
  if (state?.email) return state;
  try {
    const saved = JSON.parse(sessionStorage.getItem("otpPending") || "null");
    if (saved?.email) return saved;
  } catch {
    // ignore storage errors
  }
  return null;
};

function Otp() {
  const navigate = useNavigate();
  const location = useLocation();
  const pending = getPendingOtp(location.state);
  const email = pending?.email || "";
  const purpose = pending?.purpose || "login";

  const [otp, setOtp] = useState("");
  const [touched, setTouched] = useState(false);
  const [trustThisDevice, setTrustThisDevice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);

  useEffect(() => {
    if (!email) {
      navigate("/login", { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const otpInvalid = !/^\d{6}$/.test(otp.trim());

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || !email) return;

    setTouched(true);
    if (otpInvalid) {
      window.toast("invalid", "Please enter the 6-digit OTP code");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/otp/verify`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp: otp.trim(),
          trustThisDevice,
          purpose,
        }),
      });
      const data = await res.json();

      if (data.status === "success") {
        sessionStorage.removeItem("otpPending");
        if (data.data) {
          localStorage.setItem("userData", JSON.stringify(data.data));
          window.loggedIn = true;
        }
        window.toast(
          "success",
          purpose === "register"
            ? "Account created successfully"
            : "Welcome to DarkZon 🎉",
        );
        await migrateLocalCart();
        navigate("/");
      } else {
        window.toast("error", data.message || "Invalid OTP");
      }
    } catch {
      window.toast("error", "Network error. Please try again.");
    } finally {
      setLoading(false);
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
        body: JSON.stringify({ email, purpose }),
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

  if (!email) return null;

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <Link
          to={purpose === "register" ? "/register" : "/login"}
          className="auth-back-link back-link-copy"
        >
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
          {purpose === "register" ? "Back to Register" : "Back to Login"}
        </Link>

        <div>
          <h2 className="auth-title">Verify OTP</h2>
          <p className="auth-sub">
            We sent a 6-digit verification code to <strong>{email}</strong>.
          </p>
        </div>

        <p className="otp-hint">
          Check spam messages if the otp not in inbox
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
          icon={<ShieldIcon />}
          required
          disabled={loading}
        />

        <label className="otp-trust">
          <input
            type="checkbox"
            checked={trustThisDevice}
            onChange={(e) => setTrustThisDevice(e.target.checked)}
            disabled={loading}
          />
          <span>Trust this device for 30 days</span>
        </label>

        <Button type="submit" featured fullWidth loading={loading}>
          Verify &amp; Continue
        </Button>

        <div className="otp-resend">
          <span>Didn&apos;t receive the code?</span>
          <button
            type="button"
            className="otp-resend__btn"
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
    </AuthLayout>
  );
}

export default Otp;
