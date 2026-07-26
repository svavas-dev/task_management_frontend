// @/pages/User/Login/login.tsx

import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import logoImg from "@/assets/Sthitih_Logo.png";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  ArrowRight,
  Users,
  Globe,
  Zap,
} from "lucide-react";

import {
  requestOTP,
  verifyOTP,
  googleLogin,
  linkedinLogin,
} from "@/services/auth.service";
import { getMyMemberships, acceptInvitation } from "@/services/program.service";
import { useAuth } from "@/hooks/useAuth";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { useLinkedIn } from "react-linkedin-login-oauth2";
import { useEnterprise } from "@/context/EnterpriseContext";

// Savanna Earthy Palette (from mentorLogin)
const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

// Floating particles for background animation
const FloatingParticles = () => {
  const particles = Array.from({ length: 20 }, (_, i) => ({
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
            opacity: 0.1,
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

// Animated background
const AnimatedBackground = () => {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ backgroundColor: colors.beige }}
      ></div>
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: Math.random() * 300 + 100,
            height: Math.random() * 300 + 100,
            backgroundColor: colors.weatheredSaddle,
            opacity: 0.05,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -80, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: Math.random() * 25 + 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 30% 50%, ${colors.desertSaddle}10 0%, transparent 60%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 70% 30%, ${colors.weatheredSaddle}08 0%, transparent 50%)`,
        }}
      />
      <FloatingParticles />
    </div>
  );
};

// Card component with cream background
const StyledCard = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={`relative rounded-3xl p-6 md:p-8 shadow-2xl ${className}`}
      style={{
        backgroundColor: colors.cream,
        border: `1px solid ${colors.weatheredSaddle}20`,
        boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.2)`,
      }}
    >
      {children}
    </motion.div>
  );
};

// Modern input component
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
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-2">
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
          className="relative rounded-xl overflow-hidden border"
          style={{ backgroundColor: "white" }}
        >
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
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
            className="w-full pl-12 pr-4 py-3.5 md:py-4 text-sm md:text-base outline-none transition-all duration-300 disabled:opacity-50"
            style={{
              background: "transparent",
              color: colors.espresso,
            }}
            placeholder={placeholder}
          />
        </motion.div>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-xs md:text-sm"
            style={{ color: "#EF4444" }}
          >
            {error}
          </motion.p>
        )}
      </div>
    </div>
  );
};

// Modern button component
const ModernButton = ({
  children,
  onClick,
  type = "button",
  disabled,
  isLoading,
  variant = "primary",
  icon: Icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  isLoading?: boolean;
  variant?: "primary" | "secondary";
  icon?: React.ElementType;
}) => {
  const buttonStyles = {
    primary: {
      backgroundColor: colors.espresso,
      color: colors.cream,
    },
    secondary: {
      backgroundColor: colors.weatheredSaddle,
      color: colors.cream,
    },
  };

  const activeStyles = buttonStyles[variant];

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className="w-full relative overflow-hidden rounded-xl py-3.5 md:py-4 px-6 font-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group shadow-xl"
      style={activeStyles}
    >
      <span className="relative z-10 flex items-center justify-center gap-2 text-sm md:text-base uppercase tracking-wider">
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            {children}
            {Icon && (
              <Icon className="w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-1 transition-transform" />
            )}
          </>
        )}
      </span>
    </motion.button>
  );
};

// Stats card component
const StatCard = ({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ElementType;
  value: string;
  label: string;
}) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="p-3 md:p-4 rounded-2xl border"
      style={{
        backgroundColor: `${colors.cream}80`,
        borderColor: `${colors.weatheredSaddle}20`,
      }}
    >
      <Icon
        className="w-4 h-4 md:w-5 md:h-5 mb-1 md:mb-2"
        style={{ color: colors.desertSaddle }}
      />
      <div
        className="text-lg md:text-xl font-bold"
        style={{ color: colors.espresso }}
      >
        {value}
      </div>
      <div
        className="text-[10px] uppercase font-bold tracking-wider"
        style={{ color: colors.weatheredSaddle }}
      >
        {label}
      </div>
    </motion.div>
  );
};

// Google Login Button Component
const GoogleLoginButton = ({
  onSuccess,
  onError,
}: {
  onSuccess: (response: any) => void;
  onError: () => void;
}) => {
  return (
    <GoogleLogin
      onSuccess={onSuccess}
      onError={onError}
      useOneTap
      theme="outline"
      shape="pill"
      text="continue_with"
    />
  );
};

// Main Login Component
const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const authContext = useAuth();
  

  // State for OTP flow

  const { setMemberships, setActiveMembership } = useEnterprise();

  const [loginId, setLoginId] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Validation errors
  const [errors, setErrors] = useState<{
    loginId?: string;
    otp?: string;
  }>({});

  // LinkedIn OAuth
  const { linkedInLogin } = useLinkedIn({
    clientId: import.meta.env.VITE_LINKEDIN_CLIENT_ID || "",
    redirectUri: `${window.location.origin}/linkedin-callback`,
    scope: "r_emailaddress r_liteprofile",
    onSuccess: async (code: string) => {
      try {
        setIsLoading(true);
        const response = await fetch("/api/auth/linkedin/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const userData = await response.json();

        const result = await linkedinLogin(userData);

        await authContext.login(result.token, result.user);

        // Check for pending invite after login
        handlePostLoginRedirect(result.token, result.user);
      } catch (error) {
        setLoginError("LinkedIn login failed. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      setLoginError("LinkedIn login failed. Please try again.");
    },
  });

  const handlePostLoginRedirect = async (
    _token: string,
    _user: any,
    memberships: any[] = []
  ) => {
    console.log("=== LOGIN FLOW: handlePostLoginRedirect ===");
    console.log("1. Received memberships from OTP verify:", memberships);

    const params = new URLSearchParams(location.search);
    const returnTo = params.get("returnTo");
    const inviteToken = params.get("invite");
    console.log("2. URL returnTo parameter is:", returnTo);
    console.log("2b. URL inviteToken parameter is:", inviteToken);

    let finalMemberships = memberships;

    // IMPORTANT: If API Gateway orchestration is not fully implemented yet,
    // the frontend must explicitly call acceptInvitation and then fetch the updated memberships!
    if (inviteToken) {
      try {
        console.log("3c. Found invite token in URL! Calling acceptInvitation...");
        await acceptInvitation(inviteToken, _user.id);
        console.log("4c. Successfully accepted invitation!");
        
        // Since the user is now in a new program, we MUST fetch updated memberships
        const res = await getMyMemberships();
        finalMemberships = res.memberships || [];
        console.log("5c. Refetched memberships post-invite:", finalMemberships);
      } catch (err) {
        console.error("Failed to accept invite during login. Proceeding anyway...", err);
      }
    }

    if (returnTo) {
      console.log("3a. Found returnTo, redirecting:", returnTo);
      navigate(returnTo, { replace: true });
      return;
    }

    console.log("3b. No returnTo found. Checking location.state.from:", location.state?.from);
    if (location.state?.from) {
      console.log("4a. Found location.state.from, redirecting:", location.state.from);
      navigate(location.state.from, {
        replace: true,
      });

      return;
    }

    console.log("4b. No routing overrides found. Proceeding to set global context.");
    // Set memberships in global context first
    setMemberships(finalMemberships);

    // Delay navigation by 1 tick to allow React context state to flush. 
    // Otherwise, EnterpriseLayout might mount with the old empty array state and instantly redirect back out.
    setTimeout(() => {
      if (finalMemberships.length === 0) {
        console.log("5a. 0 memberships. B2C user routing to /user-dashboard");
        // User is a normal B2C user
        localStorage.setItem("activeView", "student");
        navigate("/user-dashboard", { replace: true });
      } else if (finalMemberships.length === 1) {
        console.log("5b. 1 membership. Setting active and routing to /enterprise");
        // Automatically select the single membership
        setActiveMembership(finalMemberships[0]);
        navigate("/enterprise", { replace: true });
      } else {
        console.log("5c. Multiple memberships. Routing to /select-enterprise");
        // Multiple memberships -> show enterprise selector
        navigate("/select-enterprise", { replace: true });
      }
    }, 10);
  };

  const validateLoginId = (id: string): boolean => {
    if (!id.trim()) {
      setErrors((prev) => ({
        ...prev,
        loginId: "Email or username is required",
      }));
      return false;
    }
    return true;
  };

  const validateOtp = (code: string): boolean => {
    if (!code.trim()) {
      setErrors((prev) => ({ ...prev, otp: "OTP is required" }));
      return false;
    }
    if (code.length < 4 || code.length > 8) {
      setErrors((prev) => ({ ...prev, otp: "OTP should be 4-8 characters" }));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoginError("");
    setSuccessMessage("");

    if (!otpSent) {
      if (!validateLoginId(loginId)) return;
    } else {
      if (!validateLoginId(loginId) || !validateOtp(otp)) return;
    }

    setIsLoading(true);

    try {
      if (!otpSent) {
        await requestOTP(loginId);
        setOtpSent(true);
        setSuccessMessage(
          `Verification code sent to your ${loginId.includes("@") ? "email" : "registered email"}`,
        );
        setOtp("");
        setErrors((prev) => ({ ...prev, loginId: undefined }));
      } else {
        const response = (await verifyOTP(loginId, otp)) as {
          token: string;
          user: any;
          memberships?: any[];
        };

        if (!response.token || !response.user) {
          throw new Error("Invalid response from server");
        }

        const memberships = response.memberships ?? [];

        await authContext.login(response.token, response.user).then(() => {

          if (rememberMe) {
            localStorage.setItem("rememberMe", "true");
          }

          // Check for pending invite after login
          handlePostLoginRedirect(response.token, response.user, memberships);
        });
      }
    } catch (err) {
      let errorMessage = "Authentication failed. Please try again.";

      if (err && typeof err === "object") {
        if ("response" in err) {
          const axiosError = err as {
            response?: { data?: { message?: string } };
          };
          errorMessage = axiosError.response?.data?.message || errorMessage;
        } else if ("message" in err) {
          errorMessage = (err as Error).message;
        }
      }

      setLoginError(errorMessage);

      if (otpSent) {
        setOtp("");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!validateLoginId(loginId)) return;

    setIsLoading(true);
    setLoginError("");
    setSuccessMessage("");

    try {
      await requestOTP(loginId);
      setSuccessMessage("Fresh verification code sent!");
      setOtp("");
    } catch (err) {
      let errorMessage = "Failed to resend code. Please try again.";
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as {
          response?: { data?: { message?: string } };
        };
        errorMessage = axiosError.response?.data?.message || errorMessage;
      }
      setLoginError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Google OAuth handlers
  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      setIsLoading(true);
      setLoginError("");

      const decodeJWT = (token: string) => {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split("")
            .map((c) => {
              return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
            })
            .join(""),
        );
        return JSON.parse(jsonPayload);
      };

      const userInfo = decodeJWT(credentialResponse.credential);

      const googleUser = {
        email: userInfo.email,
        sub: userInfo.sub,
        given_name: userInfo.given_name,
        family_name: userInfo.family_name,
      };

      const response = await googleLogin(googleUser);

      await authContext.login(response.token, response.user);

      // Check for pending invite after login
      handlePostLoginRedirect(response.token, response.user);
    } catch (error) {
      setLoginError("Google login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    setLoginError("Google login failed. Please try again.");
  };

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ""}>
      <div className="h-screen w-screen relative flex overflow-hidden">
        <AnimatedBackground />

        {/* Left Side - Branding & Stats - Hidden on mobile */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="hidden lg:flex lg:w-1/2 relative z-10 flex-col justify-between p-8 xl:p-12 2xl:p-16"
        >
          <div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 xl:mb-12"
              style={{
                backgroundColor: `${colors.desertSaddle}15`,
                border: `1px solid ${colors.desertSaddle}30`,
              }}
            >
              <span
                className="text-xs xl:text-sm font-bold uppercase tracking-widest px-1"
                style={{ color: colors.desertSaddle }}
              >
                Secure • Fast • Reliable
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-['Cormorant_Garamond'] font-light tracking-tight text-5xl xl:text-6xl 2xl:text-7xl mb-4 xl:mb-5 2xl:mb-6 leading-[1.1]"
              style={{ color: colors.espresso }}
            >
              Where
              <span
                className="block italic font-medium mt-1"
                style={{ color: colors.desertSaddle }}
              >
                visionaries unite
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="font-['Inter'] font-light text-base xl:text-lg 2xl:text-xl mb-8 xl:mb-10 2xl:mb-12 max-w-md 2xl:max-w-lg leading-relaxed"
              style={{ color: colors.weatheredSaddle }}
            >
              Join a thriving ecosystem of innovators, creators, and builders.
              Together, we rise higher, move faster, and shape tomorrow.
            </motion.p>

            {/* Stats Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-3 gap-3 xl:gap-4 max-w-md"
            >
              <StatCard icon={Users} value="100" label="Active Members" />
              <StatCard icon={Globe} value="10" label="Active Projects" />
              <StatCard icon={Zap} value="99.9%" label="Uptime" />
            </motion.div>
          </div>

          {/* Elegant tagline at bottom */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8"
          >
            <p
              className="font-['Cormorant_Garamond'] text-lg italic"
              style={{ color: colors.weatheredSaddle }}
            >
              Beyond Project Management....
            </p>
          </motion.div>
        </motion.div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-1/2 relative z-10 flex items-center justify-center p-4 sm:p-6 lg:p-8">
          <StyledCard className="w-full max-w-[90%] sm:max-w-md">
            {/* Logo - Mobile Only */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:hidden text-center mb-6"
            >
              <motion.img
                whileHover={{ scale: 1.08, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                src={logoImg}
                alt="Sthitih Logo"
                className="inline-block w-24 h-10 rounded-xl mb-3 shadow-md object-contain bg-white px-2 py-1"
              />
              <h2
                className="text-xl font-bold"
                style={{ color: colors.espresso }}
              >
                {otpSent ? "Verify" : "Welcome Back"}
              </h2>
            </motion.div>
            
            {/* Logo - Desktop */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="hidden lg:block text-center mb-6"
            >
              <motion.img
                whileHover={{ scale: 1.08, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                src={logoImg}
                alt="Sthitih Logo"
                className="inline-block w-28 h-12 rounded-xl mb-3 shadow-md object-contain bg-white px-3 py-1.5"
              />
              <h2
                className="text-2xl font-bold mb-1"
                style={{ color: colors.espresso }}
              >
                {otpSent ? "Verify your identity" : "Welcome back"}
              </h2>
              <p
                className="text-xs uppercase tracking-wider"
                style={{ color: colors.weatheredSaddle }}
              >
                {otpSent
                  ? "Enter the code sent to your device"
                  : "Sign in to continue your journey"}
              </p>
            </motion.div>

            {/* Success Message */}
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-lg"
                style={{
                  backgroundColor: `${colors.forest}10`,
                  border: `1px solid ${colors.forest}30`,
                  color: colors.forest,
                }}
              >
                <p className="text-xs text-center">{successMessage}</p>
              </motion.div>
            )}

            {/* Error Message */}
            {loginError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-lg"
                style={{
                  backgroundColor: `#EF444410`,
                  border: `1px solid #EF444430`,
                  color: "#EF4444",
                }}
              >
                <p className="text-xs text-center">{loginError}</p>
              </motion.div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <ModernInput
                icon={Mail}
                type="text"
                value={loginId}
                onChange={(e) => {
                  setLoginId(e.target.value);
                  setErrors((prev) => ({ ...prev, loginId: undefined }));
                  setLoginError("");
                }}
                placeholder="Enter your email or username"
                error={errors.loginId}
                disabled={otpSent && isLoading}
                label="Email or Username"
              />

              {otpSent && (
                <ModernInput
                  icon={Lock}
                  type="text"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, "");
                    setOtp(value);
                    setErrors((prev) => ({ ...prev, otp: undefined }));
                    setLoginError("");
                  }}
                  placeholder="Enter 6-digit code"
                  error={errors.otp}
                  label="Verification Code"
                  autoFocus
                  maxLength={6}
                />
              )}

              {/* Remember Me & Links */}
              {!otpSent && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center justify-between"
                >
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 rounded transition-all"
                      style={{
                        accentColor: colors.espresso,
                      }}
                    />
                    <span
                      className="text-xs uppercase tracking-wider"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      Remember me
                    </span>
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs uppercase tracking-wider transition-all hover:underline"
                    style={{ color: colors.desertSaddle }}
                  >
                    Forgot password?
                  </Link>
                </motion.div>
              )}

              {/* OTP Actions */}
              {otpSent && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center justify-between"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp("");
                      setErrors({});
                    }}
                    className="text-xs uppercase tracking-wider transition-all hover:underline"
                    style={{ color: colors.weatheredSaddle }}
                  >
                    ← Use different email
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={isLoading}
                    className="text-xs uppercase tracking-wider transition-all hover:underline disabled:opacity-50"
                    style={{ color: colors.desertSaddle }}
                  >
                    Resend code
                  </button>
                </motion.div>
              )}

              <ModernButton
                type="submit"
                isLoading={isLoading}
                icon={ArrowRight}
                variant="primary"
              >
                {otpSent ? "Verify & Sign In" : "Continue"}
              </ModernButton>
            </form>

            {/* Social Login */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6"
            >
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div
                    className="w-full"
                    style={{
                      borderTop: `1px solid ${colors.weatheredSaddle}20`,
                    }}
                  />
                </div>
                <div className="relative flex justify-center">
                  <span
                    className="px-3 py-1 rounded-full text-xs uppercase tracking-wider"
                    style={{
                      backgroundColor: colors.cream,
                      color: colors.weatheredSaddle,
                    }}
                  >
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {/* Google Login */}
                <div className="flex justify-center">
                  <GoogleLoginButton
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                  />
                </div>

                {/* LinkedIn Login */}
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => linkedInLogin()}
                  disabled={isLoading}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl transition-all"
                  style={{
                    backgroundColor: "white",
                    border: `1px solid ${colors.weatheredSaddle}30`,
                    color: colors.espresso,
                  }}
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                  <span className="text-xs uppercase tracking-wider">
                    LinkedIn
                  </span>
                </motion.button>
              </div>
            </motion.div>

            {/* Sign Up Link */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-5 text-center"
            >
              <p
                className="text-xs uppercase tracking-wider"
                style={{ color: colors.weatheredSaddle }}
              >
                New to the ecosystem?{" "}
                <Link
                  to="/register"
                  className="font-bold transition-all hover:underline"
                  style={{ color: colors.desertSaddle }}
                >
                  Click to Signup
                </Link>
              </p>
            </motion.div>
          </StyledCard>
        </div>
      </div>
    </GoogleOAuthProvider>
  );
};

export default Login;
