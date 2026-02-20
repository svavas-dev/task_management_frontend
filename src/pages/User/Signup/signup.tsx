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
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Award,
  Target,
  Globe,
  Briefcase,
  UserCircle
} from 'lucide-react';
import { registerTeam } from '@/services/auth.service';
// Types based on your Joi schema
interface SignupStep1Data {
  email: string;
  username: string; // Added username field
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

// Pre-generated random values
const SIGNUP_BUBBLES = Array.from({ length: 12 }, () => ({
  x: Math.random() * 800 - 400,
  y: Math.random() * 800 - 400,
  scale: Math.random() * 0.2 + 0.1,
  duration: Math.random() * 15 + 15,
  targetX: Math.random() * 800 - 400,
  targetY: Math.random() * 800 - 400,
}));

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form data state
  const [step1Data, setStep1Data] = useState<SignupStep1Data>({
    email: '',
    username: '', // Added username field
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

  // Step 1 validation - Basic account info
  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!step1Data.email) newErrors.email = 'Email is required';
    else if (!emailRegex.test(step1Data.email)) newErrors.email = 'Invalid email format';
    
    // Username validation
    if (!step1Data.username) newErrors.username = 'Username is required';
    else if (step1Data.username.length < 3) newErrors.username = 'Username must be at least 3 characters';
    else if (!/^[a-zA-Z0-9_]+$/.test(step1Data.username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores';
    }
    
    if (!step1Data.password) newErrors.password = 'Password is required';
    else if (step1Data.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    
    if (step1Data.password !== step1Data.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Step 2 validation - Personal info
  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!step2Data.firstName.trim()) newErrors.firstName = 'First name is required';
    if (step2Data.firstName.length < 2) newErrors.firstName = 'First name must be at least 2 characters';
    if (!step2Data.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (step2Data.lastName.length < 2) newErrors.lastName = 'Last name must be at least 2 characters';
    if (!step2Data.district.trim()) newErrors.district = 'District is required';
    if (!step2Data.city.trim()) newErrors.city = 'City is required';
    if (!step2Data.state.trim()) newErrors.state = 'State is required';
    if (!step2Data.country.trim()) newErrors.country = 'Country is required';
    if (!step2Data.pincode) newErrors.pincode = 'Pincode is required';
    else if (!/^[0-9]{5,6}$/.test(step2Data.pincode)) newErrors.pincode = 'Pincode must be 5-6 digits';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Step 3 validation - College info
  const validateStep3 = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!step3Data.collegeId.trim()) newErrors.collegeId = 'College ID is required';
    if (!step3Data.institute.trim()) newErrors.institute = 'Institute name is required';
    if (!step3Data.school.trim()) newErrors.school = 'School name is required';
    if (!step3Data.course.trim()) newErrors.course = 'Course is required';
    if (!step3Data.branch.trim()) newErrors.branch = 'Branch is required';
    if (!step3Data.yearOfPassing) newErrors.yearOfPassing = 'Year of passing is required';
    else if (step3Data.yearOfPassing < 1900 || step3Data.yearOfPassing > 2100) {
      newErrors.yearOfPassing = 'Year must be between 1900 and 2100';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle step navigation
  const nextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
      setErrors({});
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
      setErrors({});
    } else if (currentStep === 3 && validateStep3()) {
      handleSubmit();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({});
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);

    try {
      const finalData = {
        email: step1Data.email,
        username: step1Data.username, // Added username to the final data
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
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleStep2Change = (field: keyof SignupStep2Data, value: string) => {
    setStep2Data(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleStep3Change = (field: keyof SignupStep3Data, value: string | number) => {
    setStep3Data(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const getStepContent = () => {
    switch (currentStep) {
      case 1:
        return {
          title: 'Create Your Account',
          subtitle: 'Start your journey with us by creating a secure account',
          features: [
            'Secure, encrypted account protection',
            'Access to exclusive student programs',
            'Personalized academic tracking',
            'College community access'
          ],
        };
      case 2:
        return {
          title: 'Personal Information',
          subtitle: 'Tell us about yourself to personalize your experience',
          features: [
            'Complete profile for better matching',
            'Location-based opportunities',
            'Secure data protection',
            'Personalized recommendations'
          ],
        };
      case 3:
        return {
          title: 'Academic Details',
          subtitle: 'Share your educational background for academic networking',
          features: [
            'Connect with college peers',
            'Academic opportunity matching',
            'Campus event notifications',
            'Alumni network access'
          ],
        };
      default:
        return {
          title: '',
          subtitle: '',
          features: [],
        };
    }
  };

  const stepContent = getStepContent();

  return (
    <div className="h-screen flex overflow-hidden">
      {/* Left Side - Visual Section */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        
        {/* Animated background elements */}
        <div className="absolute inset-0">
          {SIGNUP_BUBBLES.map((bubble, i) => (
            <motion.div
              key={i}
              className="absolute w-24 h-24 rounded-full bg-white/5"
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
                repeatType: "reverse" as const,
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
            {/* Step Indicator */}
            <div className="mb-6">
              <div className="inline-flex items-center px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full">
                <Sparkles className="w-3 h-3 mr-1.5" />
                <span className="text-xs font-medium">
                  Step {currentStep} of 3
                </span>
              </div>
            </div>

            {/* Step Content */}
            <div>
              <h2 className="text-2xl font-bold mb-3">
                {stepContent.title}
              </h2>
              <p className="text-sm opacity-90 mb-6">
                {stepContent.subtitle}
              </p>
              
              {/* Features List */}
              <div className="space-y-3">
                {stepContent.features.map((feature, index) => (
                  <motion.div
                    key={feature}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="flex items-center"
                  >
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center mr-2 flex-shrink-0">
                      <CheckCircle className="w-3 h-3" />
                    </div>
                    <span className="text-sm">{feature}</span>
                  </motion.div>
                ))}
              </div>

              {/* Feature Highlights */}
              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="p-3 bg-white/10 backdrop-blur-sm rounded-lg">
                  <Award className="w-4 h-4 mb-1" />
                  <p className="text-xs font-semibold">Academic Network</p>
                  <p className="text-xs opacity-90 mt-0.5">Connect with peers</p>
                </div>
                <div className="p-3 bg-white/10 backdrop-blur-sm rounded-lg">
                  <Target className="w-4 h-4 mb-1" />
                  <p className="text-xs font-semibold">Personalized</p>
                  <p className="text-xs opacity-90 mt-0.5">Tailored to your needs</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Side - Signup Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 lg:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Progress Steps */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              {[1, 2, 3].map((step) => (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      currentStep >= step
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                    }`}>
                      {currentStep > step ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <span className="font-bold">{step}</span>
                      )}
                    </div>
                    <span className="text-xs mt-2 font-medium text-gray-700 dark:text-gray-300">
                      {step === 1 ? 'Account' : step === 2 ? 'Personal' : 'Academic'}
                    </span>
                  </div>
                  {step < 3 && (
                    <div className={`flex-1 h-1 mx-3 ${
                      currentStep > step ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-200 dark:bg-gray-700'
                    }`} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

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
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Account Information
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Create your account credentials
                  </p>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={step1Data.email}
                      onChange={handleStep1Change}
                      className={`w-full pl-9 pr-3 py-2 text-sm border ${
                        errors.email ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                      } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="you@example.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
                  )}
                </div>

                {/* Username - Added field */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Username *
                  </label>
                  <div className="relative">
                    <UserCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="username"
                      value={step1Data.username}
                      onChange={handleStep1Change}
                      className={`w-full pl-9 pr-3 py-2 text-sm border ${
                        errors.username ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                      } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="john_doe"
                    />
                  </div>
                  {errors.username && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.username}</p>
                  )}
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Must be at least 3 characters. Letters, numbers, and underscores only.
                  </div>
                </div>

                {/* Password */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={step1Data.password}
                        onChange={handleStep1Change}
                        className={`w-full pl-9 pr-10 py-2 text-sm border ${
                          errors.password ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={step1Data.confirmPassword}
                        onChange={handleStep1Change}
                        className={`w-full pl-9 pr-10 py-2 text-sm border ${
                          errors.confirmPassword ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.confirmPassword}</p>
                    )}
                  </div>
                </div>

                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Password must be at least 8 characters long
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
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Personal Information
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Tell us about yourself
                  </p>
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      First Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step2Data.firstName}
                        onChange={(e) => handleStep2Change('firstName', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 text-sm border ${
                          errors.firstName ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="John"
                      />
                    </div>
                    {errors.firstName && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.firstName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Middle Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step2Data.middleName}
                        onChange={(e) => handleStep2Change('middleName', e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Middle"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Last Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step2Data.lastName}
                        onChange={(e) => handleStep2Change('lastName', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 text-sm border ${
                          errors.lastName ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="Doe"
                      />
                    </div>
                    {errors.lastName && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.lastName}</p>
                    )}
                  </div>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Gender *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['MALE', 'FEMALE', 'OTHER'] as const).map((gender) => (
                      <button
                        key={gender}
                        type="button"
                        onClick={() => handleStep2Change('gender', gender)}
                        className={`p-3 rounded-lg border-2 text-center transition-all ${
                          step2Data.gender === gender
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-300 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700'
                        }`}
                      >
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {gender.charAt(0) + gender.slice(1).toLowerCase()}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Address Line 1 & 2 */}
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Address Line 1
                    </label>
                    <div className="relative">
                      <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step2Data.addressLine1}
                        onChange={(e) => handleStep2Change('addressLine1', e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Street address"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Address Line 2
                    </label>
                    <div className="relative">
                      <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step2Data.addressLine2}
                        onChange={(e) => handleStep2Change('addressLine2', e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Apartment, suite, etc."
                      />
                    </div>
                  </div>
                </div>

                {/* District, City, State, Country */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      District *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step2Data.district}
                        onChange={(e) => handleStep2Change('district', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 text-sm border ${
                          errors.district ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="District"
                      />
                    </div>
                    {errors.district && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.district}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      City *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step2Data.city}
                        onChange={(e) => handleStep2Change('city', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 text-sm border ${
                          errors.city ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="City"
                      />
                    </div>
                    {errors.city && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.city}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      State *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step2Data.state}
                        onChange={(e) => handleStep2Change('state', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 text-sm border ${
                          errors.state ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="State"
                      />
                    </div>
                    {errors.state && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.state}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Country *
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step2Data.country}
                        onChange={(e) => handleStep2Change('country', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 text-sm border ${
                          errors.country ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="Country"
                      />
                    </div>
                    {errors.country && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.country}</p>
                    )}
                  </div>
                </div>

                {/* Pincode */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Pincode *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={step2Data.pincode}
                      onChange={(e) => handleStep2Change('pincode', e.target.value)}
                      className={`w-full pl-9 pr-3 py-2 text-sm border ${
                        errors.pincode ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                      } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="123456"
                      maxLength={6}
                    />
                  </div>
                  {errors.pincode && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.pincode}</p>
                  )}
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    5-6 digits required
                  </div>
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
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Academic Information
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Share your educational background
                  </p>
                </div>

                {/* College ID */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    College ID *
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={step3Data.collegeId}
                      onChange={(e) => handleStep3Change('collegeId', e.target.value)}
                      className={`w-full pl-9 pr-3 py-2 text-sm border ${
                        errors.collegeId ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                      } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="Enter your college ID"
                    />
                  </div>
                  {errors.collegeId && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.collegeId}</p>
                  )}
                </div>

                {/* Institute */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Institute *
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={step3Data.institute}
                      onChange={(e) => handleStep3Change('institute', e.target.value)}
                      className={`w-full pl-9 pr-3 py-2 text-sm border ${
                        errors.institute ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                      } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="Institute/University name"
                    />
                  </div>
                  {errors.institute && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.institute}</p>
                  )}
                </div>

                {/* School */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    School *
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={step3Data.school}
                      onChange={(e) => handleStep3Change('school', e.target.value)}
                      className={`w-full pl-9 pr-3 py-2 text-sm border ${
                        errors.school ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                      } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="School/Department name"
                    />
                  </div>
                  {errors.school && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.school}</p>
                  )}
                </div>

                {/* Course and Branch */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Course *
                    </label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step3Data.course}
                        onChange={(e) => handleStep3Change('course', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 text-sm border ${
                          errors.course ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="e.g., B.Tech, B.Sc"
                      />
                    </div>
                    {errors.course && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.course}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Branch *
                    </label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={step3Data.branch}
                        onChange={(e) => handleStep3Change('branch', e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 text-sm border ${
                          errors.branch ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                        } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="e.g., Computer Science"
                      />
                    </div>
                    {errors.branch && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.branch}</p>
                    )}
                  </div>
                </div>

                {/* Year of Passing */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Year of Passing *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="number"
                      min="1900"
                      max="2100"
                      value={step3Data.yearOfPassing}
                      onChange={(e) => handleStep3Change('yearOfPassing', parseInt(e.target.value))}
                      className={`w-full pl-9 pr-3 py-2 text-sm border ${
                        errors.yearOfPassing ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
                      } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="2024"
                    />
                  </div>
                  {errors.yearOfPassing && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.yearOfPassing}</p>
                  )}
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Must be between 1900 and 2100
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Back
              </button>
            ) : (
              <div></div>
            )}

            <button
              type="button"
              onClick={nextStep}
              disabled={isLoading}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {currentStep < 3 ? (
                <>
                  Continue
                  <ArrowRight className="w-4 h-4 ml-1.5" />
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

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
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