
import {
  GraduationCap,
  BookOpen,
  Award,
  Laptop,
  Globe,
  ArrowRight,
  Sparkles,
  LockKeyhole,
} from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../assets/EDUNOVA VERTICAL.webp";
import { useState, useEffect } from "react";

const programmeTypes: {
  icon: typeof GraduationCap;
  title: string;
  tagline: string;
  description: string;
  path?: string;
  active: boolean;
}[] = [
  {
    icon: GraduationCap,
    title: "Undergraduate Programmes",
    tagline: "Begin your undergraduate journey at EduNova.",
    description:
      "Explore bachelor's degree programmes across Engineering, Computing, Business, Health Sciences, Arts, Sciences, and more.",
    path: "/admission/apply/undergraduate",
    active: true,
  },
  {
    icon: BookOpen,
    title: "Postgraduate Programmes",
    tagline: "Advance your knowledge and expertise.",
    description:
      "Explore Master's and PhD programmes designed for advanced study, research, and professional development.",
    active: false,
  },
  {
    icon: Award,
    title: "Professional Certificates",
    tagline: "Build skills that move your career forward.",
    description:
      "Gain industry-relevant knowledge and professional certifications through flexible programmes designed for career development.",
    active: false,
  },
  {
    icon: Laptop,
    title: "Open & Distance Learning",
    tagline: "Learn on your own terms.",
    description:
      "Access flexible degree and certificate programmes designed for students and professionals who need adaptable learning options.",
    active: false,
  },
  {
    icon: Globe,
    title: "International Programmes",
    tagline: "Study at EduNova from anywhere in the world.",
    description:
      "Explore programmes and study opportunities designed for international students and global learners.",
    active: false,
  },
];

export default function AdmissionPortal() {
  const [sessionMessage, setSessionMessage] = useState("");

  useEffect(() => {
    const shouldShow = sessionStorage.getItem("show_session_message");

    if (shouldShow === "true") {
      const message = sessionStorage.getItem("session_expired");

      if (message) {
        setSessionMessage(message);
      }

      sessionStorage.removeItem("show_session_message");
      sessionStorage.removeItem("session_expired");
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      {/* Session notification */}
      {sessionMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-lg">
          <div className="flex items-start justify-between gap-4 rounded-2xl border border-red-200 bg-white p-4 shadow-xl shadow-red-900/5">
            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <LockKeyhole size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Session expired
                </p>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">
                  {sessionMessage}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSessionMessage("")}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#101E35]">
        <div className="absolute -right-32 -top-40 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-[#B8901F]/10 blur-3xl" />

        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 pb-24 pt-12 text-center sm:px-8 sm:pt-16">
          <div className="mb-10 rounded-2xl bg-white px-4 py-2 shadow-lg shadow-black/10">
            <img
              src={logo}
              alt="EduNova University"
              className="h-12 lg:h-20 w-auto object-contain"
            />
          </div>

          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#B8901F]/30 bg-[#B8901F]/10 px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D8B85B] sm:text-xs">
            <Sparkles size={14} />
            EduNova Admission Portal
          </span>

          <h1 className="max-w-3xl font-serif text-3xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
            Your Future Starts
            <span className="block text-[#D8B85B]">With One Application.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
            Take the first step towards your academic and professional goals.
            Select a programme category below to begin your application at
            EduNova University.
          </p>

          <div className="mt-9 flex items-center gap-3 text-xs text-white/50">
            <span className="h-px w-8 bg-white/20" />
            SELECT YOUR PROGRAMME CATEGORY
            <span className="h-px w-8 bg-white/20" />
          </div>
        </div>
      </section>

      {/* Programme cards */}
      <main className="relative mx-auto -mt-12 max-w-6xl px-4 pb-20 sm:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {programmeTypes.map((type) => {
            const Icon = type.icon;

            const cardContent = (
              <>
                <div className="mb-6 flex items-start justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-colors ${
                      type.active
                        ? "bg-blue-50 text-[#1E3A8A]"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Icon size={27} strokeWidth={1.7} />
                  </div>

                  {type.active ? (
                    <span className="rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-green-700">
                      Available
                    </span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      Coming Soon
                    </span>
                  )}
                </div>

                <h2
                  className={`font-serif text-xl font-semibold leading-snug ${
                    type.active ? "text-[#14263F]" : "text-gray-500"
                  }`}
                >
                  {type.title}
                </h2>

                <p
                  className={`mt-2 text-sm font-semibold ${
                    type.active ? "text-[#B8901F]" : "text-gray-400"
                  }`}
                >
                  {type.tagline}
                </p>

                <p className="mt-4 min-h-[72px] text-sm leading-6 text-gray-500">
                  {type.description}
                </p>

                <div
                  className={`mt-7 flex items-center justify-between border-t pt-5 text-sm font-semibold ${
                    type.active
                      ? "border-gray-100 text-[#1E3A8A]"
                      : "border-gray-100 text-gray-400"
                  }`}
                >
                  {type.active ? (
                    <>
                      <span>Start Application</span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 transition-all group-hover:bg-[#1E3A8A] group-hover:text-white">
                        <ArrowRight size={17} />
                      </span>
                    </>
                  ) : (
                    <>
                      <span>Not Yet Available</span>
                      <LockKeyhole size={16} />
                    </>
                  )}
                </div>
              </>
            );

            return type.active && type.path ? (
              <Link
                key={type.title}
                to={type.path}
                className="group relative overflow-hidden rounded-3xl border border-blue-100 bg-white p-7 shadow-lg shadow-blue-950/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#1E3A8A]/30 hover:shadow-xl sm:p-8"
              >
                <div className="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-blue-50/70 transition-transform duration-300 group-hover:scale-125" />
                <div className="relative">{cardContent}</div>
              </Link>
            ) : (
              <div
                key={type.title}
                aria-disabled="true"
                className="cursor-not-allowed rounded-3xl border border-gray-100 bg-white/70 p-7 opacity-75 sm:p-8"
              >
                {cardContent}
              </div>
            );
          })}
        </div>

        {/* Footer note */}
        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500">
            Need assistance with your application?
          </p>
          <p className="mt-2 text-xs text-gray-400">
            EduNova University · Admissions Office
          </p>
        </div>
      </main>
    </div>
  );
}
