// src/pages/User/Login/login.tsx
import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Users,
  Globe,
  Zap,
  Fingerprint,
} from "lucide-react";
import { routes } from "@/config/routes";
import { requestOTP, verifyOTP, googleLogin, linkedinLogin } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useLinkedIn } from 'react-linkedin-login-oauth2';

// Modern color palette from your spec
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

// Animated gradient background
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

// Modern glassmorphism card
const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => {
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
            borderColor: isFocused ? colors.terracotta[400] : colors.terracotta[700],
          }}
          transition={{ duration: 0.2 }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${colors.terracotta[900]}80, ${colors.bordeaux[900]}80)`,
            border: `1px solid ${isFocused ? colors.terracotta[400] : colors.terracotta[700]}`,
            boxShadow: isFocused ? `0 0 20px ${colors.terracotta[500]}40` : 'none',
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
              background: 'transparent',
              color: colors.sand[100],
            }}
            placeholder={placeholder}
          />
        </motion.div>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-xs md:text-sm"
            style={{ color: colors.chestnut[400] }}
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
        initial={{ x: '100%' }}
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
            {Icon && <Icon className="w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-1 transition-transform" />}
          </>
        )}
      </span>
    </motion.button>
  );
};

// Stats card component
const StatCard = ({ icon: Icon, value, label }: { icon: React.ElementType; value: string; label: string }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="p-3 md:p-4 rounded-xl backdrop-blur-sm"
      style={{
        background: `${colors.terracotta[900]}60`,
        border: `1px solid ${colors.terracotta[700]}40`,
      }}
    >
      <Icon className="w-4 h-4 md:w-5 md:h-5 mb-1 md:mb-2" style={{ color: colors.sand[300] }} />
      <div className="text-lg md:text-xl font-bold" style={{ color: colors.sand[100] }}>{value}</div>
      <div className="text-xs" style={{ color: colors.sand[400] }}>{label}</div>
    </motion.div>
  );
};

// Google Login Button Component
const GoogleLoginButton = ({ onSuccess, onError }: { onSuccess: (response: any) => void; onError: () => void }) => {
  return (
    <GoogleLogin
      onSuccess={onSuccess}
      onError={onError}
      useOneTap
      theme="filled_black"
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
    clientId: import.meta.env.VITE_LINKEDIN_CLIENT_ID || '',
    redirectUri: `${window.location.origin}/linkedin-callback`,
    scope: 'r_emailaddress r_liteprofile',
    onSuccess: async (code: string) => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/auth/linkedin/callback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code })
        });
        const userData = await response.json();
        
        const result = await linkedinLogin(userData);
        
        authContext.login(result.token, result.user);
        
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

  // Helper function to handle post-login redirect
  const handlePostLoginRedirect = (_token: string, _user: any) => {
    // Check for pending invite
    const pendingInvite = sessionStorage.getItem('pendingInvite');
    
    if (pendingInvite) {
      const { token: inviteToken } = JSON.parse(pendingInvite);
      sessionStorage.removeItem('pendingInvite');
      // Redirect back to accept invite
      navigate(`/accept-invite/${inviteToken}`);
    } else if (location.state?.from) {
      navigate(location.state.from);
    } else {
      navigate(routes.dashboard, { replace: true });
    }
  };

  const validateLoginId = (id: string): boolean => {
    if (!id.trim()) {
      setErrors(prev => ({ ...prev, loginId: "Email or username is required" }));
      return false;
    }
    return true;
  };

  const validateOtp = (code: string): boolean => {
    if (!code.trim()) {
      setErrors(prev => ({ ...prev, otp: "OTP is required" }));
      return false;
    }
    if (code.length < 4 || code.length > 8) {
      setErrors(prev => ({ ...prev, otp: "OTP should be 4-8 characters" }));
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
        setSuccessMessage(`✨ Verification code sent to your ${loginId.includes('@') ? 'email' : 'registered email'}`);
        setOtp("");
        setErrors(prev => ({ ...prev, loginId: undefined }));
      } else {
        const response = await verifyOTP(loginId, otp) as { token: string; user: any };

        if (!response.token || !response.user) {
          throw new Error("Invalid response from server");
        }

        authContext.login(response.token, response.user);
        
        if (rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        }
        
        // Check for pending invite after login
        handlePostLoginRedirect(response.token, response.user);
      }
    } catch (err) {
      let errorMessage = "Authentication failed. Please try again.";
      
      if (err && typeof err === 'object') {
        if ('response' in err) {
          const axiosError = err as { response?: { data?: { message?: string } } };
          errorMessage = axiosError.response?.data?.message || errorMessage;
        } else if ('message' in err) {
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
      setSuccessMessage("✨ Fresh verification code sent!");
      setOtp("");
    } catch (err) {
      let errorMessage = "Failed to resend code. Please try again.";
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response?: { data?: { message?: string } } };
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
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
      };

      const userInfo = decodeJWT(credentialResponse.credential);
      
      const googleUser = {
        email: userInfo.email,
        sub: userInfo.sub,
        given_name: userInfo.given_name,
        family_name: userInfo.family_name
      };
      
      const response = await googleLogin(googleUser);
      
      authContext.login(response.token, response.user);
      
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
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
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
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md mb-8 xl:mb-12"
              style={{
                background: `${colors.terracotta[900]}80`,
                border: `1px solid ${colors.terracotta[700]}60`,
              }}
            >
              <Sparkles className="w-3 h-3 xl:w-4 xl:h-4" style={{ color: colors.sand[300] }} />
              <span className="text-xs xl:text-sm font-medium tracking-wide" style={{ color: colors.sand[200] }}>
                Secure • Fast • Reliable
              </span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-['Cormorant_Garamond'] font-light tracking-tight text-5xl xl:text-6xl 2xl:text-7xl mb-4 xl:mb-5 2xl:mb-6 leading-[1.1]"
              style={{ color: colors.sand[50] }}
            >
              Where
              <span className="block italic font-medium mt-1" style={{ color: colors.sand[300] }}>
                visionaries unite
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="font-['Inter'] font-light text-base xl:text-lg 2xl:text-xl mb-8 xl:mb-10 2xl:mb-12 max-w-md 2xl:max-w-lg leading-relaxed"
              style={{ color: colors.sand[300] }}
            >
              Join a thriving ecosystem of innovators, creators, and builders. Together, we rise higher, move faster, and shape tomorrow.
            </motion.p>

            {/* Stats Grid */}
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

          {/* Elegant tagline at bottom */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8"
          >
            <p className="font-['Cormorant_Garamond'] text-lg italic" style={{ color: colors.sand[500] }}>
              Beyond Project Management....
            </p>
          </motion.div>
        </motion.div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-1/2 relative z-10 flex items-center justify-center p-4 sm:p-6 lg:p-8">
          <GlassCard className="w-full max-w-[90%] sm:max-w-md">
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
              <h2 className="text-xl font-bold" style={{ color: colors.sand[100] }}>
                {otpSent ? "Verify" : "Welcome Back"}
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
              <h2 className="text-2xl font-bold mb-1" style={{ color: colors.sand[100] }}>
                {otpSent ? "Verify your identity" : "Welcome back"}
              </h2>
              <p className="text-xs" style={{ color: colors.sand[400] }}>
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
                  background: `${colors.olive[900]}80`,
                  border: `1px solid ${colors.olive[600]}`,
                }}
              >
                <p className="text-xs text-center" style={{ color: colors.olive[300] }}>
                  {successMessage}
                </p>
              </motion.div>
            )}

            {/* Error Message */}
            {loginError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-lg"
                style={{
                  background: `${colors.chestnut[900]}80`,
                  border: `1px solid ${colors.chestnut[600]}`,
                }}
              >
                <p className="text-xs text-center" style={{ color: colors.chestnut[300] }}>
                  {loginError}
                </p>
              </motion.div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <ModernInput
                icon={Mail}
                type="text"
                value={loginId}
                onChange={(e) => {
                  setLoginId(e.target.value);
                  setErrors(prev => ({ ...prev, loginId: undefined }));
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
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    setOtp(value);
                    setErrors(prev => ({ ...prev, otp: undefined }));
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
                        accentColor: colors.terracotta[500],
                      }}
                    />
                    <span className="text-xs" style={{ color: colors.sand[300] }}>
                      Remember me
                    </span>
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs transition-all hover:underline"
                    style={{ color: colors.terracotta[300] }}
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
                    className="text-xs transition-all hover:underline"
                    style={{ color: colors.sand[400] }}
                  >
                    ← Use different email
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={isLoading}
                    className="text-xs transition-all hover:underline disabled:opacity-50"
                    style={{ color: colors.terracotta[300] }}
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
                  <div className="w-full" style={{ borderTop: `1px solid ${colors.terracotta[700]}40` }} />
                </div>
                <div className="relative flex justify-center">
                  <span 
                    className="px-3 py-1 rounded-full backdrop-blur-sm text-xs"
                    style={{
                      background: colors.terracotta[900],
                      color: colors.sand[400],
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
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl transition-all backdrop-blur-sm"
                  style={{
                    background: `${colors.terracotta[900]}60`,
                    border: `1px solid ${colors.terracotta[700]}40`,
                    color: colors.sand[200],
                  }}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  <span className="text-xs">LinkedIn</span>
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
              <p className="text-xs" style={{ color: colors.sand[400] }}>
                New to the ecosystem?{" "}
                <Link
                  to="/register"
                  className="font-semibold transition-all hover:underline"
                  style={{ color: colors.terracotta[300] }}
                >
                  Join the movement
                </Link>
              </p>
            </motion.div>
          </GlassCard>
        </div>
      </div>
    </GoogleOAuthProvider>
  );
};

export default Login;