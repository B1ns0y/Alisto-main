import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { IUserLoginData } from "@/interface/interfaces";
import useMutationAuth from "@/hooks/tanstack/auth/useMutationAuth";
import AlistoWordmark from "@/components/AlistoWordmark";

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-[#252b42] placeholder:text-slate-400 focus:bg-white focus:border-[#007AFF] focus:outline-none focus:ring-4 focus:ring-[#007AFF]/10 transition-colors";

const Login: React.FC = () => {
  const savedUsername =
    typeof window !== "undefined" ? localStorage.getItem("saved_username") || "" : "";

  const [username, setUsername] = useState(savedUsername);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(savedUsername));

  const { useMutationLogin } = useMutationAuth();
  const { mutate: loginUser, isPending, errorMessage } = useMutationLogin();

  const handleLogin = (data: IUserLoginData) => {
    loginUser({ ...data, rememberMe });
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
            to="/register"
            className="bg-white/90 hover:bg-white text-[#252b42] border border-white/90 text-xs font-semibold px-3.5 py-1.5 rounded-xl shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
          >
            Sign up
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

      {/* Left Cloud Showcase Panel */}
      <aside className="hidden md:flex md:w-1/2 relative flex-col justify-between p-10 lg:p-14 bg-[url('/clouds.png')] bg-cover bg-center md:rounded-r-[64px] shadow-[0_20px_60px_-15px_rgba(0,122,255,0.18)] overflow-hidden slide-in">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-50/40 via-transparent to-transparent"
        />

        <div className="relative z-10">
          <Link
            to="/"
            className="inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            <img src="/logomark.png" alt="AListō" className="w-28 h-auto" />
          </Link>
        </div>

        <div className="relative z-10 text-center my-auto py-8">
          <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-[#252b42]">
            Welcome to <AlistoWordmark />
          </h2>
          <p className="mt-3 text-base text-slate-600 max-w-sm mx-auto">
            Your Plans, Your Moves, AListō Grooves.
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

        <div className="relative z-10 flex flex-col items-center gap-3">
          <p className="text-sm text-slate-600">New to AListō?</p>
          <Link
            to="/register"
            className="bg-white/90 hover:bg-white text-[#252b42] border border-white/90 font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            Create an account
          </Link>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex-1 flex flex-col justify-start md:justify-center items-center px-5 py-7 sm:px-10 sm:py-10 bg-white blur-effect">
        <div className="w-full max-w-md">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#252b42]">
            Log in
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Welcome back! Enter your details to continue.
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {errorMessage}
            </div>
          )}

          <form
            className="mt-7 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin({ username, password });
            }}
          >
            <div>
              <label
                htmlFor="login-username"
                className="block text-sm font-medium text-[#252b42] mb-1.5"
              >
                Username or Email
              </label>
              <input
                id="login-username"
                className={INPUT_CLASS}
                placeholder="Enter your username or email"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#252b42] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  className={`${INPUT_CLASS} pr-11`}
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <label
                htmlFor="rememberMe"
                className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#007AFF] cursor-pointer"
                />
                Remember me
              </label>
              <Link
                to="/set-password/"
                className="text-sm font-medium text-[#007AFF] hover:text-[#0066D6] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] rounded-sm"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-[#007AFF] hover:bg-[#0066D6] active:bg-[#0057B8] text-white font-semibold py-2.5 px-4 rounded-xl shadow-md shadow-blue-500/20 transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
            >
              {isPending ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="md:hidden mt-6 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#007AFF] hover:text-[#0066D6] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;
