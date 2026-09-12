// src/pages/User/Register/register.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import logoImg from "@/assets/Sthitih_Logo.png";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Users,
  Globe,
  Zap,
  Eye,
  EyeOff,
} from "lucide-react";
import { routes } from "@/config/routes";
import { registerTeam } from "@/services/auth.service";

// Savanna Earthy Palette (matching login)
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

// Styled card component (replaces GlassCard but matches design naming)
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
  id,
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
  id: string;
  rightElement?: React.ReactNode;
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-2">
      {label && (
        <motion.label
          htmlFor={id}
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
          className="relative rounded-xl overflow-hidden border flex items-center"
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
            id={id}
            type={type}
            value={value}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            autoFocus={autoFocus}
            maxLength={maxLength}
            className={`w-full pl-12 ${rightElement ? "pr-12" : "pr-4"} py-3.5 md:py-4 text-sm md:text-base outline-none transition-all duration-300 disabled:opacity-50`}
            style={{
              background: "transparent",
              color: colors.espresso,
            }}
            placeholder={placeholder}
            aria-label={label || placeholder}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
          />
          {rightElement && (
            <div className="absolute right-3.5 top-1/2 transform -translate-y-1/2 flex items-center">
              {rightElement}
            </div>
          )}
        </motion.div>
        {error && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-xs md:text-sm"
            style={{ color: "#EF4444" }}
            role="alert"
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

// Main Register Component - UPDATED with invite flow
const Register: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Helper to extract initial invite data synchronously without waiting for useEffect
  const getInitialInviteState = () => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const queryToken = searchParams.get("token");
      const queryRole = searchParams.get("role");
      const queryEmail = searchParams.get("email");
      const returnTo = searchParams.get("returnTo");

      if (queryToken && queryToken.startsWith("ey")) {
        return {
          token: queryToken,
          returnUrl: returnTo || `/accept-invite/${queryToken}${window.location.search}`,
          inviteData: {
            invite: {
              role: queryRole || (queryRole?.toLowerCase().includes("mentor") ? "Faculty Advisor / Mentor" : "Student Participant"),
              type: "institution_qr",
            },
          },
        };
      }

      let resolvedToken = queryToken;
      if (!resolvedToken && returnTo && returnTo.includes("/accept-invite/")) {
        const match = returnTo.match(/\/accept-invite\/([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
          resolvedToken = match[1];
        }
      }

      const stored = sessionStorage.getItem("pendingInvite") || localStorage.getItem("pendingInvite");
      if (stored) {
        return JSON.parse(stored);
      }

      if (resolvedToken) {
        const isMentor = queryRole === 'mentor' || queryRole === 'faculty' || queryRole?.toLowerCase().includes('mentor');
        const roleLabel = isMentor ? 'Faculty Advisor / Mentor' : 'Student Participant';
        return {
          token: resolvedToken,
          returnUrl: returnTo || `/accept-invite/${resolvedToken}${window.location.search}`,
          inviteData: {
            invite: {
              email: queryEmail || "",
              role: roleLabel,
              project: {
                title: "Sthitih Event Platform",
              },
            },
          },
        };
      }
    } catch (_) {}
    return null;
  };

  const initialInvite = getInitialInviteState();
  const initialParams = new URLSearchParams(window.location.search);
  const initialEmail = initialParams.get("email") || initialInvite?.inviteData?.invite?.email || "";
  const initialName = initialParams.get("name") || initialInvite?.inviteData?.invite?.recipientName || "";
  const nameParts = initialName.trim().split(/\s+/).filter(Boolean);
  const initialFirst = nameParts[0] || "";
  const initialMiddle = nameParts.length >= 3 ? nameParts.slice(1, -1).join(" ") : "";
  const initialLast = nameParts.length >= 2 ? nameParts[nameParts.length - 1] : "";

  // Form state - lazy initialized to avoid empty render or hard-refresh requirement
  const [firstName, setFirstName] = useState(() => initialFirst);
  const [middleName, setMiddleName] = useState(() => initialMiddle);
  const [lastName, setLastName] = useState(() => initialLast);
  const [email, setEmail] = useState(() => initialEmail);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Pending invite state
  const [pendingInvite, setPendingInvite] = useState<{
    token: string;
    inviteData: any;
  } | null>(() => initialInvite);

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

  // Check for pending invite or QR code token on mount
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const queryToken = searchParams.get("token");
    const queryRole = searchParams.get("role");
    const queryEmail = searchParams.get("email");
    const queryName = searchParams.get("name");
    const returnTo = searchParams.get("returnTo");

    // 1. Institution QR code token check
    if (queryToken && queryToken.startsWith("ey")) {
      const inviteData = {
        token: queryToken,
        returnUrl: returnTo || `/accept-invite/${queryToken}${location.search}`,
        inviteData: {
          invite: {
            role: queryRole || "participant",
            type: "institution_qr",
          },
        },
      };
      try {
        sessionStorage.setItem("pendingInvite", JSON.stringify(inviteData));
        localStorage.setItem("pendingInvite", JSON.stringify(inviteData));
      } catch {}
      setPendingInvite(inviteData);
      return;
    }

    // 2. Token resolution from ?token or from ?returnTo=/accept-invite/<token>
    let resolvedToken = queryToken;
    if (!resolvedToken && returnTo && returnTo.includes("/accept-invite/")) {
      const match = returnTo.match(/\/accept-invite\/([a-zA-Z0-9_.-]+)/);
      if (match && match[1]) {
        resolvedToken = match[1];
      }
    }

    // 3. Resolve pending invite from sessionStorage, localStorage, router state, or URL fallback
    let storedInviteStr: string | null = null;
    try {
      storedInviteStr = sessionStorage.getItem("pendingInvite") || localStorage.getItem("pendingInvite");
    } catch (_) {}
    const stateInvite = location.state;
    let resolvedInvite: any = null;

    if (storedInviteStr) {
      try {
        resolvedInvite = JSON.parse(storedInviteStr);
        setPendingInvite(resolvedInvite);
      } catch (e) {
        console.warn("Failed to parse storedInvite:", e);
      }
    } else if (stateInvite?.inviteToken) {
      resolvedInvite = {
        token: stateInvite.inviteToken,
        returnUrl: stateInvite.returnUrl || returnTo || `/accept-invite/${stateInvite.inviteToken}`,
        inviteData: stateInvite.inviteData,
      };
      try {
        sessionStorage.setItem("pendingInvite", JSON.stringify(resolvedInvite));
        localStorage.setItem("pendingInvite", JSON.stringify(resolvedInvite));
      } catch {}
      setPendingInvite(resolvedInvite);
    } else if (resolvedToken) {
      const isMentor = queryRole === 'mentor' || queryRole === 'faculty' || queryRole?.toLowerCase().includes('mentor');
      const roleLabel = isMentor ? 'Faculty Advisor / Mentor' : 'Student Participant';
      resolvedInvite = {
        token: resolvedToken,
        returnUrl: returnTo || `/accept-invite/${resolvedToken}${location.search}`,
        inviteData: {
          invite: {
            email: queryEmail || "",
            role: roleLabel,
            project: {
              title: "Sthitih Event Platform",
            },
          },
        },
      };
      setPendingInvite(resolvedInvite);
      try {
        sessionStorage.setItem("pendingInvite", JSON.stringify(resolvedInvite));
        localStorage.setItem("pendingInvite", JSON.stringify(resolvedInvite));
      } catch {}
    }

    // 4. Pre-fill Email safely
    const emailToSet = queryEmail || resolvedInvite?.inviteData?.invite?.email || stateInvite?.email;
    if (emailToSet && typeof emailToSet === "string") {
      setEmail(emailToSet.trim());
    }

    // 5. Pre-fill Full Name safely
    const nameToSet = queryName || stateInvite?.name || resolvedInvite?.inviteData?.invite?.recipientName;
    if (nameToSet && typeof nameToSet === "string") {
      const parts = nameToSet.trim().split(/\s+/).filter(Boolean);
      if (parts.length === 1) {
        setFirstName(parts[0]);
      } else if (parts.length === 2) {
        setFirstName(parts[0]);
        setLastName(parts[1]);
      } else if (parts.length >= 3) {
        setFirstName(parts[0]);
        setMiddleName(parts.slice(1, -1).join(" "));
        setLastName(parts[parts.length - 1]);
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
const handleSuccessfulRegistration = async (_response: any) => {
  try {
    const searchParams = new URLSearchParams(location.search);
    const returnTo = searchParams.get("returnTo");
    const destination = returnTo || (pendingInvite as any)?.returnUrl || (pendingInvite?.token ? `/accept-invite/${pendingInvite.token}` : null);

    // ==============================
    // INVITE FLOW
    // ==============================

    if (destination || pendingInvite?.token) {

      const inviteToken = pendingInvite?.token || "";
      const finalDestination = destination || `/accept-invite/${inviteToken}`;

      setSuccessMessage(
        "Account created successfully! Please login to continue."
      );

      try {
        sessionStorage.setItem("postLoginReturnTo", finalDestination);
      } catch (_) {}

      setTimeout(() => {
        navigate(`/login?returnTo=${encodeURIComponent(finalDestination)}&email=${encodeURIComponent(email)}`, {
          replace: true,
          state: {
            from: finalDestination,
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
      const isInstQrToken = Boolean(pendingInvite?.token && pendingInvite.token.startsWith("ey"));
      const searchParams = new URLSearchParams(location.search);
      const returnToParam = searchParams.get("returnTo");
      const isEventInvite = Boolean(
        (pendingInvite?.inviteData?.invite as any)?.isEvent ||
        (returnToParam && returnToParam.includes("/accept-invite/")) ||
        searchParams.get("eventId") ||
        (pendingInvite?.inviteData?.invite?.role &&
          (pendingInvite.inviteData.invite.role.includes("Student") ||
           pendingInvite.inviteData.invite.role.includes("Faculty") ||
           pendingInvite.inviteData.invite.role.includes("Mentor") ||
           pendingInvite.inviteData.invite.role.includes("Participant")))
      );

      const queryRole = searchParams.get("role") || "";
      const rawRole = (pendingInvite?.inviteData?.invite as any)?.rawRole || pendingInvite?.inviteData?.invite?.role || queryRole || "participant";
      const isMentor = rawRole.toLowerCase().includes("mentor") || rawRole.toLowerCase().includes("faculty") || rawRole.toLowerCase().includes("advisor");
      const normalizedRole = isMentor ? "mentor" : "participant";

      const response = await registerTeam({
        Firstname: firstName,
        firstname: firstName,
        middlename: middleName || undefined,
        lastname: lastName,
        Lastname: lastName,
        email: email,
        username: username,
        password: password,
        role: isEventInvite ? normalizedRole : (pendingInvite?.inviteData?.invite?.role || "participant"),
        invitationToken: (isInstQrToken || isEventInvite) ? undefined : pendingInvite?.token,
      });

      await handleSuccessfulRegistration(response);
    } catch (err) {
      let errorMessage = "Registration failed. Please try again.";

      if (err && typeof err === "object") {
        if ("response" in err) {
          const axiosError = err as {
            response?: { status?: number; data?: { message?: string } };
          };
          errorMessage = axiosError.response?.data?.message || errorMessage;

          // If account already exists on Central IAM, guide user to login
          const isAlreadyRegistered = axiosError.response?.status === 409 ||
            errorMessage.toLowerCase().includes("already") ||
            errorMessage.toLowerCase().includes("exist");

          if (isAlreadyRegistered) {
            setRegisterError("An account with this email already exists. Redirecting to sign in...");
            setTimeout(() => {
              const searchParams = new URLSearchParams(location.search);
              const returnToParam = searchParams.get("returnTo");
              const destination = returnToParam || (pendingInvite?.token ? `/accept-invite/${pendingInvite.token}` : "/user-dashboard");
              navigate(`/login?returnTo=${encodeURIComponent(destination)}&email=${encodeURIComponent(email)}`, { replace: true });
            }, 1200);
            return;
          }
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
              Join 10,000+ Members
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-['Cormorant_Garamond'] font-light tracking-tight text-5xl xl:text-6xl 2xl:text-7xl mb-4 xl:mb-5 2xl:mb-6 leading-[1.1]"
            style={{ color: colors.espresso }}
          >
            Start your
            <span
              className="block italic font-medium mt-1"
              style={{ color: colors.desertSaddle }}
            >
              journey today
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

      {/* Right Side - Register Form */}
      <div className="w-full lg:w-1/2 relative z-10 flex items-start justify-center p-4 sm:p-6 lg:p-8 overflow-y-auto pt-8 lg:pt-12">
        <GlassCard className="w-full max-w-[90%] sm:max-w-md my-8">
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
              Create Account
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
              Join the community
            </h2>
            <p className="text-xs uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>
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
                backgroundColor: `${colors.desertSaddle}10`,
                border: `1px solid ${colors.desertSaddle}30`,
                color: colors.espresso,
              }}
            >
              <p
                className="text-xs text-center font-semibold"
                style={{ color: colors.espresso }}
              >
                ✨ You've been invited to join{" "}
                <strong>{inviteInfo.project?.title}</strong> as{" "}
                <strong>{inviteInfo.role}</strong>
              </p>
              <p
                className="text-xs text-center mt-1"
                style={{ color: colors.weatheredSaddle }}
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
                backgroundColor: `${colors.forest}10`,
                border: `1px solid ${colors.forest}30`,
                color: colors.forest,
              }}
            >
              <p className="text-xs text-center">{successMessage}</p>
            </motion.div>
          )}

          {/* Error Message */}
          {registerError && (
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
              <p className="text-xs text-center">{registerError}</p>
            </motion.div>
          )}

          {/* Register Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name fields */}
            <div>
              <label
                className="block text-xs font-bold uppercase tracking-wider mb-2"
                style={{ color: colors.espresso }}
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
              type={showPassword ? "text" : "password"}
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
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 rounded-md text-stone-500 hover:text-stone-800 transition-colors focus:outline-none cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-stone-500" />
                  ) : (
                    <Eye className="w-4 h-4 text-stone-500" />
                  )}
                </button>
              }
            />

            <ModernInput
              id="confirm-password"
              icon={Lock}
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }}
              placeholder="Confirm your password"
              error={errors.confirmPassword}
              label="Confirm Password"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="p-1 rounded-md text-stone-500 hover:text-stone-800 transition-colors focus:outline-none cursor-pointer"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4 text-stone-500" />
                  ) : (
                    <Eye className="w-4 h-4 text-stone-500" />
                  )}
                </button>
              }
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
                  accentColor: colors.desertSaddle,
                }}
              />
              <div>
                <label
                  htmlFor="terms-checkbox"
                  className="text-xs cursor-pointer"
                  style={{ color: colors.weatheredSaddle }}
                >
                  I agree to the{" "}
                  <Link
                    to="/terms"
                    className="font-semibold hover:underline"
                    style={{ color: colors.desertSaddle }}
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    to="/privacy"
                    className="font-semibold hover:underline"
                    style={{ color: colors.desertSaddle }}
                  >
                    Privacy Policy
                  </Link>
                </label>
                {errors.terms && (
                  <p
                    id="terms-error"
                    className="mt-1 text-xs"
                    style={{ color: "#EF4444" }}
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
            <p className="text-xs" style={{ color: colors.weatheredSaddle }}>
              Already have an account?{" "}
              <Link
                to={
                  pendingInvite
                    ? `/login?invite=${pendingInvite.token}`
                    : "/login"
                }
                className="font-semibold transition-all hover:underline"
                style={{ color: colors.desertSaddle }}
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
