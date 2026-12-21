import React from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Search, Star } from "lucide-react";
import AlistoWordmark from "@/components/AlistoWordmark";

const CLOUDS = [
  { src: "/cloud-a.svg", top: "6%", width: "w-56 md:w-72", opacity: 0.9, duration: "46s", delay: "-6s" },
  { src: "/cloud-b.svg", top: "16%", width: "w-36 md:w-48", opacity: 0.75, duration: "38s", delay: "-22s" },
  { src: "/cloud-c.svg", top: "24%", width: "w-52 md:w-64", opacity: 0.85, duration: "62s", delay: "-14s" },
  { src: "/cloud-b.svg", top: "34%", width: "w-44 md:w-56", opacity: 0.7, duration: "54s", delay: "-36s" },
  { src: "/cloud-a.svg", top: "40%", width: "w-48 md:w-60", opacity: 0.65, duration: "72s", delay: "-48s" },
  { src: "/cloud-c.svg", top: "46%", width: "w-40 md:w-52", opacity: 0.8, duration: "48s", delay: "-30s" },
] as const;

const FEATURES = [
  {
    icon: CalendarCheck,
    title: "Focus on Today",
    description:
      "Filter your list by Today so you only see what needs attention right now.",
  },
  {
    icon: Star,
    title: "Flag What Matters",
    description:
      "Mark important tasks and set deadlines with dates and times so nothing slips.",
  },
  {
    icon: Search,
    title: "Find Anything Fast",
    description:
      "Search, edit, and check off your to-dos in seconds across desktop and mobile.",
  },
] as const;

const Home: React.FC = () => {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-[url('/background.png')] bg-cover bg-center flex flex-col justify-between font-sans">
      {/* Navbar */}
      <header className="relative z-20 w-full">
        <nav
          aria-label="Primary"
          className="w-full max-w-6xl mx-auto flex justify-between items-center py-4 sm:py-5 px-4 sm:px-5 md:px-8"
        >
          <Link
            to="/"
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            <img src="/logomark.png" alt="AListō" className="w-24 sm:w-28 h-auto" />
          </Link>

          <Link
            to="/login"
            className="bg-white/90 hover:bg-white text-[#252b42] border border-slate-200/80 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            Login
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="relative z-20 flex-1 flex flex-col justify-center w-full max-w-6xl mx-auto px-5 md:px-8 py-8 md:py-12">
        {/* Hero */}
        <section className="flex flex-col-reverse md:flex-row items-center justify-between gap-10 md:gap-12">
          {/* Left Content */}
          <div
            className="flex-1 w-full max-w-xl text-center md:text-left flex flex-col items-center md:items-start animate-fade-up motion-reduce:animate-none"
            style={{ animationDelay: "0ms" }}
          >
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-[#252b42]">
              Stay Organized with{" "}
              <AlistoWordmark />
            </h1>

            <p className="mt-4 max-w-md text-base sm:text-lg leading-relaxed text-slate-600">
              Your Plans, Your Moves, AListō Grooves. Manage tasks effortlessly,
              stay on top of your to-dos, and get things done—your way.
            </p>

            <div className="mt-8 w-full sm:w-auto flex flex-wrap items-center justify-center md:justify-start gap-3">
              <Link
                to="/register"
                className="w-full sm:w-auto text-center bg-[#007AFF] hover:bg-[#0066D6] active:bg-[#0057B8] text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-blue-500/20 transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
              >
                Create an Account
              </Link>
            </div>
          </div>

          {/* Right Mascot */}
          <div
            className="flex-1 flex items-center justify-center relative w-full max-w-[220px] sm:max-w-[320px] md:max-w-[360px] aspect-square animate-fade-up motion-reduce:animate-none"
            style={{ animationDelay: "100ms" }}
          >
            <img
              src="/Circle.png"
              alt=""
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[88%] h-auto pointer-events-none select-none z-0"
            />
            <img
              src="/cat.png"
              alt="Pixel art cat resting on a desktop computer displaying the AListō logo"
              className="relative z-10 w-[78%] h-auto [image-rendering:pixelated] drop-shadow-sm animate-float motion-reduce:animate-none will-change-transform"
            />
          </div>
        </section>

        {/* Feature Highlights */}
        <section
          aria-label="Key features"
          className="mt-12 md:mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {FEATURES.map(({ icon: Icon, title, description }, index) => (
            <div
              key={title}
              className="bg-white/80 backdrop-blur-sm border border-white/90 rounded-2xl p-5 shadow-sm text-left animate-fade-up motion-reduce:animate-none transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-md"
              style={{ animationDelay: `${160 + index * 70}ms` }}
            >
              <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#007AFF]/10 text-[#007AFF] mb-3">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-[#252b42]">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-20 w-full max-w-6xl mx-auto px-5 md:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
        <p>© {new Date().getFullYear()} AListō</p>
        <div className="flex items-center gap-6">
          <Link
            to="/terms"
            className="hover:text-[#007AFF] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            Terms of Service
          </Link>
          <Link
            to="/privacy"
            className="hover:text-[#007AFF] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            Privacy Policy
          </Link>
        </div>
      </footer>

      {/* Ambient Clouds */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-10"
      >
        {CLOUDS.map((cloud, index) => (
          <img
            key={`${cloud.src}-${index}`}
            src={cloud.src}
            alt=""
            className={`absolute left-0 h-auto ${cloud.width} animate-cloud motion-reduce:animate-none will-change-transform`}
            style={{
              top: cloud.top,
              opacity: cloud.opacity,
              animationDuration: cloud.duration,
              animationDelay: cloud.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Home;
