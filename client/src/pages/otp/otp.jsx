import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/authLayout/authLayout";
import OtpForm from "../../components/otpForm/OtpForm";
import { migrateLocalCart } from "../../utils/migrateLocalCart";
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

  useEffect(() => {
    if (!email) {
      navigate("/login", { replace: true });
    }
  }, [email, navigate]);

  if (!email) return null;

  const handleSuccess = async (data) => {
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
  };

  return (
    <AuthLayout>
      <OtpForm
        email={email}
        purpose={purpose}
        className="auth-form"
        hintClassName="otp-hint"
        icon={<ShieldIcon />}
        checkboxLabel="Trust this device for 30 days"
        checkboxName="trustThisDevice"
        onSuccess={handleSuccess}
        header={
          <>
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
          </>
        }
      />
    </AuthLayout>
  );
}

export default Otp;
