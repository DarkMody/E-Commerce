import { useState, useEffect } from "react";
import Button from "../button/button";
import Input from "../input/input";
import { SERVER_URL } from "../../config";
import "./OtpForm.css";

function OtpForm({
  email,
  purpose,
  extraPayload,
  description,
  checkboxLabel,
  checkboxName,
  submitLabel = "Verify & Continue",
  formId,
  showSubmitButton = true,
  className = "",
  header,
  hintClassName = "small text-secondary mb-3",
  icon,
  initialCooldown = 60,
  onLoadingChange,
  onSuccess,
}) {
  const [otp, setOtp] = useState("");
  const [touched, setTouched] = useState(false);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(initialCooldown);

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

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
      const payload = {
        email,
        otp: otp.trim(),
        purpose,
        ...extraPayload,
        ...(checkboxName ? { [checkboxName]: checked } : {}),
      };
      const res = await fetch(`${SERVER_URL}/api/otp/verify`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.status === "success") {
        await onSuccess?.(data, { checked });
      } else {
        window.toast(data.status || "error", data.message || "Invalid OTP");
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

  return (
    <form
      id={formId}
      className={className || undefined}
      onSubmit={handleSubmit}
      noValidate
    >
      {header}

      {description && (
        <p className="small text-secondary mb-2">{description}</p>
      )}

      <p className={hintClassName}>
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
        icon={icon}
        required
        disabled={loading}
      />

      {checkboxLabel && (
        <label className="otp-checkbox">
          <input
            type="checkbox"
            className="otp-checkbox__input"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            disabled={loading}
          />
          <span>{checkboxLabel}</span>
        </label>
      )}

      {showSubmitButton && (
        <Button type="submit" featured fullWidth loading={loading}>
          {submitLabel}
        </Button>
      )}

      <div className="d-flex justify-content-between align-items-center mt-3 small text-secondary">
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
  );
}

export default OtpForm;
