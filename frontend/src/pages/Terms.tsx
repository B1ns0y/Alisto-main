import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const TOC_ITEMS = [
  { href: "#acceptance", label: "1. Acceptance of Terms" },
  { href: "#eligibility-and-account", label: "2. Eligibility & Account Security" },
  { href: "#acceptable-use", label: "3. Acceptable Use" },
  { href: "#user-content", label: "4. Your Tasks, Projects & Content" },
  { href: "#privacy", label: "5. Privacy & Data Protection" },
  { href: "#service-availability", label: "6. Service Availability & Updates" },
  { href: "#termination", label: "7. Account Suspension & Termination" },
  { href: "#disclaimers", label: "8. Disclaimers & Limitation of Liability" },
  { href: "#changes", label: "9. Changes to These Terms" },
] as const;

const Terms: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const isLoggedIn =
    isAuthenticated ||
    (typeof window !== "undefined" && Boolean(localStorage.getItem("access_token")));

  return (
    <div className="min-h-dvh bg-[#F6F9FC] text-[#252b42] flex flex-col font-sans">
      {/* Navbar */}
      <header className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <nav
          aria-label="Primary"
          className="w-full max-w-6xl mx-auto flex justify-between items-center py-4 sm:py-5 px-4 sm:px-6 md:px-8 animate-fade-in"
        >
          <Link
            to="/"
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            <img src="/logomark.png" alt="AListō" className="w-24 sm:w-28 h-auto" />
          </Link>

          <div className="hidden md:flex items-center space-x-8 text-sm">
            <Link
              to="/"
              className="text-slate-600 hover:text-[#007AFF] font-medium transition-colors"
            >
              Home
            </Link>
            <Link to="/terms" className="text-[#007AFF] font-semibold">
              Terms of Service
            </Link>
            <Link
              to="/privacy"
              className="text-slate-600 hover:text-[#007AFF] font-medium transition-colors"
            >
              Privacy Policy
            </Link>
          </div>

          {isLoggedIn ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
            >
              Sign up
            </Link>
          )}
        </nav>

        {/* Mobile Nav Strip */}
        <nav
          aria-label="Legal navigation"
          className="md:hidden w-full border-t border-slate-200/80 bg-slate-50/70 px-4 py-2 flex items-center gap-4 overflow-x-auto text-sm"
        >
          <Link
            to="/"
            className="whitespace-nowrap shrink-0 text-slate-600 hover:text-[#007AFF] font-medium"
          >
            Home
          </Link>
          <Link
            to="/terms"
            className="whitespace-nowrap shrink-0 text-[#007AFF] font-semibold"
          >
            Terms of Service
          </Link>
          <Link
            to="/privacy"
            className="whitespace-nowrap shrink-0 text-slate-600 hover:text-[#007AFF] font-medium"
          >
            Privacy Policy
          </Link>
        </nav>
      </header>

      {/* Content Container */}
      <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col md:flex-row px-4 sm:px-6 md:px-8 py-8 md:py-12 gap-8 animate-fade-in">
        {/* Table of Contents */}
        <aside className="md:w-64 shrink-0 md:sticky md:top-6 md:self-start bg-white md:bg-transparent border border-slate-200/80 md:border-none p-4 sm:p-5 md:p-0 rounded-2xl">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Table of Contents
          </h2>
          <ul className="space-y-2 text-sm text-slate-600">
            {TOC_ITEMS.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  className="hover:text-[#007AFF] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* Terms Content */}
        <main className="flex-1 min-w-0 bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8 md:p-10 space-y-8">
          <div className="border-b border-slate-200/80 pb-6">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#007AFF]/10 text-[#007AFF]">
              Legal
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#252b42]">
              Terms of Service
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Last updated: December 21, 2026
            </p>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              Welcome to AListō! These Terms of Service (&ldquo;Terms&rdquo;) govern
              your access to and use of AListō, a personal task management and to-do
              web application. By creating an account or using AListō, you agree to
              these Terms. If you do not agree, please do not use the service.
            </p>
          </div>

          <section id="acceptance" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              1. Acceptance of Terms
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              By accessing, registering for, or using AListō, you confirm that you
              have read, understood, and agreed to be bound by these Terms and our{" "}
              <Link
                to="/privacy"
                className="font-medium text-[#007AFF] hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section id="eligibility-and-account" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              2. Eligibility &amp; Account Security
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>You must be at least 13 years old to create an account and use AListō.</li>
              <li>
                You agree to provide accurate and up-to-date registration details,
                including a valid email address for account access and password resets.
              </li>
              <li>
                You are responsible for safeguarding your password and for all activity
                that occurs under your account. Do not share your login credentials with
                others.
              </li>
            </ul>
          </section>

          <section id="acceptable-use" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              3. Acceptable Use
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              AListō is built for personal task organization and productivity. When
              using the service, you agree not to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>Use AListō for any unlawful, fraudulent, or unauthorized purpose.</li>
              <li>
                Attempt to gain unauthorized access to other accounts, servers, or
                infrastructure, or interfere with the availability or security of the
                service.
              </li>
              <li>
                Reverse-engineer, scrape, or disrupt the platform using automated tools
                or abusive traffic.
              </li>
              <li>
                Upload malicious files, executable code, or harmful content (for
                example, through profile pictures or task fields).
              </li>
            </ul>
          </section>

          <section id="user-content" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              4. Your Tasks, Projects &amp; Content
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>
                You retain full ownership of the tasks, notes, projects, and profile
                images you create or upload in AListō.
              </li>
              <li>
                You grant AListō a limited license to store, process, and display your
                content solely as needed to operate, maintain, and provide the app to
                you.
              </li>
              <li>
                We do not sell your content or personal information to third parties.
              </li>
            </ul>
          </section>

          <section id="privacy" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              5. Privacy &amp; Data Protection
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Your privacy matters to us. Our{" "}
              <Link
                to="/privacy"
                className="font-medium text-[#007AFF] hover:underline"
              >
                Privacy Policy
              </Link>{" "}
              explains what information we collect, how we use and protect it, and the
              controls available to you.
            </p>
          </section>

          <section id="service-availability" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              6. Service Availability &amp; Updates
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>
                We strive to keep AListō reliable and accessible, but we cannot
                guarantee uninterrupted or error-free operation.
              </li>
              <li>
                We may update, modify, or discontinue features over time to improve
                performance, security, or usability.
              </li>
            </ul>
          </section>

          <section id="termination" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              7. Account Suspension &amp; Termination
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We may suspend or terminate your access to AListō if you materially
              violate these Terms, engage in abusive or harmful activity, or attempt
              to compromise the security of the service.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              You may stop using AListō at any time and can delete your tasks or
              projects directly inside the app. You may also request permanent deletion
              of your account; please note that deleting an account permanently removes
              associated tasks and projects and cannot be undone.
            </p>
          </section>

          <section id="disclaimers" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              8. Disclaimers &amp; Limitation of Liability
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              AListō is provided on an &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; basis without warranties of any kind, express or
              implied. To the fullest extent permitted by applicable law, AListō is
              not liable for:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>
                Indirect, incidental, or consequential damages arising from your use of
                the service.
              </li>
              <li>
                Temporary unavailability, missed reminders, or loss of data caused by
                technical issues, network outages, or third-party infrastructure.
              </li>
            </ul>
          </section>

          <section id="changes" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              9. Changes to These Terms
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We may revise these Terms from time to time. When we make updates, we
              will post the revised version on this page and update the &ldquo;Last
              updated&rdquo; date above. Continued use of AListō after changes take
              effect means you accept the updated Terms.
            </p>
          </section>
        </main>
      </div>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-500">
        <p>&copy; {new Date().getFullYear()} AListō</p>
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-[#007AFF] transition-colors">
            Home
          </Link>
          <Link to="/privacy" className="hover:text-[#007AFF] transition-colors">
            Privacy Policy
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default Terms;
