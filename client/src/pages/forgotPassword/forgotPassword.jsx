import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/authLayout/authLayout";
import Button from "../../components/button/button";
import Input from "../../components/input/input";
import OtpForm from "../../components/otpForm/OtpForm";
import { SERVER_URL } from "../../config";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const MailIcon = () => (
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
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const LockIcon = () => (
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
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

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

const BackLink = () => (
  <Link to="/login" className="auth-back-link back-link-copy">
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
    Back to Login
  </Link>
);

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwTouched, setPwTouched] = useState({});
  const [loading, setLoading] = useState(false);

  const trimmedEmail = email.trim();
  const emailInvalid = !EMAIL_REGEX.test(trimmedEmail);
  const newInvalid = newPassword.length < 5;
  const confirmInvalid = confirmPassword !== newPassword;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (loading) return;
    setEmailTouched(true);
    if (emailInvalid) {
      window.toast("invalid", "Enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/forgot-password`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        window.toast("success", "Verification code sent to your email");
        setStep("otp");
      } else {
        window.toast(data.status || "error", data.message || "Email not found");
      }
    } catch {
      window.toast("error", "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (loading) return;
    setPwTouched({ new: true, confirm: true });
    if (newInvalid || confirmInvalid) {
      window.toast("invalid", "Please fix the highlighted fields");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/reset-password`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          resetToken,
          newPassword,
        }),
      });
      const data = await res.json();
      window.toast(data.status, data.message);
      if (res.ok && data.status === "success") {
        navigate("/login");
      }
    } catch {
      window.toast("error", "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (step === "otp") {
    return (
      <AuthLayout>
        <OtpForm
          email={trimmedEmail}
          purpose="forgotPassword"
          className="auth-form"
          icon={<ShieldIcon />}
          submitLabel="Verify OTP"
          onSuccess={(data) => {
            setResetToken(data.resetToken);
            setStep("reset");
            window.toast("success", "Code verified. Enter your new password.");
          }}
          header={
            <>
              <BackLink />
              <div>
                <h2 className="auth-title">Verify OTP</h2>
                <p className="auth-sub">
                  We sent a 6-digit verification code to{" "}
                  <strong>{trimmedEmail}</strong>.
                </p>
              </div>
            </>
          }
        />
      </AuthLayout>
    );
  }

  if (step === "reset") {
    return (
      <AuthLayout>
        <form className="auth-form" onSubmit={handleResetPassword} noValidate>
          <BackLink />
          <div>
            <h2 className="auth-title">New password</h2>
            <p className="auth-sub">
              Choose a new password for <strong>{trimmedEmail}</strong>.
            </p>
          </div>

          <Input
            label="New password"
            type="password"
            name="newPassword"
            placeholder="At least 5 characters"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            onBlur={() => setPwTouched((t) => ({ ...t, new: true }))}
            error={
              pwTouched.new && newInvalid
                ? "Password must be at least 5 characters"
                : undefined
            }
            icon={<LockIcon />}
            required
            disabled={loading}
          />
          <Input
            label="Confirm new password"
            type="password"
            name="confirmPassword"
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() => setPwTouched((t) => ({ ...t, confirm: true }))}
            error={
              pwTouched.confirm && confirmInvalid
                ? "Passwords do not match"
                : undefined
            }
            icon={<LockIcon />}
            required
            disabled={loading}
          />

          <Button type="submit" featured fullWidth loading={loading}>
            Reset password
          </Button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSendOtp} noValidate>
        <BackLink />
        <div>
          <h2 className="auth-title">Forgot password?</h2>
          <p className="auth-sub">
            Enter your email address and we&apos;ll send you a verification
            code.
          </p>
        </div>

        <Input
          label="Email"
          type="email"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setEmailTouched(true)}
          error={
            emailTouched && emailInvalid
              ? "Enter a valid email address"
              : undefined
          }
          icon={<MailIcon />}
          required
          disabled={loading}
        />

        <Button type="submit" featured fullWidth loading={loading}>
          Send OTP
        </Button>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;
