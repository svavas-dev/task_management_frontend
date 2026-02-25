import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  Calendar,
  Home,
  GraduationCap,
  BookOpen,
  Building,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Globe,
  Briefcase,
  UserCircle,
  Hash,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { registerTeam } from '@/services/auth.service';

// Types based on your Joi schema
interface SignupStep1Data {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

interface SignupStep2Data {
  firstName: string;
  middleName: string;
  lastName: string;
  addressLine1: string;
  addressLine2: string;
  district: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
}

interface SignupStep3Data {
  collegeId: string;
  institute: string;
  school: string;
  course: string;
  branch: string;
  yearOfPassing: number;
}

// Elegant, harmonious color palette from sidebar
const colors = {
  // Primary colors - Earthy, sophisticated browns
  primary: "rgb(139, 105, 73)", // Rich cocoa brown
  primaryLight: "rgb(168, 135, 105)", // Lighter cocoa
  primaryDark: "rgb(109, 84, 60)", // Dark chocolate

  // Secondary colors - Warm neutrals
  secondary: "rgb(181, 153, 127)", // Warm taupe
  tertiary: "rgb(198, 175, 154)", // Soft beige

  // Background colors
  background: "rgb(245, 240, 233)", // Warm cream background
  surface: "rgb(255, 253, 250)", // Almost white surface
  cardBg: "rgb(251, 247, 242)", // Slightly tinted card background

  // Text colors - All from the brown family
  textPrimary: "rgb(79, 60, 42)", // Deep brown for primary text
  textSecondary: "rgb(124, 94, 66)", // Medium brown
  textTertiary: "rgb(156, 133, 109)", // Light brown for subtle text
  textLight: "rgb(198, 175, 154)", // Very light brown for disabled

  // Accent colors - Subtle, harmonious
  accentWarm: "rgb(206, 158, 106)", // Warm amber-brown
  accentCool: "rgb(156, 141, 124)", // Cool taupe
  success: "rgb(135, 157, 115)", // Muted sage green
  warning: "rgb(204, 160, 85)", // Golden amber
  danger: "rgb(200, 130, 120)", // Muted coral

  // UI elements
  border: "rgba(139, 105, 73, 0.15)", // Subtle cocoa borders
  divider: "rgba(139, 105, 73, 0.08)", // Very subtle dividers
  shadow: "rgba(0, 0, 0, 0.05)", // Soft shadow
  highlight: "rgba(139, 105, 73, 0.08)", // Cocoa highlight

  // Gradients using the earthy palette
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
};

// Validation rules
const VALIDATION_RULES = {
  email: {
    required: true,
    pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    minLength: 5,
    maxLength: 100,
    message: 'Please enter a valid email address'
  },
  username: {
    required: true,
    pattern: /^[a-zA-Z0-9_]+$/,
    minLength: 3,
    maxLength: 30,
    message: 'Username can only contain letters, numbers, and underscores'
  },
  password: {
    required: true,
    minLength: 8,
    maxLength: 50,
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
  },
  firstName: {
    required: true,
    pattern: /^[a-zA-Z\s-']+$/,
    minLength: 2,
    maxLength: 50,
    message: 'First name can only contain letters, spaces, hyphens, and apostrophes'
  },
  middleName: {
    required: false,
    pattern: /^[a-zA-Z\s-']*$/,
    maxLength: 50,
    message: 'Middle name can only contain letters, spaces, hyphens, and apostrophes'
  },
  lastName: {
    required: true,
    pattern: /^[a-zA-Z\s-']+$/,
    minLength: 2,
    maxLength: 50,
    message: 'Last name can only contain letters, spaces, hyphens, and apostrophes'
  },
  addressLine1: {
    required: false,
    maxLength: 100,
    pattern: /^[a-zA-Z0-9\s,.-]*$/,
    message: 'Address can only contain letters, numbers, spaces, commas, periods, and hyphens'
  },
  addressLine2: {
    required: false,
    maxLength: 100,
    pattern: /^[a-zA-Z0-9\s,.-]*$/,
    message: 'Address can only contain letters, numbers, spaces, commas, periods, and hyphens'
  },
  district: {
    required: true,
    pattern: /^[a-zA-Z\s-]+$/,
    minLength: 2,
    maxLength: 50,
    message: 'District can only contain letters, spaces, and hyphens'
  },
  city: {
    required: true,
    pattern: /^[a-zA-Z\s-]+$/,
    minLength: 2,
    maxLength: 50,
    message: 'City can only contain letters, spaces, and hyphens'
  },
  state: {
    required: true,
    pattern: /^[a-zA-Z\s-]+$/,
    minLength: 2,
    maxLength: 50,
    message: 'State can only contain letters, spaces, and hyphens'
  },
  country: {
    required: true,
    pattern: /^[a-zA-Z\s-]+$/,
    minLength: 2,
    maxLength: 50,
    message: 'Country can only contain letters, spaces, and hyphens'
  },
  pincode: {
    required: true,
    pattern: /^[1-9][0-9]{5}$/,
    message: 'Please enter a valid 6-digit pincode'
  },
  collegeId: {
    required: true,
    pattern: /^[a-zA-Z0-9-]+$/,
    minLength: 3,
    maxLength: 50,
    message: 'College ID can only contain letters, numbers, and hyphens'
  },
  institute: {
    required: true,
    pattern: /^[a-zA-Z0-9\s.,&-]+$/,
    minLength: 2,
    maxLength: 100,
    message: 'Institute name can contain letters, numbers, spaces, periods, commas, ampersands, and hyphens'
  },
  school: {
    required: true,
    pattern: /^[a-zA-Z0-9\s.,&-]+$/,
    minLength: 2,
    maxLength: 100,
    message: 'School name can contain letters, numbers, spaces, periods, commas, ampersands, and hyphens'
  },
  course: {
    required: true,
    pattern: /^[a-zA-Z0-9\s.&-]+$/,
    minLength: 2,
    maxLength: 50,
    message: 'Course can contain letters, numbers, spaces, periods, ampersands, and hyphens'
  },
  branch: {
    required: true,
    pattern: /^[a-zA-Z0-9\s.&-]+$/,
    minLength: 2,
    maxLength: 50,
    message: 'Branch can contain letters, numbers, spaces, periods, ampersands, and hyphens'
  }
};

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form data state
  const [step1Data, setStep1Data] = useState<SignupStep1Data>({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  const [step2Data, setStep2Data] = useState<SignupStep2Data>({
    firstName: '',
    middleName: '',
    lastName: '',
    addressLine1: '',
    addressLine2: '',
    district: '',
    city: '',
    state: '',
    country: '',
    pincode: '',
    gender: 'MALE',
  });

  const [step3Data, setStep3Data] = useState<SignupStep3Data>({
    collegeId: '',
    institute: '',
    school: '',
    course: '',
    branch: '',
    yearOfPassing: new Date().getFullYear(),
  });

  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

  // Validation helper functions
  const validateField = (fieldName: string, value: string, rules: any): string | null => {
    if (!rules) return null;
    
    if (rules.required && (!value || value.trim() === '')) {
      return `${fieldName} is required`;
    }
    
    if (value && value.trim() !== '') {
      if (rules.minLength && value.length < rules.minLength) {
        return `${fieldName} must be at least ${rules.minLength} characters`;
      }
      
      if (rules.maxLength && value.length > rules.maxLength) {
        return `${fieldName} must not exceed ${rules.maxLength} characters`;
      }
      
      if (rules.pattern && !rules.pattern.test(value)) {
        return rules.message || `Invalid ${fieldName} format`;
      }
    }
    
    return null;
  };

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    const emailError = validateField('Email', step1Data.email, VALIDATION_RULES.email);
    if (emailError) newErrors.email = emailError;
    
    const usernameError = validateField('Username', step1Data.username, VALIDATION_RULES.username);
    if (usernameError) newErrors.username = usernameError;
    
    const passwordError = validateField('Password', step1Data.password, VALIDATION_RULES.password);
    if (passwordError) newErrors.password = passwordError;
    
    if (step1Data.password !== step1Data.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    const firstNameError = validateField('First name', step2Data.firstName, VALIDATION_RULES.firstName);
    if (firstNameError) newErrors.firstName = firstNameError;
    
    if (step2Data.middleName) {
      const middleNameError = validateField('Middle name', step2Data.middleName, VALIDATION_RULES.middleName);
      if (middleNameError) newErrors.middleName = middleNameError;
    }
    
    const lastNameError = validateField('Last name', step2Data.lastName, VALIDATION_RULES.lastName);
    if (lastNameError) newErrors.lastName = lastNameError;
    
    if (step2Data.addressLine1) {
      const address1Error = validateField('Address line 1', step2Data.addressLine1, VALIDATION_RULES.addressLine1);
      if (address1Error) newErrors.addressLine1 = address1Error;
    }
    
    if (step2Data.addressLine2) {
      const address2Error = validateField('Address line 2', step2Data.addressLine2, VALIDATION_RULES.addressLine2);
      if (address2Error) newErrors.addressLine2 = address2Error;
    }
    
    const districtError = validateField('District', step2Data.district, VALIDATION_RULES.district);
    if (districtError) newErrors.district = districtError;
    
    const cityError = validateField('City', step2Data.city, VALIDATION_RULES.city);
    if (cityError) newErrors.city = cityError;
    
    const stateError = validateField('State', step2Data.state, VALIDATION_RULES.state);
    if (stateError) newErrors.state = stateError;
    
    const countryError = validateField('Country', step2Data.country, VALIDATION_RULES.country);
    if (countryError) newErrors.country = countryError;
    
    const pincodeError = validateField('Pincode', step2Data.pincode, VALIDATION_RULES.pincode);
    if (pincodeError) newErrors.pincode = pincodeError;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    const collegeIdError = validateField('College ID', step3Data.collegeId, VALIDATION_RULES.collegeId);
    if (collegeIdError) newErrors.collegeId = collegeIdError;
    
    const instituteError = validateField('Institute', step3Data.institute, VALIDATION_RULES.institute);
    if (instituteError) newErrors.institute = instituteError;
    
    const schoolError = validateField('School', step3Data.school, VALIDATION_RULES.school);
    if (schoolError) newErrors.school = schoolError;
    
    const courseError = validateField('Course', step3Data.course, VALIDATION_RULES.course);
    if (courseError) newErrors.course = courseError;
    
    const branchError = validateField('Branch', step3Data.branch, VALIDATION_RULES.branch);
    if (branchError) newErrors.branch = branchError;
    
    const currentYear = new Date().getFullYear();
    const year = step3Data.yearOfPassing;
    if (!year) {
      newErrors.yearOfPassing = 'Year of passing is required';
    } else if (year < 1950 || year > currentYear + 10) {
      newErrors.yearOfPassing = `Year must be between 1950 and ${currentYear + 10}`;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFieldBlur = (fieldName: string) => {
    setTouchedFields(prev => ({ ...prev, [fieldName]: true }));
  };

  const nextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
      setErrors({});
      setTouchedFields({});
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
      setErrors({});
      setTouchedFields({});
    } else if (currentStep === 3 && validateStep3()) {
      handleSubmit();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({});
      setTouchedFields({});
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);

    try {
      const finalData = {
        email: step1Data.email,
        username: step1Data.username,
        password: step1Data.password,
        Firstname: step2Data.firstName,
        middlename: step2Data.middleName || null,
        lastname: step2Data.lastName,
        addressline1: step2Data.addressLine1 || null,
        addressline2: step2Data.addressLine2 || null,
        district: step2Data.district,
        city: step2Data.city,
        state: step2Data.state,
        country: step2Data.country,
        pincode: step2Data.pincode,
        gender: step2Data.gender,
        collegeid: step3Data.collegeId,
        institute: step3Data.institute,
        school: step3Data.school,
        course: step3Data.course,
        branch: step3Data.branch,
        yearofpassing: step3Data.yearOfPassing,
      };

      await registerTeam(finalData);
      navigate("/login");
    } catch (err: any) {
      setErrors({
        form: err.response?.data?.message || "Signup failed. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStep1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setStep1Data(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleStep2Change = (field: keyof SignupStep2Data, value: string) => {
    setStep2Data(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleStep3Change = (field: keyof SignupStep3Data, value: string | number) => {
    setStep3Data(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const getPasswordStrength = (password: string): { strength: number; message: string } => {
    if (!password) return { strength: 0, message: '' };
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[@$!%*?&]/.test(password)) strength++;
    
    const maxStrength = 6;
    const percentage = (strength / maxStrength) * 100;
    
    let message = '';
    if (percentage < 33) message = 'Weak';
    else if (percentage < 66) message = 'Medium';
    else message = 'Strong';
    
    return { strength: percentage, message };
  };

  const passwordStrength = getPasswordStrength(step1Data.password);

  // Get step-specific heading and description
  const getStepHeading = () => {
    switch(currentStep) {
      case 1:
        return {
          title: 'Create Account',
          description: 'Get started with your account creation'
        };
      case 2:
        return {
          title: 'Personal Details',
          description: 'Tell us more about yourself'
        };
      case 3:
        return {
          title: 'Academic Information',
          description: 'Share your educational background'
        };
      default:
        return {
          title: '',
          description: ''
        };
    }
  };

  const stepHeading = getStepHeading();

  return (
    <div className="h-screen flex overflow-hidden" style={{ backgroundColor: colors.background }}>
      {/* Left Side - Extended width (60%) */}
      <div className="hidden lg:flex lg:w-[60%] relative overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url("/src/assets/standing-meerkats.webp")',
          }}
        >
          {/* Dark Overlay */}
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}></div>
        </div>

        {/* Content */}
        <div className="relative z-10 w-full flex flex-col items-center justify-center p-12">
          {/* Step Headings - Centered and Attractive */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center mb-12"
          >
            {/* Step badge */}
            <motion.div 
              className="inline-flex items-center px-4 py-2 rounded-full mb-6"
              style={{ 
                backgroundColor: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)'
              }}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <span className="text-sm font-medium text-white">
                Step {currentStep} of 3
              </span>
            </motion.div>

            {/* Main heading */}
            <motion.h2 
              className="text-5xl font-bold text-white mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {stepHeading.title}
            </motion.h2>

            {/* Description */}
            <motion.p 
              className="text-xl text-gray-200 max-w-lg mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              {stepHeading.description}
            </motion.p>

            {/* Progress indicator - Animated dots */}
            <motion.div 
              className="flex justify-center space-x-3 mt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {[1, 2, 3].map((step) => (
                <motion.div
                  key={step}
                  className="h-2 rounded-full"
                  style={{
                    width: step === currentStep ? '40px' : '12px',
                    backgroundColor: step <= currentStep ? colors.accentWarm : 'rgba(255,255,255,0.3)',
                  }}
                  animate={step === currentStep ? {
                    scale: [1, 1.2, 1],
                  } : {}}
                  transition={{
                    duration: 1.5,
                    repeat: step === currentStep ? Infinity : 0,
                    repeatType: "reverse"
                  }}
                />
              ))}
            </motion.div>
          </motion.div>

          {/* Main welcome content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-center max-w-2xl"
          >
            {/* Logo/Icon */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl"
                  style={{
                    background: colors.gradientPrimary,
                  }}
                >
                  <Sparkles className="w-10 h-10 text-amber-50" />
                </div>
                <div
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center"
                  style={{
                    background: colors.gradientSecondary,
                  }}
                >
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
                <motion.div
                  className="absolute -inset-1 rounded-2xl"
                  style={{
                    background: colors.gradientPrimary,
                    opacity: 0.3,
                    zIndex: -1,
                  }}
                  animate={{
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </div>
            </div>

            <h1 className="text-6xl font-bold text-white mb-4">
              Welcome to{' '}
              <span style={{ color: colors.accentWarm }}>
                Sthitih
              </span>
            </h1>
            <p className="text-2xl text-gray-200 leading-relaxed mb-8">
              Let's build your projects emphatically
            </p>
            
            {/* Decorative line */}
            <div className="mb-8 flex justify-center">
              <div 
                className="w-32 h-1 rounded-full"
                style={{ background: colors.gradientPrimary }}
              ></div>
            </div>

            {/* Animated dots */}
            <div className="flex justify-center space-x-3">
              {[1, 2, 3].map((dot) => (
                <motion.div
                  key={dot}
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: colors.accentWarm }}
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: dot * 0.3
                  }}
                />
              ))}
            </div>

            {/* Login Link */}
            <div className="mt-12">
              <p className="text-gray-200 text-base">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold transition-all hover:underline inline-flex items-center"
                  style={{ color: colors.accentWarm }}
                >
                  Sign in here
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Side - Signup Form (40%) */}
      <div className="w-full lg:w-[40%] flex items-center justify-center p-6 lg:p-8 overflow-y-auto"
           style={{ backgroundColor: colors.surface }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile Headings - Only visible on mobile */}
          <div className="mb-6 lg:hidden">
            <h2 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>
              {stepHeading.title}
            </h2>
            <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
              {stepHeading.description}
            </p>
          </div>

          {/* Form Error */}
          {errors.form && (
            <div className="mb-4 p-3 rounded-lg" style={{ 
              backgroundColor: 'rgba(200, 130, 120, 0.1)', 
              border: `1px solid ${colors.danger}` 
            }}>
              <p className="text-xs" style={{ color: colors.danger }}>{errors.form}</p>
            </div>
          )}

          {/* Form Content */}
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {/* Email */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    Email Address <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <input
                      type="email"
                      name="email"
                      value={step1Data.email}
                      onChange={handleStep1Change}
                      onBlur={() => handleFieldBlur('email')}
                      className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                      style={{
                        border: `1px solid ${touchedFields.email && errors.email ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                      placeholder="you@example.com"
                    />
                  </div>
                  {touchedFields.email && errors.email && (
                    <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.email}</p>
                  )}
                </div>

                {/* Username */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    Username <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <UserCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <input
                      type="text"
                      name="username"
                      value={step1Data.username}
                      onChange={handleStep1Change}
                      onBlur={() => handleFieldBlur('username')}
                      className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                      style={{
                        border: `1px solid ${touchedFields.username && errors.username ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                      placeholder="john_doe"
                    />
                  </div>
                  {touchedFields.username && errors.username && (
                    <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.username}</p>
                  )}
                  <p className="text-xs mt-1" style={{ color: colors.textLight }}>
                    3-30 characters, letters, numbers, and underscores only
                  </p>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    Password <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={step1Data.password}
                      onChange={handleStep1Change}
                      onBlur={() => handleFieldBlur('password')}
                      className={`w-full pl-9 pr-10 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                      style={{
                        border: `1px solid ${touchedFields.password && errors.password ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors"
                      style={{ color: colors.textLight }}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {touchedFields.password && errors.password && (
                    <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.password}</p>
                  )}
                  
                  {/* Password strength indicator */}
                  {step1Data.password && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.border }}>
                          <motion.div 
                            className={`h-full rounded-full`}
                            style={{
                              background: passwordStrength.strength < 33 ? colors.danger :
                                         passwordStrength.strength < 66 ? colors.warning : colors.success,
                            }}
                            initial={{ width: 0 }}
                            animate={{ width: `${passwordStrength.strength}%` }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                        <span className={`text-xs ml-2 font-medium`}
                          style={{
                            color: passwordStrength.strength < 33 ? colors.danger :
                                   passwordStrength.strength < 66 ? colors.warning : colors.success,
                          }}
                        >
                          {passwordStrength.message}
                        </span>
                      </div>
                      <p className="text-xs" style={{ color: colors.textLight }}>
                        Must contain uppercase, lowercase, number, and special character
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    Confirm Password <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={step1Data.confirmPassword}
                      onChange={handleStep1Change}
                      onBlur={() => handleFieldBlur('confirmPassword')}
                      className={`w-full pl-9 pr-10 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                      style={{
                        border: `1px solid ${touchedFields.confirmPassword && errors.confirmPassword ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors"
                      style={{ color: colors.textLight }}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {touchedFields.confirmPassword && errors.confirmPassword && (
                    <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.confirmPassword}</p>
                  )}
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      First Name <span style={{ color: colors.danger }}>*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step2Data.firstName}
                        onChange={(e) => handleStep2Change('firstName', e.target.value)}
                        onBlur={() => handleFieldBlur('firstName')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.firstName && errors.firstName ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="John"
                      />
                    </div>
                    {touchedFields.firstName && errors.firstName && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.firstName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Middle Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step2Data.middleName}
                        onChange={(e) => handleStep2Change('middleName', e.target.value)}
                        onBlur={() => handleFieldBlur('middleName')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.middleName && errors.middleName ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="Middle"
                      />
                    </div>
                    {touchedFields.middleName && errors.middleName && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.middleName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Last Name <span style={{ color: colors.danger }}>*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step2Data.lastName}
                        onChange={(e) => handleStep2Change('lastName', e.target.value)}
                        onBlur={() => handleFieldBlur('lastName')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.lastName && errors.lastName ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="Doe"
                      />
                    </div>
                    {touchedFields.lastName && errors.lastName && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.lastName}</p>
                    )}
                  </div>
                </div>

                {/* Gender Dropdown */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    Gender <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <UserCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <select
                      value={step2Data.gender}
                      onChange={(e) => handleStep2Change('gender', e.target.value)}
                      onBlur={() => handleFieldBlur('gender')}
                      className={`w-full pl-9 pr-10 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all appearance-none`}
                      style={{
                        border: `1px solid ${touchedFields.gender && errors.gender ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                  </div>
                </div>

                {/* Address Lines */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Address Line 1
                    </label>
                    <div className="relative">
                      <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step2Data.addressLine1}
                        onChange={(e) => handleStep2Change('addressLine1', e.target.value)}
                        onBlur={() => handleFieldBlur('addressLine1')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.addressLine1 && errors.addressLine1 ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="Street address"
                      />
                    </div>
                    {touchedFields.addressLine1 && errors.addressLine1 && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.addressLine1}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Address Line 2
                    </label>
                    <div className="relative">
                      <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step2Data.addressLine2}
                        onChange={(e) => handleStep2Change('addressLine2', e.target.value)}
                        onBlur={() => handleFieldBlur('addressLine2')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.addressLine2 && errors.addressLine2 ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="Apartment, suite, etc."
                      />
                    </div>
                    {touchedFields.addressLine2 && errors.addressLine2 && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.addressLine2}</p>
                    )}
                  </div>
                </div>

                {/* Location Grid - District, City, State, Country in 2x2 grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      District <span style={{ color: colors.danger }}>*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step2Data.district}
                        onChange={(e) => handleStep2Change('district', e.target.value)}
                        onBlur={() => handleFieldBlur('district')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.district && errors.district ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="District"
                      />
                    </div>
                    {touchedFields.district && errors.district && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.district}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      City <span style={{ color: colors.danger }}>*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step2Data.city}
                        onChange={(e) => handleStep2Change('city', e.target.value)}
                        onBlur={() => handleFieldBlur('city')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.city && errors.city ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="City"
                      />
                    </div>
                    {touchedFields.city && errors.city && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.city}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      State <span style={{ color: colors.danger }}>*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step2Data.state}
                        onChange={(e) => handleStep2Change('state', e.target.value)}
                        onBlur={() => handleFieldBlur('state')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.state && errors.state ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="State"
                      />
                    </div>
                    {touchedFields.state && errors.state && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.state}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Country <span style={{ color: colors.danger }}>*</span>
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step2Data.country}
                        onChange={(e) => handleStep2Change('country', e.target.value)}
                        onBlur={() => handleFieldBlur('country')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.country && errors.country ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="Country"
                      />
                    </div>
                    {touchedFields.country && errors.country && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.country}</p>
                    )}
                  </div>
                </div>

                {/* Pincode */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    Pincode <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <input
                      type="text"
                      value={step2Data.pincode}
                      onChange={(e) => handleStep2Change('pincode', e.target.value)}
                      onBlur={() => handleFieldBlur('pincode')}
                      className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                      style={{
                        border: `1px solid ${touchedFields.pincode && errors.pincode ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                      placeholder="123456"
                      maxLength={6}
                    />
                  </div>
                  {touchedFields.pincode && errors.pincode && (
                    <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.pincode}</p>
                  )}
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {/* College ID */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    College ID <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <input
                      type="text"
                      value={step3Data.collegeId}
                      onChange={(e) => handleStep3Change('collegeId', e.target.value)}
                      onBlur={() => handleFieldBlur('collegeId')}
                      className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                      style={{
                        border: `1px solid ${touchedFields.collegeId && errors.collegeId ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                      placeholder="Enter your college ID"
                    />
                  </div>
                  {touchedFields.collegeId && errors.collegeId && (
                    <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.collegeId}</p>
                  )}
                </div>

                {/* Institute */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    Institute <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <input
                      type="text"
                      value={step3Data.institute}
                      onChange={(e) => handleStep3Change('institute', e.target.value)}
                      onBlur={() => handleFieldBlur('institute')}
                      className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                      style={{
                        border: `1px solid ${touchedFields.institute && errors.institute ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                      placeholder="Institute/University name"
                    />
                  </div>
                  {touchedFields.institute && errors.institute && (
                    <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.institute}</p>
                  )}
                </div>

                {/* School */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    School <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <input
                      type="text"
                      value={step3Data.school}
                      onChange={(e) => handleStep3Change('school', e.target.value)}
                      onBlur={() => handleFieldBlur('school')}
                      className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                      style={{
                        border: `1px solid ${touchedFields.school && errors.school ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                      placeholder="School/Department name"
                    />
                  </div>
                  {touchedFields.school && errors.school && (
                    <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.school}</p>
                  )}
                </div>

                {/* Course and Branch - 2x2 grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Course <span style={{ color: colors.danger }}>*</span>
                    </label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step3Data.course}
                        onChange={(e) => handleStep3Change('course', e.target.value)}
                        onBlur={() => handleFieldBlur('course')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.course && errors.course ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="e.g., B.Tech"
                      />
                    </div>
                    {touchedFields.course && errors.course && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.course}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Branch <span style={{ color: colors.danger }}>*</span>
                    </label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                      <input
                        type="text"
                        value={step3Data.branch}
                        onChange={(e) => handleStep3Change('branch', e.target.value)}
                        onBlur={() => handleFieldBlur('branch')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 transition-all`}
                        style={{
                          border: `1px solid ${touchedFields.branch && errors.branch ? colors.danger : colors.border}`,
                          backgroundColor: colors.background,
                          color: colors.textPrimary,
                        }}
                        placeholder="e.g., CS"
                      />
                    </div>
                    {touchedFields.branch && errors.branch && (
                      <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.branch}</p>
                    )}
                  </div>
                </div>

                {/* Year of Passing */}
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                    Year of Passing <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                    <select
                      value={step3Data.yearOfPassing}
                      onChange={(e) => handleStep3Change('yearOfPassing', parseInt(e.target.value))}
                      onBlur={() => handleFieldBlur('yearOfPassing')}
                      className={`w-full pl-9 pr-10 py-2.5 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50 transition-all appearance-none`}
                      style={{
                        border: `1px solid ${touchedFields.yearOfPassing && errors.yearOfPassing ? colors.danger : colors.border}`,
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                      }}
                    >
                      <option value="">Select Year</option>
                      {Array.from({ length: 51 }, (_, i) => {
                        const year = new Date().getFullYear() - 25 + i;
                        return (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        );
                      })}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textLight }} />
                  </div>
                  {touchedFields.yearOfPassing && errors.yearOfPassing && (
                    <p className="mt-1 text-xs" style={{ color: colors.danger }}>{errors.yearOfPassing}</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t" style={{ borderColor: colors.divider }}>
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="px-4 py-2.5 text-sm font-medium rounded-lg transition-all flex items-center group"
                style={{
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary,
                  backgroundColor: 'transparent',
                }}
              >
                <ArrowLeft className="w-4 h-4 mr-1.5 group-hover:-translate-x-0.5 transition-transform" />
                Back
              </button>
            ) : (
              <div></div>
            )}

            <button
              type="button"
              onClick={nextStep}
              disabled={isLoading}
              className="px-6 py-2.5 text-sm font-semibold rounded-lg hover:shadow-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center group"
              style={{
                background: colors.gradientPrimary,
                color: '#ffffff',
              }}
            >
              {currentStep < 3 ? (
                <>
                  Continue
                  <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-0.5 transition-transform" />
                </>
              ) : isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1.5"></div>
                  Creating Account...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-1.5" />
                  Complete Sign Up
                </>
              )}
            </button>
          </div>

          {/* Mobile Login Link - Only visible on mobile */}
          <div className="mt-6 text-center lg:hidden">
            <p className="text-sm" style={{ color: colors.textTertiary }}>
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold transition-colors hover:underline"
                style={{ color: colors.primary }}
              >
                Sign in here
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;