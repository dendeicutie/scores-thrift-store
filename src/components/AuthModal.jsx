import React, { useState, useEffect } from "react";
import {
  X,
  Lock,
  AlertCircle,
  Smartphone,
  Mail,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { sanitizeInput, checkRateLimit } from "../utils/security";

export default function AuthModal({ open, onClose, users, onLoginSuccess, onRegisterUser }) {
  // Auth channels: "email" | "google-otp" | "phone-otp" | "facebook-oauth"
  const [authChannel, setAuthChannel] = useState("email");
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [accountType, setAccountType] = useState("buyer"); // "buyer" | "seller"

  // Standard Email/Password fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Google Gmail OTP fields
  const [gmailAddress, setGmailAddress] = useState("");
  const [gmailName, setGmailName] = useState("");

  // Phone / SIM SMS OTP fields
  const [countryCode, setCountryCode] = useState("+63");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneDisplayName, setPhoneDisplayName] = useState("");

  // Facebook OAuth simulation fields
  const [fbName, setFbName] = useState("Marco Santos");
  const [fbEmail, setFbEmail] = useState("marco.santos@facebook.com");

  // Shared OTP State
  const [otpStep, setOtpStep] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpTargetLabel, setOtpTargetLabel] = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  const [error, setError] = useState("");
  const [infoBanner, setInfoBanner] = useState("");

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  if (!open) return null;

  const resetStates = (nextChannel = "email") => {
    setAuthChannel(nextChannel);
    setOtpStep(false);
    setGeneratedOtp("");
    setEnteredOtp("");
    setError("");
    setInfoBanner("");
  };

  const issueSixDigitOtp = (destinationLabel, channelName) => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setEnteredOtp("");
    setOtpTargetLabel(destinationLabel);
    setOtpStep(true);
    setResendTimer(45);
    setError("");
    setInfoBanner(
      `${channelName} verification code dispatched to ${destinationLabel}. (Dev Sandbox OTP: ${code})`
    );
  };

  const completeSocialOrOtpAuth = ({ identifierEmail, identifierPhone, displayName, provider }) => {
    const existing = users.find(
      (u) =>
        u.role !== "admin" &&
        ((identifierEmail && u.email?.toLowerCase() === identifierEmail.toLowerCase()) ||
          (identifierPhone && u.phone === identifierPhone))
    );

    if (existing) {
      resetStates("email");
      onLoginSuccess(existing);
      onClose();
      return;
    }

    const newUser = {
      id: `u-${Date.now()}`,
      name: displayName || "Scores Member",
      email: identifierEmail || `${identifierPhone.replace(/\D/g, "")}@phone.scores.io`,
      phone: identifierPhone || "",
      password: "",
      authProvider: provider,
      role: accountType,
      sellerStatus: accountType === "seller" ? "pending" : "none",
    };

    resetStates("email");
    onRegisterUser(newUser);
    onClose();
  };

  // 1. Standard Email + Password Submit
  const handleEmailPasswordSubmit = (e) => {
    e.preventDefault();
    const rate = checkRateLimit("auth-attempt", 6, 60000);
    if (!rate.allowed) {
      setError(`Too many attempts. Try again in ${rate.retryAfterSec}s.`);
      return;
    }

    const cleanEmail = sanitizeInput(email).toLowerCase();
    const cleanName = sanitizeInput(name);

    if (mode === "login") {
      const found = users.find(
        (u) => u.email?.toLowerCase() === cleanEmail && u.password === password && u.role !== "admin"
      );
      if (!found) {
        setError("Invalid email or password. (Admins must sign in via /admin)");
        return;
      }
      resetStates("email");
      onLoginSuccess(found);
      onClose();
      return;
    }

    if (!cleanName || !cleanEmail || password.length < 6) {
      setError("Enter your name, valid email, and a password (min 6 characters).");
      return;
    }
    if (users.some((u) => u.email?.toLowerCase() === cleanEmail)) {
      setError("An account with this email already exists.");
      return;
    }

    const newUser = {
      id: `u-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password,
      authProvider: "email",
      role: accountType,
      sellerStatus: accountType === "seller" ? "pending" : "none",
    };

    resetStates("email");
    onRegisterUser(newUser);
    onClose();
  };

  // 2. Google Gmail OTP Request & Verification
  const handleSendGoogleOtp = (e) => {
    e.preventDefault();
    const rate = checkRateLimit("google-otp", 5, 60000);
    if (!rate.allowed) {
      setError(`OTP rate limit reached. Try again in ${rate.retryAfterSec}s.`);
      return;
    }

    const cleanGmail = sanitizeInput(gmailAddress).toLowerCase();
    if (!cleanGmail.endsWith("@gmail.com") && !cleanGmail.endsWith("@googlemail.com")) {
      setError("Please enter a valid @gmail.com address to receive your Google OTP.");
      return;
    }

    issueSixDigitOtp(cleanGmail, "Gmail");
  };

  // 3. Phone Number / SIM SMS OTP Request & Verification
  const handleSendPhoneOtp = (e) => {
    e.preventDefault();
    const rate = checkRateLimit("phone-otp", 5, 60000);
    if (!rate.allowed) {
      setError(`SMS rate limit reached. Try again in ${rate.retryAfterSec}s.`);
      return;
    }

    const digitsOnly = sanitizeInput(phoneNumber).replace(/\D/g, "");
    if (digitsOnly.length < 9 || digitsOnly.length > 12) {
      setError("Enter a valid mobile / SIM number (e.g. 9171234567).");
      return;
    }

    const fullNumber = `${countryCode}${digitsOnly}`;
    issueSixDigitOtp(fullNumber, "SIM / SMS");
  };

  // Verify 6-digit OTP for either Google Gmail or Phone SIM
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (enteredOtp.trim() !== generatedOtp) {
      setError("Incorrect 6-digit verification code. Check your message and try again.");
      return;
    }

    if (authChannel === "google-otp") {
      const cleanGmail = sanitizeInput(gmailAddress).toLowerCase();
      const derivedName = sanitizeInput(gmailName) || cleanGmail.split("@")[0];
      completeSocialOrOtpAuth({
        identifierEmail: cleanGmail,
        displayName: derivedName,
        provider: "google",
      });
    } else if (authChannel === "phone-otp") {
      const digitsOnly = sanitizeInput(phoneNumber).replace(/\D/g, "");
      const fullNumber = `${countryCode}${digitsOnly}`;
      const derivedName = sanitizeInput(phoneDisplayName) || `Member ${digitsOnly.slice(-4)}`;
      completeSocialOrOtpAuth({
        identifierPhone: fullNumber,
        displayName: derivedName,
        provider: "phone",
      });
    }
  };

  // 4. Facebook OAuth Continue
  const handleFacebookOAuthConfirm = (e) => {
    e.preventDefault();
    const cleanFbEmail = sanitizeInput(fbEmail).toLowerCase();
    const cleanFbName = sanitizeInput(fbName);
    if (!cleanFbEmail || !cleanFbName) {
      setError("Facebook profile name and email are required.");
      return;
    }
    completeSocialOrOtpAuth({
      identifierEmail: cleanFbEmail,
      displayName: cleanFbName,
      provider: "facebook",
    });
  };

  const RoleSelector = () => (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
        Account Role (For New Accounts)
      </label>
      <div className="grid grid-cols-2 gap-2">
        {["buyer", "seller"].map((type) => (
          <button
            type="button"
            key={type}
            onClick={() => setAccountType(type)}
            className={`py-2 rounded-lg text-xs font-bold uppercase border transition cursor-pointer ${
              accountType === type
                ? "bg-black text-white border-black"
                : "bg-white border-neutral-300 text-neutral-700 hover:border-black"
            }`}
          >
            {type === "buyer" ? "Buyer Account" : "Seller Account"}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-xl p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          aria-label="Close sign in modal"
          onClick={() => {
            resetStates("email");
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-neutral-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Scores Account
          </p>
          <h2 className="font-display text-2xl font-bold mt-1">
            {authChannel === "facebook-oauth"
              ? "Continue with Facebook"
              : authChannel === "google-otp"
              ? "Google Gmail Verification"
              : authChannel === "phone-otp"
              ? "Phone / SIM Verification"
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </h2>
        </div>

        {/* Social & Phone Quick Auth Buttons (shown on main screen) */}
        {authChannel === "email" && (
          <>
            <div className="space-y-2.5">
              {/* Facebook OAuth Button */}
              <button
                type="button"
                onClick={() => resetStates("facebook-oauth")}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center justify-center gap-2.5 transition cursor-pointer"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
                Continue with Facebook
              </button>

              {/* Google Button */}
              <button
                type="button"
                onClick={() => resetStates("google-otp")}
                className="w-full py-2.5 px-4 rounded-lg bg-white hover:bg-neutral-50 text-[#111111] border border-neutral-300 text-sm font-semibold flex items-center justify-center gap-2.5 transition cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 5c1.617 0 3.077.556 4.223 1.648l3.168-3.168C17.475 1.694 14.977 1 12 1 7.697 1 3.982 3.467 2.183 7.065l3.694 2.866C6.753 7.302 9.164 5 12 5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.275c0-.85-.076-1.668-.218-2.455H12v4.644h6.442c-.278 1.497-1.121 2.765-2.39 3.615v3.004h3.87c2.264-2.084 3.568-5.154 3.568-8.808z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.877 14.069A6.996 6.996 0 0 1 5.51 12c0-.718.128-1.414.367-2.069V7.065H2.183A10.992 10.992 0 0 0 1 12c0 1.775.425 3.455 1.183 4.935l3.694-2.866z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.985 7.28-2.667l-3.87-3.004c-.985.66-2.245 1.051-3.41 1.051-2.836 0-5.247-2.302-6.123-5.311l-3.694 2.866C3.982 20.533 7.697 23 12 23z"
                  />
                </svg>
                Continue with Google
              </button>

              {/* Phone Number Button */}
              <button
                type="button"
                onClick={() => resetStates("phone-otp")}
                className="w-full py-2.5 px-4 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-[#111111] text-sm font-semibold flex items-center justify-center gap-2.5 transition cursor-pointer"
              >
                <Smartphone className="w-4 h-4" />
                Continue with Phone Number
              </button>
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-neutral-200" />
              <span className="flex-shrink mx-3 text-[11px] uppercase tracking-wider text-neutral-400">
                or with email
              </span>
              <div className="flex-grow border-t border-neutral-200" />
            </div>

            {/* Standard Email & Password Form */}
            <form onSubmit={handleEmailPasswordSubmit} className="space-y-3.5">
              {mode === "register" && (
                <>
                  <RoleSelector />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={accountType === "seller" ? "Shop / Brand Name" : "Full Name"}
                    className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
                  />
                </>
              )}

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
              />

              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
              />

              {error && (
                <p className="text-xs text-red-600 font-medium flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-black text-white text-sm font-semibold hover:bg-neutral-800 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                {mode === "login"
                  ? "Sign In"
                  : `Register as ${accountType === "seller" ? "Seller" : "Buyer"}`}
              </button>
            </form>

            <div className="pt-3 border-t border-neutral-200 text-center text-xs text-neutral-600">
              {mode === "login" ? (
                <>
                  New to Scores?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setError("");
                    }}
                    className="font-bold text-black underline cursor-pointer"
                  >
                    Join Us
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setError("");
                    }}
                    className="font-bold text-black underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
          </>
        )}

        {/* CHANNEL 2: FACEBOOK OAUTH CONSENT FLOW */}
        {authChannel === "facebook-oauth" && (
          <form onSubmit={handleFacebookOAuthConfirm} className="space-y-4">
            <div className="rounded-xl border border-[#1877F2]/30 bg-[#1877F2]/5 p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#1877F2] font-bold text-sm">
                <ShieldCheck className="w-4 h-4" />
                Facebook OAuth 2.0 Single Sign-On
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Scores will receive your public profile name and verified Facebook email address to sign you in instantly.
              </p>
            </div>

            <RoleSelector />

            <div className="space-y-2.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Facebook Profile Details
              </label>
              <input
                type="text"
                required
                value={fbName}
                onChange={(e) => setFbName(e.target.value)}
                placeholder="Facebook Display Name"
                className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
              />
              <input
                type="email"
                required
                value={fbEmail}
                onChange={(e) => setFbEmail(e.target.value)}
                placeholder="Facebook Account Email"
                className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer"
            >
              Continue as {fbName || "Facebook User"}
            </button>

            <button
              type="button"
              onClick={() => resetStates("email")}
              className="w-full text-xs text-neutral-500 hover:text-black inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to all sign-in options
            </button>
          </form>
        )}

        {/* CHANNEL 3: GOOGLE GMAIL OTP FLOW */}
        {authChannel === "google-otp" && !otpStep && (
          <form onSubmit={handleSendGoogleOtp} className="space-y-4">
            <p className="text-xs text-neutral-600">
              Enter your Gmail address. We will send a 6-digit verification code directly to your Gmail inbox before creating or unlocking your account.
            </p>

            <RoleSelector />

            <input
              type="text"
              value={gmailName}
              onChange={(e) => setGmailName(e.target.value)}
              placeholder="Full Name or Shop Name (optional)"
              className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
            />

            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={gmailAddress}
                onChange={(e) => setGmailAddress(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full border border-neutral-300 rounded-lg pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-black text-white text-sm font-semibold hover:bg-neutral-800 cursor-pointer"
            >
              Send OTP Code to Gmail
            </button>

            <button
              type="button"
              onClick={() => resetStates("email")}
              className="w-full text-xs text-neutral-500 hover:text-black inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to all sign-in options
            </button>
          </form>
        )}

        {/* CHANNEL 4: PHONE NUMBER / SIM SMS OTP FLOW */}
        {authChannel === "phone-otp" && !otpStep && (
          <form onSubmit={handleSendPhoneOtp} className="space-y-4">
            <p className="text-xs text-neutral-600">
              Enter your active mobile number. A 6-digit SMS one-time password will be sent directly to your SIM card.
            </p>

            <RoleSelector />

            <input
              type="text"
              value={phoneDisplayName}
              onChange={(e) => setPhoneDisplayName(e.target.value)}
              placeholder="Full Name or Shop Name (optional)"
              className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
            />

            <div className="flex gap-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                aria-label="Country dialing code"
                className="border border-neutral-300 rounded-lg px-2.5 py-2.5 text-sm bg-neutral-50 font-medium"
              >
                <option value="+63">PH +63</option>
                <option value="+1">US +1</option>
                <option value="+65">SG +65</option>
                <option value="+81">JP +81</option>
              </select>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="917 123 4567"
                className="flex-1 border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-black text-white text-sm font-semibold hover:bg-neutral-800 cursor-pointer"
            >
              Send SMS OTP to Phone
            </button>

            <button
              type="button"
              onClick={() => resetStates("email")}
              className="w-full text-xs text-neutral-500 hover:text-black inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to all sign-in options
            </button>
          </form>
        )}

        {/* SHARED 6-DIGIT OTP VERIFICATION STEP (GMAIL & PHONE SIM) */}
        {(authChannel === "google-otp" || authChannel === "phone-otp") && otpStep && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {infoBanner && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{infoBanner}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Enter 6-Digit Code Sent to {otpTargetLabel}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full border border-neutral-300 rounded-lg px-4 py-3 text-center text-xl font-bold tracking-[0.4em]"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-black text-white text-sm font-semibold hover:bg-neutral-800 cursor-pointer"
            >
              Verify Code & Continue
            </button>

            <div className="flex items-center justify-between text-xs text-neutral-500 pt-1">
              <button
                type="button"
                onClick={() => setOtpStep(false)}
                className="hover:text-black inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Change {authChannel === "google-otp" ? "Gmail" : "Number"}
              </button>

              <button
                type="button"
                disabled={resendTimer > 0}
                onClick={() =>
                  issueSixDigitOtp(
                    otpTargetLabel,
                    authChannel === "google-otp" ? "Gmail" : "SIM / SMS"
                  )
                }
                className="inline-flex items-center gap-1 font-semibold text-black disabled:text-neutral-400 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}