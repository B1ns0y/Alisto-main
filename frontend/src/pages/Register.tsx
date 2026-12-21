import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import useMutationAuth from "@/hooks/tanstack/auth/useMutationAuth";

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-[#252b42] placeholder:text-slate-400 focus:bg-white focus:border-[#007AFF] focus:outline-none focus:ring-4 focus:ring-[#007AFF]/10 transition-colors";

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { useMutationRegister } = useMutationAuth();
  const { mutate: registerUser, isPending: isSubmitting } = useMutationRegister();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    if (formData.password.length < 6) {
      setErrors(["Password must be at least 6 characters."]);
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setErrors(["Passwords do not match."]);
      return;
    }

    registerUser(formData);
  };

  return (
    <div className="min-h-dvh flex flex-col md:flex-row bg-white overflow-x-hidden font-sans">
      {/* Mobile Cloud Header */}
      <header className="md:hidden relative w-full bg-[url('/clouds.png')] bg-cover bg-center rounded-b-[32px] px-5 pt-5 pb-6 shadow-[0_12px_32px_-12px_rgba(0,122,255,0.16)] overflow-hidden shrink-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-50/45 via-transparent to-transparent"
        />
        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            <img src="/logomark.png" alt="AListō" className="w-24 h-auto" />
          </Link>
          <Link
            to="/login"
            className="bg-white/90 hover:bg-white text-[#252b42] border border-white/90 text-xs font-semibold px-3.5 py-1.5 rounded-xl shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
          >
            Log in
          </Link>
        </div>
        <div className="relative z-10 mx-auto mt-2 w-24 aspect-square flex items-center justify-center">
          <img
            src="/Circle.png"
            alt=""
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-auto opacity-90 pointer-events-none select-none z-0"
          />
          <img
            src="/cat.png"
            alt="Pixel art cat resting on a desktop computer displaying the AListō logo"
            className="relative z-10 w-[80%] h-auto [image-rendering:pixelated] animate-float motion-reduce:animate-none drop-shadow-sm"
          />
        </div>
      </header>

      {/* Left Form Panel */}
      <main className="flex-1 flex flex-col justify-start md:justify-center items-center px-5 py-7 sm:px-10 sm:py-10 bg-white blur-effect">
        <div className="w-full max-w-md">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#252b42]">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Start organizing your daily tasks with AListō.
          </p>

          {errors.length > 0 && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {errors.map((error, index) => (
                <p key={index}>{error}</p>
              ))}
            </div>
          )}

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="register-full-name"
                  className="block text-sm font-medium text-[#252b42] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="register-full-name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className={INPUT_CLASS}
                  placeholder="Jane Doe"
                  type="text"
                  autoComplete="name"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="register-username"
                  className="block text-sm font-medium text-[#252b42] mb-1.5"
                >
                  Username
                </label>
                <input
                  id="register-username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className={INPUT_CLASS}
                  placeholder="janedoe"
                  type="text"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-sm font-medium text-[#252b42] mb-1.5"
              >
                Email
              </label>
              <input
                id="register-email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={INPUT_CLASS}
                placeholder="you@example.com"
                type="email"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-sm font-medium text-[#252b42] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`${INPUT_CLASS} pr-11`}
                  placeholder="Create a password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 transition-colors focus-visible:outline-none focus-visible:text-[#007AFF]"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">At least 6 characters.</p>
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-sm font-medium text-[#252b42] mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  className={`${INPUT_CLASS} pr-11`}
                  placeholder="Re-enter your password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 transition-colors focus-visible:outline-none focus-visible:text-[#007AFF]"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#007AFF] hover:bg-[#0066D6] active:bg-[#0057B8] text-white font-semibold py-2.5 px-4 rounded-xl shadow-md shadow-blue-500/20 transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
            >
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-500">
            By creating an account, you agree to our{" "}
            <Link
              to="/terms"
              className="font-medium text-slate-700 hover:text-[#007AFF] hover:underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy"
              className="font-medium text-slate-700 hover:text-[#007AFF] hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </p>

          <p className="md:hidden mt-5 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#007AFF] hover:text-[#0066D6] hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </main>

      {/* Right Cloud Showcase Panel */}
      <aside className="hidden md:flex md:w-1/2 relative flex-col justify-between p-10 lg:p-14 bg-[url('/clouds.png')] bg-cover bg-center md:rounded-l-[64px] shadow-[0_20px_60px_-15px_rgba(0,122,255,0.18)] overflow-hidden slide-in-right">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-50/40 via-transparent to-transparent"
        />

        <div className="relative z-10 flex justify-end">
          <Link
            to="/"
            className="inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            <img src="/logomark.png" alt="AListō" className="w-28 h-auto" />
          </Link>
        </div>

        <div className="relative z-10 text-center my-auto py-8">
          <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-[#252b42]">
            Welcome <span className="text-[#007AFF]">Back!</span>
          </h2>
          <p className="mt-3 text-base text-slate-600 max-w-sm mx-auto">
            Already have an account? Sign in to pick up right where you left off.
          </p>

          <div className="relative mx-auto mt-8 w-52 lg:w-60 aspect-square flex items-center justify-center">
            <img
              src="/Circle.png"
              alt=""
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[88%] h-auto opacity-90 pointer-events-none select-none z-0"
            />
            <img
              src="/cat.png"
              alt="Pixel art cat resting on a desktop computer displaying the AListō logo"
              className="relative z-10 w-[78%] h-auto [image-rendering:pixelated] animate-float motion-reduce:animate-none will-change-transform drop-shadow-sm"
            />
          </div>
        </div>

        <div className="relative z-10 flex justify-center">
          <Link
            to="/login"
            className="bg-white/90 hover:bg-white text-[#252b42] border border-white/90 font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            Log in
          </Link>
        </div>
      </aside>
    </div>
  );
};

export default Register;
