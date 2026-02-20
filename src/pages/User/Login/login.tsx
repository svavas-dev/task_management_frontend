// src/pages/User/Login/login.tsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Shield,
  Users,
  TrendingUp,
  CheckCircle,
} from "lucide-react";
import { routes } from "@/config/routes";
import { LoginCredentials } from "@/types/auth";
import { login } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";

// Elegant brown color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.04)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSubtle:
    "linear-gradient(135deg, rgba(139, 105, 73, 0.05), rgba(181, 153, 127, 0.05))",
};

// Pre-generated random values to avoid Math.random() in render
const BUBBLE_POSITIONS = Array.from({ length: 12 }, () => ({
  x: Math.random() * 1000 - 500,
  y: Math.random() * 1000 - 500,
  scale: Math.random() * 0.3 + 0.2,
  duration: Math.random() * 20 + 20,
  targetX: Math.random() * 1000 - 500,
  targetY: Math.random() * 1000 - 500,
}));

const Login: React.FC = () => {
  const navigate = useNavigate();
  const authContext = useAuth();

  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<LoginCredentials>>({});
  const [loginError, setLoginError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoading(true);

    const newErrors: Partial<LoginCredentials> = {};
    if (!credentials.email) newErrors.email = "Email is required";
    if (!credentials.password) newErrors.password = "Password is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    try {
      const response = await login(credentials.email, credentials.password);
      const token = response.token;
      const userData = response.user || {
        id: response.userId,
        email: response.email,
        name: response.name,
        role: response.role,
      };

      authContext.login(token, userData);
      navigate(routes.dashboard);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setLoginError(
        error.response?.data?.message || "Login failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name as keyof LoginCredentials]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (loginError) setLoginError("");
  };

  const features = [
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-level encryption & secure data handling",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Work seamlessly with your entire team",
    },
    {
      icon: TrendingUp,
      title: "Productivity Boost",
      description: "Increase team productivity by 40%",
    },
  ];

  return (
    <div
      className="h-screen flex overflow-hidden"
      style={{ backgroundColor: colors.background }}
    >
      {/* Left Side - Visual Section */}
      <div
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary}, ${colors.accentWarm})`,
        }}
      >
        <div
          className="absolute inset-0"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.1)" }}
        ></div>

        {/* Animated background elements */}
        <div className="absolute inset-0">
          {BUBBLE_POSITIONS.map((bubble, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                backgroundColor: colors.tertiary,
                opacity: 0.1,
                width: "160px",
                height: "160px",
              }}
              initial={{
                x: bubble.x,
                y: bubble.y,
                scale: bubble.scale,
              }}
              animate={{
                x: bubble.targetX,
                y: bubble.targetY,
              }}
              transition={{
                duration: bubble.duration,
                repeat: Infinity,
                repeatType: "reverse",
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 w-full flex flex-col items-center justify-center p-8 text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-md"
          >
            <div className="mb-8">
              <div
                className="inline-flex items-center justify-center w-16 h-16 rounded-xl mb-4"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.15)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                }}
              >
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-3 tracking-tight">
                Welcome to STHITIH
              </h2>
              <p className="text-lg opacity-90 leading-relaxed">
                The modern task management system designed for productive teams
              </p>
            </div>

            {/* Features */}
            <div className="space-y-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                    className="flex items-start"
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.15)",
                          backdropFilter: "blur(8px)",
                          border: "1px solid rgba(255, 255, 255, 0.2)",
                        }}
                      >
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold mb-1 tracking-tight">
                        {feature.title}
                      </h3>
                      <p className="text-sm opacity-90">
                        {feature.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Feature Highlights */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="mt-8 grid grid-cols-2 gap-3"
            >
              <div
                className="p-3 rounded-lg"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              >
                <div className="flex items-center mb-1">
                  <CheckCircle className="w-4 h-4 mr-2 text-white" />
                  <span className="text-sm font-semibold tracking-tight">
                    Real-time Updates
                  </span>
                </div>
                <p className="text-xs opacity-90">Instant collaboration</p>
              </div>
              <div
                className="p-3 rounded-lg"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              >
                <div className="flex items-center mb-1">
                  <CheckCircle className="w-4 h-4 mr-2 text-white" />
                  <span className="text-sm font-semibold tracking-tight">
                    Smart Analytics
                  </span>
                </div>
                <p className="text-xs opacity-90">Data-driven insights</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 lg:p-8 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm"
        >
          {/* Logo */}
          <div className="text-center mb-6">
            <div
              className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-3"
              style={{
                background: colors.gradientPrimary,
                boxShadow: `0 4px 12px ${colors.primary}30`,
              }}
            >
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1
              className="text-2xl font-bold tracking-tight"
              style={{ color: colors.textPrimary }}
            >
              Welcome Back
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
              Sign in to continue to your workspace
            </p>
          </div>

          {/* Login Error Message */}
          {loginError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg"
              style={{
                backgroundColor: `${colors.danger}15`,
                border: `1px solid ${colors.danger}30`,
              }}
            >
              <p className="text-sm" style={{ color: colors.danger }}>
                {loginError}
              </p>
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label
                className="block text-xs font-medium mb-1"
                style={{ color: colors.textSecondary }}
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
                  style={{ color: colors.textTertiary }}
                />
                <input
                  type="email"
                  name="email"
                  value={credentials.email}
                  onChange={handleChange}
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg outline-none transition-all"
                  style={{
                    backgroundColor: colors.background,
                    border: `1px solid ${errors.email ? colors.danger : colors.border}`,
                    color: colors.textPrimary,
                  }}
                  placeholder="Enter your email"
                />
                {errors.email && (
                  <p className="mt-1 text-xs" style={{ color: colors.danger }}>
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                className="block text-xs font-medium mb-1"
                style={{ color: colors.textSecondary }}
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
                  style={{ color: colors.textTertiary }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={credentials.password}
                  onChange={handleChange}
                  className="w-full pl-9 pr-10 py-2.5 text-sm rounded-lg outline-none transition-all"
                  style={{
                    backgroundColor: colors.background,
                    border: `1px solid ${errors.password ? colors.danger : colors.border}`,
                    color: colors.textPrimary,
                  }}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors"
                  style={{ color: colors.textTertiary }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = colors.textPrimary)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = colors.textTertiary)
                  }
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
                {errors.password && (
                  <p className="mt-1 text-xs" style={{ color: colors.danger }}>
                    {errors.password}
                  </p>
                )}
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={credentials.rememberMe}
                  onChange={handleChange}
                  className="w-3.5 h-3.5 rounded"
                  style={{
                    accentColor: colors.primary,
                    borderColor: colors.border,
                  }}
                />
                <span className="ml-2" style={{ color: colors.textSecondary }}>
                  Remember me
                </span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm font-medium transition-colors"
                style={{ color: colors.primary }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = colors.primaryLight)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = colors.primary)
                }
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: colors.gradientPrimary,
                color: "white",
                boxShadow: `0 4px 12px ${colors.primary}30`,
              }}
            >
              {isLoading ? (
                <div
                  className="w-4 h-4 rounded-full animate-spin"
                  style={{
                    border: `2px solid rgba(255, 255, 255, 0.3)`,
                    borderTopColor: "white",
                  }}
                />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center">
            <div
              className="flex-1"
              style={{ borderTop: `1px solid ${colors.divider}` }}
            ></div>
            <span
              className="px-3 text-xs"
              style={{ color: colors.textTertiary }}
            >
              or continue with
            </span>
            <div
              className="flex-1"
              style={{ borderTop: `1px solid ${colors.divider}` }}
            ></div>
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-2">
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: colors.background }}
              whileTap={{ scale: 0.98 }}
              type="button"
              className="flex items-center justify-center p-2.5 text-sm rounded-lg transition-all"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
              }}
            >
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: colors.background }}
              whileTap={{ scale: 0.98 }}
              type="button"
              className="flex items-center justify-center p-2.5 text-sm rounded-lg transition-all"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
              }}
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              GitHub
            </motion.button>
          </div>

          {/* Sign Up Link */}
          <div className="mt-8 text-center">
            <p className="text-sm" style={{ color: colors.textSecondary }}>
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold transition-colors"
                style={{ color: colors.primary }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = colors.primaryLight)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = colors.primary)
                }
              >
                Create an account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
