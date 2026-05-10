// src/pages/FunctionalMentor/Login/mentorLogin.tsx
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
  Fingerprint,
} from "lucide-react";
import { routes } from "@/config/routes";
import { useAuth } from "@/hooks/useAuth";

// Savanna Earthy Palette
const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const AnimatedBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <div className="absolute inset-0" style={{ backgroundColor: colors.beige }}></div>
    {[...Array(15)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute rounded-full opacity-10"
        style={{
          width: Math.random() * 200 + 50,
          height: Math.random() * 200 + 50,
          backgroundColor: colors.weatheredSaddle,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
        }}
        animate={{
          y: [0, -100, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: Math.random() * 20 + 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    ))}
    <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 70% 30%, ${colors.desertSaddle}10 0%, transparent 60%)` }}></div>
  </div>
);

const ModernInput = ({
  icon: Icon,
  type,
  value,
  onChange,
  placeholder,
  label,
  autoFocus,
  maxLength,
  disabled,
}: any) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider" style={{ color: colors.espresso }}>
        {label}
      </label>
      <div className="relative">
        <motion.div
          animate={{
            scale: isFocused ? 1.01 : 1,
            borderColor: isFocused ? colors.desertSaddle : `${colors.weatheredSaddle}30`,
          }}
          className="relative rounded-xl overflow-hidden border"
          style={{ backgroundColor: 'white' }}
        >
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
            <Icon className="w-5 h-5" style={{ color: isFocused ? colors.desertSaddle : colors.weatheredSaddle }} />
          </div>
          <input
            type={type}
            value={value}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            autoFocus={autoFocus}
            maxLength={maxLength}
            disabled={disabled}
            className="w-full pl-12 pr-4 py-4 text-sm outline-none transition-all disabled:opacity-50"
            style={{ background: 'transparent', color: colors.espresso }}
            placeholder={placeholder}
          />
        </motion.div>
      </div>
    </div>
  );
};

// Helper function to handle post-login redirect
const handlePostLoginRedirect = (navigate: any, location: any, _token: string, _user: any) => {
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
    navigate(routes.mentorDashboard, { replace: true });
  }
};

const MentorLogin: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const authContext = useAuth();

  const [loginId, setLoginId] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      if (!otpSent) {
        setOtpSent(true);
        setIsLoading(false);
      } else {
        // Simulation: Successful login for Sarah
        const simulateUser = {
          name: "Dr. Sarah Chen",
          role: "Mentor",
          email: loginId,
          isMentor: true,
          profileComplete: true
        };
        const simulateToken = "dummy-token-" + Date.now();
        
        authContext.login(simulateToken, simulateUser);
        
        // Check for pending invite after login
        handlePostLoginRedirect(navigate, location, simulateToken, simulateUser);
      }
    }, 1500);
  };

  return (
    <div className="h-screen w-screen relative flex items-center justify-center overflow-hidden">
      <AnimatedBackground />
      
      <div className="max-w-7xl mx-auto px-4 w-full flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
        
        {/* Branding Area */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:w-1/2 text-center lg:text-left"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8" style={{ backgroundColor: `${colors.desertSaddle}15`, border: `1px solid ${colors.desertSaddle}30` }}>
            <Sparkles className="w-4 h-4" style={{ color: colors.desertSaddle }} />
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.desertSaddle }}>Expert Access Portal</span>
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-bold leading-tight mb-6" style={{ color: colors.espresso }}>
            Guide the <br />
            <span style={{ color: colors.desertSaddle }}>Next Wave</span>
          </h1>
          <p className="text-lg mb-10 max-w-lg" style={{ color: colors.weatheredSaddle }}>
            Secure entry for Functional Mentors, Advisors, and Strategic Leads. Your experience is the catalyst for innovation.
          </p>
          
          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto lg:mx-0">
             <div className="p-4 rounded-2xl border" style={{ backgroundColor: `${colors.cream}80`, borderColor: `${colors.weatheredSaddle}20` }}>
               <Users className="w-5 h-5 mb-2" style={{ color: colors.desertSaddle }} />
               <div className="text-xl font-bold" style={{ color: colors.espresso }}>500+</div>
               <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: colors.weatheredSaddle }}>Expert Mentors</div>
             </div>
             <div className="p-4 rounded-2xl border" style={{ backgroundColor: `${colors.cream}80`, borderColor: `${colors.weatheredSaddle}20` }}>
               <Globe className="w-5 h-5 mb-2" style={{ color: colors.desertSaddle }} />
               <div className="text-xl font-bold" style={{ color: colors.espresso }}>Global</div>
               <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: colors.weatheredSaddle }}>Advisory Network</div>
             </div>
          </div>
        </motion.div>

        {/* Login Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:w-1/2 max-w-md w-full"
        >
          <div className="rounded-3xl p-8 lg:p-12 shadow-2xl border relative overflow-hidden" 
               style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}30` }}>
            
            <div className="text-center mb-10">
              <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg" 
                   style={{ backgroundColor: colors.espresso }}>
                <Fingerprint className="w-8 h-8" style={{ color: colors.cream }} />
              </div>
              <h2 className="text-2xl font-bold" style={{ color: colors.espresso }}>
                {otpSent ? "Verify Identity" : "Welcome, Mentor"}
              </h2>
              <p className="text-xs mt-2" style={{ color: colors.weatheredSaddle }}>
                {otpSent ? "Enter the 6-digit secure OTP" : "Sign in to access your dashboard"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <ModernInput
                icon={Mail}
                type="email"
                value={loginId}
                onChange={(e: any) => setLoginId(e.target.value)}
                placeholder="mentor@example.com"
                label="Professional Email"
                disabled={otpSent}
              />

              {otpSent && (
                <ModernInput
                  icon={Lock}
                  type="text"
                  value={otp}
                  onChange={(e: any) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  label="Secure OTP"
                  maxLength={6}
                  autoFocus
                />
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-xl flex items-center justify-center space-x-2 shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] group"
                style={{ backgroundColor: colors.espresso, color: colors.cream }}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span className="font-bold">{otpSent ? "Verify OTP & Enter" : "Request OTP"}</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              <div className="text-center pt-4">
                 <Link to={routes.login} className="text-xs font-bold hover:underline" style={{ color: colors.weatheredSaddle }}>
                   Not a Mentor? Return to User Login
                 </Link>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default MentorLogin;