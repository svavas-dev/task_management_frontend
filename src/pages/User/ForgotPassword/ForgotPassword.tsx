import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import logoImg from "@/assets/Sthitih_Logo.png";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { forgotPassword, resetPassword } from "@/services/auth.service";

// Savanna Earthy Palette (matching Login & Signup)
const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

// Floating background particles
const FloatingParticles = () => {
  const particles = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
            backgroundColor: colors.weatheredSaddle,
            opacity: 0.12,
          }}
          animate={{
            y: [0, -50, 0],
            x: [0, 20, 0],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

// Input Component
const ModernInput = ({
  icon: Icon,
  type,
  value,
  onChange,
  placeholder,
  error,
  disabled,
  label,
  autoFocus,
  maxLength,
  rightElement,
}: {
  icon: React.ElementType;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  error?: string;
  disabled?: boolean;
  label?: string;
  autoFocus?: boolean;
  maxLength?: number;
  rightElement?: React.ReactNode;
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-1.5 text-left">
      {label && (
        <motion.label
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="block text-xs font-bold uppercase tracking-wider"
          style={{ color: colors.espresso }}
        >
          {label}
        </motion.label>
      )}
      <div className="relative">
        <motion.div
          animate={{
            scale: isFocused ? 1.01 : 1,
            borderColor: isFocused
              ? colors.desertSaddle
              : `${colors.weatheredSaddle}30`,
          }}
          transition={{ duration: 0.2 }}
          className="relative rounded-xl overflow-hidden border flex items-center shadow-sm"
          style={{ backgroundColor: "white" }}
        >
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <Icon
              className="w-5 h-5 transition-all duration-300"
              style={{
                color: isFocused ? colors.desertSaddle : colors.weatheredSaddle,
              }}
            />
          </div>
          <input
            type={type}
            value={value}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            autoFocus={autoFocus}
            maxLength={maxLength}
            className={`w-full pl-12 ${
              rightElement ? "pr-12" : "pr-4"
            } py-3.5 text-sm md:text-base outline-none transition-all duration-300 disabled:opacity-50`}
            style={{
              background: "transparent",
              color: colors.espresso,
            }}
            placeholder={placeholder}
          />
          {rightElement && (
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center">
              {rightElement}
            </div>
          )}
        </motion.div>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-1.5 text-xs"
            style={{ color: "#EF4444" }}
          >
            {error}
          </motion.p>
        )}
      </div>
    </div>
  );
};

const ForgotPassword = () => {
  const navigate = useNavigate();

  // Multi-step: 1 = Request code, 2 = Verify code & reset password, 3 = Success
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form states
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Status & errors
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiSuccess, setApiSuccess] = useState("");
  const [errors, setErrors] = useState<{
    email?: string;
    otp?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  // Validation
  const validateStep1 = () => {
    if (!email.trim()) {
      setErrors((prev) => ({ ...prev, email: "Email or username is required" }));
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    let isValid = true;
    const newErrors: typeof errors = {};

    if (!otp.trim()) {
      newErrors.otp = "Verification code is required";
      isValid = false;
    } else if (otp.trim().length !== 6) {
      newErrors.otp = "Verification code must be 6 digits";
      isValid = false;
    }

    if (!newPassword) {
      newErrors.newPassword = "New password is required";
      isValid = false;
    } else if (newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters long";
      isValid = false;
    }

    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  // Handlers
  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");
    setApiSuccess("");

    if (!validateStep1()) return;

    setIsLoading(true);
    try {
      const res = await forgotPassword(email.trim());
      setApiSuccess(res?.message || `Verification code sent to your registered email!`);
      setStep(2);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to send reset code. Please check the email and try again.";
      setApiError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");
    setApiSuccess("");

    if (!validateStep2()) return;

    setIsLoading(true);
    try {
      await resetPassword(email.trim(), otp.trim(), newPassword);
      setStep(3);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to reset password. Please verify the code and try again.";
      setApiError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email.trim()) return;
    setIsLoading(true);
    setApiError("");
    setApiSuccess("");
    try {
      const res = await forgotPassword(email.trim());
      setApiSuccess(res?.message || "Fresh verification code sent to your email!");
      setOtp("");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Failed to resend code. Please try again.";
      setApiError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen relative flex items-center justify-center p-4 selection:bg-stone-300 selection:text-stone-900"
      style={{ backgroundColor: colors.beige }}
    >
      <FloatingParticles />

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10 rounded-2xl shadow-xl overflow-hidden p-6 md:p-8 border text-center"
        style={{
          backgroundColor: colors.cream,
          borderColor: `${colors.weatheredSaddle}25`,
        }}
      >
        {/* Brand Logo */}
        <div className="flex justify-center mb-4">
          <motion.img
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
            src={logoImg}
            alt="Sthitih Logo"
            className="h-11 w-auto rounded-xl shadow-sm object-contain bg-white px-3 py-1"
          />
        </div>

        {/* Dynamic Header */}
        <div className="mb-6">
          <h2
            className="text-2xl font-bold mb-1 tracking-tight"
            style={{ color: colors.espresso }}
          >
            {step === 1 && "Forgot Password"}
            {step === 2 && "Reset Password"}
            {step === 3 && "Password Updated"}
          </h2>
          <p
            className="text-xs uppercase tracking-wider font-medium"
            style={{ color: colors.weatheredSaddle }}
          >
            {step === 1 && "Enter your email to receive a recovery code"}
            {step === 2 && "Enter your 6-digit code and choose a new password"}
            {step === 3 && "Your security credentials have been updated"}
          </p>
        </div>

        {/* Global Messages */}
        <AnimatePresence mode="wait">
          {apiSuccess && step !== 3 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-5 p-3 rounded-xl text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 shadow-sm"
            >
              {apiSuccess}
            </motion.div>
          )}

          {apiError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-5 p-3 rounded-xl text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 shadow-sm"
            >
              {apiError}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step 1: Request Reset Code */}
        {step === 1 && (
          <form onSubmit={handleRequestCode} className="space-y-5">
            <ModernInput
              icon={Mail}
              type="text"
              label="Email or Username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: undefined }));
                setApiError("");
              }}
              placeholder="Enter your registered email"
              error={errors.email}
              disabled={isLoading}
              autoFocus
            />

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2"
              style={{
                backgroundColor: colors.espresso,
                color: colors.cream,
                opacity: isLoading ? 0.8 : 1,
              }}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Send Recovery Code <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>
        )}

        {/* Step 2: Verify Code & Enter New Password */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <ModernInput
              icon={KeyRound}
              type="text"
              label="6-Digit Verification Code"
              value={otp}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9]/g, "");
                setOtp(val);
                setErrors((prev) => ({ ...prev, otp: undefined }));
                setApiError("");
              }}
              placeholder="e.g. 583921"
              error={errors.otp}
              disabled={isLoading}
              maxLength={6}
              autoFocus
            />

            <ModernInput
              icon={Lock}
              type={showPassword ? "text" : "password"}
              label="New Password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setErrors((prev) => ({ ...prev, newPassword: undefined }));
                setApiError("");
              }}
              placeholder="Minimum 8 characters"
              error={errors.newPassword}
              disabled={isLoading}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 rounded-md text-stone-500 hover:text-stone-800 transition-colors focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />

            <ModernInput
              icon={ShieldCheck}
              type={showConfirmPassword ? "text" : "password"}
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                setApiError("");
              }}
              placeholder="Re-enter your new password"
              error={errors.confirmPassword}
              disabled={isLoading}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="p-1 rounded-md text-stone-500 hover:text-stone-800 transition-colors focus:outline-none"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setApiError("");
                  setApiSuccess("");
                }}
                className="hover:underline flex items-center gap-1"
                style={{ color: colors.weatheredSaddle }}
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Change email
              </button>

              <button
                type="button"
                onClick={handleResendCode}
                disabled={isLoading}
                className="font-medium hover:underline disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                style={{ color: colors.desertSaddle }}
                title="Resend verification code"
              >
                Resend code
              </button>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 mt-3"
              style={{
                backgroundColor: colors.espresso,
                color: colors.cream,
                opacity: isLoading ? 0.8 : 1,
              }}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Update Password <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>
        )}

        {/* Step 3: Success Screen */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 py-4"
          >
            <div className="flex justify-center">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center shadow-inner"
                style={{ backgroundColor: `${colors.forest}18` }}
              >
                <CheckCircle2
                  className="w-9 h-9"
                  style={{ color: colors.forest }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <p
                className="text-sm font-medium"
                style={{ color: colors.espresso }}
              >
                Your password has been successfully reset.
              </p>
              <p className="text-xs" style={{ color: colors.weatheredSaddle }}>
                You can now log into your STHITIH account using your new
                password.
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => navigate(`/login?email=${encodeURIComponent(email)}`)}
              className="w-full py-3.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2"
              style={{
                backgroundColor: colors.espresso,
                color: colors.cream,
              }}
            >
              Back to Sign In <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}

        {/* Back to Login Footer */}
        {step !== 3 && (
          <div className="mt-6 pt-5 border-t border-stone-200/60 text-xs">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-medium hover:underline transition-colors"
              style={{ color: colors.weatheredSaddle }}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Sign In
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
