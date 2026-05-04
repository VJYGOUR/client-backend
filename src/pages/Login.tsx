import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AuthSessionStore, type UserAccessProfile } from "@/lib/auth-session";
import { Phone, ArrowRight, Shield, CheckCircle } from "lucide-react";
import { toast } from "sonner";

type Step = "phone" | "otp";
const FIXED_OTP = "123456";

const fetchOrCreateUserAccess = async (phoneNumber: string): Promise<UserAccessProfile> => {
  const { data: existingUser, error: existingUserError } = await supabase
    .from("vw_user")
    .select("id, email, mobile_number, role_id, role_name, full_name")
    .eq("mobile_number", phoneNumber)
    .maybeSingle();

  if (existingUserError) {
    throw existingUserError;
  }

  if (existingUser) {
    return existingUser;
  }

  const { data: roleCategory, error: roleCategoryError } = await supabase
    .from("type_category")
    .select("id")
    .eq("category_name", "user_role")
    .single();

  if (roleCategoryError || !roleCategory) {
    throw new Error("User role category is not configured.");
  }

  const { data: studentRole, error: studentRoleError } = await supabase
    .from("type_value")
    .select("id")
    .eq("category_id", roleCategory.id)
    .ilike("name", "student")
    .maybeSingle();

  if (studentRoleError || !studentRole) {
    throw new Error("Student role is not configured.");
  }

  const { error: createUserError } = await supabase.from("user").insert({
    email: `${phoneNumber}@placeholder.local`,
    mobile_number: phoneNumber,
    role_id: studentRole.id,
  });

  if (createUserError && createUserError.code !== "23505") {
    throw createUserError;
  }

  const { data: createdUser, error: createdUserError } = await supabase
    .from("vw_user")
    .select("id, email, mobile_number, role_id, role_name, full_name")
    .eq("mobile_number", phoneNumber)
    .single();

  if (createdUserError || !createdUser) {
    throw createdUserError ?? new Error("Unable to resolve user access details.");
  }

  return createdUser;
};


const generateCaptcha = () => {
  // Simple 5-letter captcha
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const Login = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Captcha state
  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState("");

  const isValidPhone = phone.length === 10 && /^\d{10}$/.test(phone);
  const isValidOtp = otp.every((digit) => digit !== "");
  const isCaptchaValid = captchaInput.trim().toUpperCase() === captcha;

  // Check if user is already authenticated
  useEffect(() => {
    let isActive = true;

    const checkSession = async () => {
      const storedSession = AuthSessionStore.get();
      if (!isActive) {
        return;
      }

      if (storedSession) {
        navigate("/dashboard");
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!isActive || !session) {
        return;
      }

      const normalizedPhone = session.user.phone?.replace(/^\+91/, "") ?? "";
      if (normalizedPhone) {
        try {
          const userProfile = await fetchOrCreateUserAccess(normalizedPhone);
          AuthSessionStore.save(
            AuthSessionStore.createFromSupabase(session, userProfile, normalizedPhone),
          );
        } catch (error) {
          console.error("Failed to bootstrap user session", error);
        }
      }

      if (isActive) {
        navigate("/dashboard");
      }
    };

    checkSession();

    return () => {
      isActive = false;
    };
  }, [navigate]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPhone(value);
  };

  const handlePhoneSubmit = async () => {
    if (!isValidPhone) return;

    setIsLoading(true);
    try {
      toast.success("Use fixed OTP: 123456");
      setOtp(["", "", "", "", "", ""]);
      setStep("otp");
    } catch (err) {
      toast.error("An unexpected error occurred.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = async () => {
    if (!isValidOtp) return;

    setIsLoading(true);
    try {
      const token = otp.join("");

      if (token !== FIXED_OTP) {
        toast.error("Invalid OTP. Please enter the correct code.");
        return;
      }

      const userProfile = await fetchOrCreateUserAccess(phone);
      AuthSessionStore.save(
        AuthSessionStore.createLocal(userProfile, phone),
      );

      toast.success("Login successful!");
      navigate("/dashboard");
    } catch (err) {
      toast.error("Failed to complete login.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!isValidPhone) return;

    setIsLoading(true);
    try {
      toast.success("OTP is fixed to 123456 for this login flow.");
    } catch (err) {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  // Focus first OTP input when step changes
  useEffect(() => {
    if (step === "otp") {
      otpRefs.current[0]?.focus();
    }
  }, [step]);

  return (
    <div className="min-h-screen flex flex-col items-center p-2" style={{ background: "var(--gradient-subtle)" }}>
      {/* Header Band */}
      <div
        className="w-full flex justify-center bg-white shadow-sm border-b border-border sticky top-0 z-50"
        style={{ minHeight: 110 }}
      >
        <div className="w-full max-w-4xl flex flex-row items-center px-4 py-2 gap-8">
          {/* Left: Logo */}
          <div className="flex-shrink-0 flex items-center justify-center" style={{ width: 110 }}>
            <img
              src="/JHSETrust.png"
              alt="JHSE Trust Logo"
              style={{ maxHeight: 90, maxWidth: 100, objectFit: "contain" }}
            />
          </div>
          {/* Right: Texts */}
          <div className="flex flex-col flex-1 justify-center items-center text-center">
            <span
              style={{ fontFamily: 'Book Antiqua, serif', color: '#0a2266', fontWeight: 500, fontSize: 18 }}
            >
              Jai Hind Sindhu Education Trust’s
            </span>
            <span
              style={{ fontFamily: 'Book Antiqua, serif', color: '#c1121f', fontWeight: 700, fontSize: 26, lineHeight: 1.1 }}
            >
              Manghanmal Udharam College of Commerce
            </span>
            <span
              style={{ fontFamily: 'Book Antiqua, serif', color: '#0a2266', fontWeight: 400, fontSize: 14 }}
            >
              Pimpri, Pune – 411017.
            </span>
            <span
              style={{ fontFamily: 'Book Antiqua, serif', color: '#2a4fa7', fontWeight: 400, fontSize: 13 }}
            >
              (Affiliated to Savitribai Phule Pune University)
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Section with Background Image */}
      <div 
        className="w-full flex-1 flex flex-col items-center justify-start pt-8 pb-12"
        style={{ 
          backgroundImage: "url('/manghanmal-udharam-college-of-commerce-pune-colleges-rm4j1znuqw.jpg')", // Replace with your image URL
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat', 
        }}
      >
        <div className="w-full max-w-md animate-slide-up mt-2">
        {/* Card with top and bottom bands */}
        <div className="auth-card p-0 overflow-hidden">
          {/* Top Band */}
          <div
            className="w-full py-1 flex items-center justify-center"
            style={{ background: '#0a2266' }}
          >
            <span style={{ color: 'white', fontFamily: 'Book Antiqua, serif', fontWeight: 600, fontSize: 20 }}>
              Login
            </span>
          </div>
          <div className="p-2 space-y-1">
            
            {step === "phone" ? (
            <div className="space-y-3 animate-fade-in">
              <div className="space-y-1">
                <p className="text-lg font-medium text-left text-primary mt-2">
                  Welcome to the Admissions Portal
                </p>
                <p className="text-sm font-medium text-center text-primary mt-2">
                  Provide your phone number to login.
                </p>
                <p className="text-sm font-medium text-center text-primary mt-2">
                  New phone numbers would considered for registration.
                </p>
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  Phone Number
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="Enter 10 digit number"
                    className="input-phone pl-14"
                    autoFocus
                  />
                </div>
                {/* Captcha Section */}
                <div className="flex flex-row items-center gap-2 mt-2">
                  <span
                    className="px-4 py-2 rounded font-mono tracking-widest text-lg select-none"
                    style={{ background: '#e6eaf7', color: '#0a2266', letterSpacing: 4, fontWeight: 700, border: '1px solid #b3c0e6' }}
                  >
                    {captcha}
                  </span>
                  <input
                    type="text"
                    value={captchaInput}
                    onChange={e => setCaptchaInput(e.target.value)}
                    placeholder="Enter captcha"
                    className="input-phone w-32 text-base text-center px-2 py-1"
                    maxLength={5}
                  />
                  <button
                    type="button"
                    className="text-xs text-primary underline ml-2"
                    title="Refresh Captcha"
                    onClick={() => { setCaptcha(generateCaptcha()); setCaptchaInput(""); }}
                  >
                    Refresh
                  </button>
                  {!isCaptchaValid && captchaInput.length > 0 && (
                    <span className="text-xs text-red-600 ml-2">Captcha does not match</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  You will receive a 6-digit OTP to verify your number. 
                </p>
                <p className="text-xs font-bold text-center text-primary mt-4">
                  This is a demo flow, so the OTP is fixed to 123456.
                </p>
              </div>

              <button
                onClick={handlePhoneSubmit}
                disabled={!isValidPhone || !isCaptchaValid || isLoading}
                className="btn-primary flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                ) : (
                  <>
                    Continue
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
            ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">
                    Enter OTP
                  </label>
                  <button
                    onClick={() => {
                      setStep("phone");
                      setOtp(["", "", "", "", "", ""]);
                    }}
                    className="text-sm text-primary hover:underline"
                  >
                    Change number
                  </button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Enter the fixed 6-digit OTP for +91 {phone}
                </p>

                {/* OTP Inputs */}
                <div className="flex justify-center gap-2 mt-4">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (otpRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="otp-digit"
                      maxLength={1}
                    />
                  ))}
                </div>

                <p className="text-xs text-center text-muted-foreground mt-4">
                  Didn't receive code?{" "}
                  <button 
                    onClick={handleResendOtp}
                    disabled={isLoading}
                    className="text-primary hover:underline"
                  >
                    Resend
                  </button>
                </p>
              </div>

              <button
                onClick={handleOtpSubmit}
                disabled={!isValidOtp || isLoading}
                className="btn-primary flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Verify & Continue
                  </>
                )}
              </button>

            </div>
            )}
          </div>
          {/* Bottom Band */}
          <div
            className="w-full py-2"
            style={{ background: '#0a2266' }}
          >&nbsp;</div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs font-bold mt-2">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
