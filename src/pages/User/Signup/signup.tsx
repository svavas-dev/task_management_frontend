// src/pages/User/Register/register.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  Users,
  Globe,
  Zap,
  Fingerprint,
} from "lucide-react";
import { routes } from "@/config/routes";
import { registerTeam } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";

// Modern color palette (keep as is)
const colors = {
  terracotta: {
    50: "#f7efee",
    100: "#eededd",
    200: "#debeba",
    300: "#cd9d98",
    400: "#bd7c75",
    500: "#ac5c53",
    600: "#8a4942",
    700: "#673732",
    800: "#452521",
    900: "#221211",
    950: "#180d0c",
  },
  sand: {
    50: "#f7f5ed",
    100: "#f0ebdb",
    200: "#e1d6b7",
    300: "#d2c293",
    400: "#c3ae6f",
    500: "#b49a4b",
    600: "#907b3c",
    700: "#6c5c2d",
    800: "#483d1e",
    900: "#241f0f",
    950: "#19160b",
  },
  bordeaux: {
    50: "#fbe9ec",
    100: "#f7d4d9",
    200: "#efa9b3",
    300: "#e77e8e",
    400: "#df5368",
    500: "#d72842",
    600: "#ac2035",
    700: "#811828",
    800: "#56101a",
    900: "#2b080d",
    950: "#1e0609",
  },
  olive: {
    50: "#f3f4f0",
    100: "#e6e9e2",
    200: "#ced4c4",
    300: "#b5bea7",
    400: "#9ca88a",
    500: "#83936c",
    600: "#697557",
    700: "#4f5841",
    800: "#353b2b",
    900: "#1a1d16",
    950: "#12150f",
  },
  chestnut: {
    50: "#f9edeb",
    100: "#f3dbd8",
    200: "#e7b7b1",
    300: "#db938a",
    400: "#cf7063",
    500: "#c34c3c",
    600: "#9c3d30",
    700: "#752d24",
    800: "#4e1e18",
    900: "#270f0c",
    950: "#1b0b08",
  },
};

// Floating particles (keep as is)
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
            background: `radial-gradient(circle, ${colors.sand[300]}40, transparent)`,
            boxShadow: `0 0 ${particle.size * 2}px ${colors.terracotta[200]}30`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 15, 0],
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.5, 0.2],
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

// Animated background (keep as is)
const AnimatedBackground = () => {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${colors.bordeaux[950]} 0%, ${colors.terracotta[900]} 50%, ${colors.bordeaux[900]} 100%)`,
        }}
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 1, -1, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 30% 50%, ${colors.chestnut[800]}40 0%, transparent 50%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 70% 30%, ${colors.sand[700]}30 0%, transparent 50%)`,
        }}
      />
      <FloatingParticles />
    </div>
  );
};

// Modern glassmorphism card (keep as is)
const GlassCard = ({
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
      className={`relative backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-2xl ${className}`}
      style={{
        background: `linear-gradient(135deg, ${colors.terracotta[950]}cc, ${colors.bordeaux[950]}cc)`,
        border: `1px solid ${colors.terracotta[700]}40`,
        boxShadow: `0 25px 50px -12px ${colors.bordeaux[950]}, 0 0 0 1px ${colors.terracotta[600]}20 inset`,
      }}
    >
      {children}
    </motion.div>
  );
};

// Modern input component (keep as is)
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
  id,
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
  id: string;
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-2">
      {label && (
        <motion.label
          htmlFor={id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="block text-sm font-medium"
          style={{ color: colors.sand[200] }}
        >
          {label}
        </motion.label>
      )}
      <div className="relative">
        <motion.div
          animate={{
            scale: isFocused ? 1.02 : 1,
            borderColor: isFocused
              ? colors.terracotta[400]
              : colors.terracotta[700],
          }}
          transition={{ duration: 0.2 }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${colors.terracotta[900]}80, ${colors.bordeaux[900]}80)`,
            border: `1px solid ${isFocused ? colors.terracotta[400] : colors.terracotta[700]}`,
            boxShadow: isFocused
              ? `0 0 20px ${colors.terracotta[500]}40`
              : "none",
          }}
        >
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
            <Icon
              className="w-5 h-5 transition-all duration-300"
              style={{
                color: isFocused ? colors.terracotta[300] : colors.sand[400],
              }}
            />
          </div>
          <input
            id={id}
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
              color: colors.sand[100],
            }}
            placeholder={placeholder}
            aria-label={label || placeholder}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
          />
        </motion.div>
        {error && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-xs md:text-sm"
            style={{ color: colors.chestnut[400] }}
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </div>
    </div>
  );
};

// Modern button component (keep as is)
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
  const gradients = {
    primary: `linear-gradient(135deg, ${colors.terracotta[500]}, ${colors.chestnut[500]})`,
    secondary: `linear-gradient(135deg, ${colors.sand[600]}, ${colors.olive[600]})`,
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className="w-full relative overflow-hidden rounded-2xl py-3.5 md:py-4 px-6 font-semibold text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
      style={{
        background: gradients[variant],
        boxShadow: `0 10px 30px -10px ${colors.terracotta[700]}`,
      }}
    >
      <motion.div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${colors.terracotta[400]}, ${colors.chestnut[400]})`,
        }}
        initial={{ x: "100%" }}
        whileHover={{ x: 0 }}
        transition={{ duration: 0.3 }}
      />
      <span className="relative z-10 flex items-center justify-center gap-2 text-sm md:text-base">
        {isLoading ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
          />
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

// Stats card component (keep as is)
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
      className="p-3 md:p-4 rounded-xl backdrop-blur-sm"
      style={{
        background: `${colors.terracotta[900]}60`,
        border: `1px solid ${colors.terracotta[700]}40`,
      }}
    >
      <Icon
        className="w-4 h-4 md:w-5 md:h-5 mb-1 md:mb-2"
        style={{ color: colors.sand[300] }}
      />
      <div
        className="text-lg md:text-xl font-bold"
        style={{ color: colors.sand[100] }}
      >
        {value}
      </div>
      <div className="text-xs" style={{ color: colors.sand[400] }}>
        {label}
      </div>
    </motion.div>
  );
};

// Main Register Component - UPDATED with invite flow
const Register: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const authContext = useAuth();

  // Form state
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Pending invite state
  const [pendingInvite, setPendingInvite] = useState<{
    token: string;
    inviteData: any;
  } | null>(null);

  // Validation errors
  const [errors, setErrors] = useState<{
    firstName?: string;
    middleName?: string;
    lastName?: string;
    email?: string;
    username?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
  }>({});

  // Check for pending invite on mount
  useEffect(() => {
    // Check sessionStorage for pending invite
    const storedInvite = sessionStorage.getItem("pendingInvite");
    const stateInvite = location.state;

    if (storedInvite) {
      const invite = JSON.parse(storedInvite);
      setPendingInvite(invite);

      // Pre-fill email if available
      if (invite.inviteData?.invite?.email) {
        setEmail(invite.inviteData.invite.email);
      }
    } else if (stateInvite?.inviteToken) {
      // Also check state for invite token
      const inviteData = {
        token: stateInvite.inviteToken,
        inviteData: stateInvite.inviteData,
      };
      sessionStorage.setItem("pendingInvite", JSON.stringify(inviteData));
      setPendingInvite(inviteData);

      // Pre-fill email if available
      if (stateInvite.email) {
        setEmail(stateInvite.email);
      }
    }
  }, [location]);

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    if (!firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Invalid email format";
    }

    if (!username.trim()) {
      newErrors.username = "Username is required";
    } else if (username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!agreeTerms) {
      newErrors.terms = "You must agree to the terms";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle successful registration and auto-login
  // Handle successful registration and auto-login
const handleSuccessfulRegistration = async (response: any) => {
  try {

    // ==============================
    // INVITE FLOW
    // ==============================

    if (pendingInvite?.token) {

      const inviteToken = pendingInvite.token;

      setSuccessMessage(
        "Account created successfully! Please login to continue."
      );

      setTimeout(() => {

        navigate("/login", {
          replace: true,
          state: {
            from: `/accept-invite/${inviteToken}`,
            inviteToken: inviteToken,
            email: email,
          },
        });

      }, 1500);

      return;
    }

    // ==============================
    // NORMAL FLOW
    // ==============================

    setSuccessMessage(
      "Account created successfully! Redirecting to login..."
    );

    setTimeout(() => {

      navigate(routes.login, {
        replace: true,
      });

    }, 2000);

  } catch (err) {

    console.error(
      "Post-registration handling failed:",
      err
    );

    setSuccessMessage(
      "Account created successfully! Please login to continue."
    );

    setTimeout(() => {

      navigate(routes.login, {
        replace: true,
      });

    }, 2000);
  }
};

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setRegisterError("");
    setSuccessMessage("");

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const response = await registerTeam({
        Firstname: firstName,
        middlename: middleName || undefined,
        lastname: lastName,
        email: email,
        username: username,
        password: password,
      });

      await handleSuccessfulRegistration(response);
    } catch (err) {
      let errorMessage = "Registration failed. Please try again.";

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

      setRegisterError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Show invite info banner if coming from invite
  const showInviteBanner = pendingInvite && pendingInvite.inviteData?.invite;
  const inviteInfo = pendingInvite?.inviteData?.invite;

  return (
    <div className="h-screen w-screen relative flex overflow-hidden">
      <AnimatedBackground />

      {/* Left Side - Branding & Stats */}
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
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md mb-8 xl:mb-12"
            style={{
              background: `${colors.terracotta[900]}80`,
              border: `1px solid ${colors.terracotta[700]}60`,
            }}
          >
            <Sparkles
              className="w-3 h-3 xl:w-4 xl:h-4"
              style={{ color: colors.sand[300] }}
            />
            <span
              className="text-xs xl:text-sm font-medium tracking-wide"
              style={{ color: colors.sand[200] }}
            >
              Join 10,000+ Members
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-['Cormorant_Garamond'] font-light tracking-tight text-5xl xl:text-6xl 2xl:text-7xl mb-4 xl:mb-5 2xl:mb-6 leading-[1.1]"
            style={{ color: colors.sand[50] }}
          >
            Start your
            <span
              className="block italic font-medium mt-1"
              style={{ color: colors.sand[300] }}
            >
              journey today
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="font-['Inter'] font-light text-base xl:text-lg 2xl:text-xl mb-8 xl:mb-10 2xl:mb-12 max-w-md 2xl:max-w-lg leading-relaxed"
            style={{ color: colors.sand[300] }}
          >
            Join a thriving ecosystem of innovators, creators, and builders.
            Together, we rise higher, move faster, and shape tomorrow.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-3 gap-3 xl:gap-4 max-w-md"
          >
            <StatCard icon={Users} value="10k+" label="Active Members" />
            <StatCard icon={Globe} value="50+" label="Countries" />
            <StatCard icon={Zap} value="99.9%" label="Uptime" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8"
        >
          <p
            className="font-['Cormorant_Garamond'] text-lg italic"
            style={{ color: colors.sand[500] }}
          >
            "Together, we rise."
          </p>
        </motion.div>
      </motion.div>

      {/* Right Side - Register Form */}
      <div className="w-full lg:w-1/2 relative z-10 flex items-start justify-center p-4 sm:p-6 lg:p-8 overflow-y-auto pt-8 lg:pt-12">
        <GlassCard className="w-full max-w-[90%] sm:max-w-md my-8">
          {/* Logo - Mobile Only */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:hidden text-center mb-6"
          >
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-3"
              style={{
                background: `linear-gradient(135deg, ${colors.terracotta[500]}, ${colors.chestnut[500]})`,
                boxShadow: `0 10px 30px -10px ${colors.terracotta[600]}`,
              }}
            >
              <Fingerprint className="w-6 h-6 text-white" />
            </motion.div>
            <h2
              className="text-xl font-bold"
              style={{ color: colors.sand[100] }}
            >
              Create Account
            </h2>
          </motion.div>

          {/* Logo - Desktop */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="hidden lg:block text-center mb-6"
          >
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3"
              style={{
                background: `linear-gradient(135deg, ${colors.terracotta[500]}, ${colors.chestnut[500]})`,
                boxShadow: `0 10px 30px -10px ${colors.terracotta[600]}`,
              }}
            >
              <Fingerprint className="w-7 h-7 text-white" />
            </motion.div>
            <h2
              className="text-2xl font-bold mb-1"
              style={{ color: colors.sand[100] }}
            >
              Join the community
            </h2>
            <p className="text-xs" style={{ color: colors.sand[400] }}>
              Get started with your free account
            </p>
          </motion.div>

          {/* Invite Banner - Show if coming from invite */}
          {showInviteBanner && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg"
              style={{
                background: `${colors.terracotta[800]}80`,
                border: `1px solid ${colors.terracotta[600]}`,
              }}
            >
              <p
                className="text-xs text-center"
                style={{ color: colors.sand[300] }}
              >
                ✨ You've been invited to join{" "}
                <strong>{inviteInfo.project?.title}</strong> as{" "}
                <strong>{inviteInfo.role}</strong>
              </p>
              <p
                className="text-xs text-center mt-1"
                style={{ color: colors.sand[400] }}
              >
                Create an account to accept the invitation
              </p>
            </motion.div>
          )}

          {/* Success Message */}
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg"
              style={{
                background: `${colors.olive[900]}80`,
                border: `1px solid ${colors.olive[600]}`,
              }}
            >
              <p
                className="text-xs text-center"
                style={{ color: colors.olive[300] }}
              >
                {successMessage}
              </p>
            </motion.div>
          )}

          {/* Error Message */}
          {registerError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg"
              style={{
                background: `${colors.chestnut[900]}80`,
                border: `1px solid ${colors.chestnut[600]}`,
              }}
            >
              <p
                className="text-xs text-center"
                style={{ color: colors.chestnut[300] }}
              >
                {registerError}
              </p>
            </motion.div>
          )}

          {/* Register Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name fields */}
            <div>
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: colors.sand[200] }}
              >
                Full Name
              </label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <ModernInput
                    id="first-name"
                    icon={User}
                    type="text"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      setErrors((prev) => ({ ...prev, firstName: undefined }));
                    }}
                    placeholder="First"
                    error={errors.firstName}
                  />
                </div>
                <div>
                  <ModernInput
                    id="middle-name"
                    icon={User}
                    type="text"
                    value={middleName}
                    onChange={(e) => {
                      setMiddleName(e.target.value);
                      setErrors((prev) => ({ ...prev, middleName: undefined }));
                    }}
                    placeholder="Middle"
                    error={errors.middleName}
                  />
                </div>
                <div>
                  <ModernInput
                    id="last-name"
                    icon={User}
                    type="text"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      setErrors((prev) => ({ ...prev, lastName: undefined }));
                    }}
                    placeholder="Last"
                    error={errors.lastName}
                  />
                </div>
              </div>
            </div>

            <ModernInput
              id="email"
              icon={Mail}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: undefined }));
                setRegisterError("");
              }}
              placeholder="Enter your email"
              error={errors.email}
              label="Email Address"
            />

            <ModernInput
              id="username"
              icon={User}
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(
                  e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                );
                setErrors((prev) => ({ ...prev, username: undefined }));
              }}
              placeholder="Choose a username"
              error={errors.username}
              label="Username"
            />

            <ModernInput
              id="password"
              icon={Lock}
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({
                  ...prev,
                  password: undefined,
                  confirmPassword: undefined,
                }));
              }}
              placeholder="Create a password"
              error={errors.password}
              label="Password"
            />

            <ModernInput
              id="confirm-password"
              icon={Lock}
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }}
              placeholder="Confirm your password"
              error={errors.confirmPassword}
              label="Confirm Password"
            />

            {/* Terms Agreement */}
            <div className="flex items-start gap-2">
              <input
                id="terms-checkbox"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => {
                  setAgreeTerms(e.target.checked);
                  setErrors((prev) => ({ ...prev, terms: undefined }));
                }}
                className="w-3.5 h-3.5 mt-1 rounded transition-all"
                style={{
                  accentColor: colors.terracotta[500],
                }}
              />
              <div>
                <label
                  htmlFor="terms-checkbox"
                  className="text-xs cursor-pointer"
                  style={{ color: colors.sand[300] }}
                >
                  I agree to the{" "}
                  <Link
                    to="/terms"
                    className="font-semibold hover:underline"
                    style={{ color: colors.terracotta[300] }}
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    to="/privacy"
                    className="font-semibold hover:underline"
                    style={{ color: colors.terracotta[300] }}
                  >
                    Privacy Policy
                  </Link>
                </label>
                {errors.terms && (
                  <p
                    id="terms-error"
                    className="mt-1 text-xs"
                    style={{ color: colors.chestnut[400] }}
                    role="alert"
                  >
                    {errors.terms}
                  </p>
                )}
              </div>
            </div>

            <ModernButton
              type="submit"
              isLoading={isLoading}
              icon={ArrowRight}
              variant="primary"
            >
              {pendingInvite
                ? "Create Account & Accept Invitation"
                : "Create Account"}
            </ModernButton>
          </form>

          {/* Sign In Link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-5 text-center"
          >
            <p className="text-xs" style={{ color: colors.sand[400] }}>
              Already have an account?{" "}
              <Link
                to={
                  pendingInvite
                    ? `/login?invite=${pendingInvite.token}`
                    : "/login"
                }
                className="font-semibold transition-all hover:underline"
                style={{ color: colors.terracotta[300] }}
              >
                Sign in
              </Link>
            </p>
          </motion.div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Register;
