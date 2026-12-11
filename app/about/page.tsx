"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import {
  Button,
  Badge,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui";
import {
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  Wrench,
  GitBranch,
  GraduationCap,
  Globe,
  CalendarClock,
  Layers,
  Users,
  HelpCircle,
  MapPin,
  Mail,
} from "lucide-react";

const MISSION_VALUES = [
  {
    code: "01 // CONNECT",
    title: "Meet & Collaborate",
    accent: "#0078FE",
    description:
      "Meet student developers across Amal Jyothi who are passionate about engineering, design, and Google technologies—regardless of department or year.",
  },
  {
    code: "02 // LEARN",
    title: "Acquire Practical Skills",
    accent: "#1BC96F",
    description:
      "Go beyond lecture slides through hands-on workshops, study jams, code labs, and live architecture walkthroughs led by peers and industry mentors.",
  },
  {
    code: "03 // GROW",
    title: "Solve Real Problems",
    accent: "#EF2E2D",
    description:
      "Ship software for campus and regional communities, compete in Google Solution Challenges, and give back by mentoring the next cohort of builders.",
  },
] as const;

const MEMBER_BENEFITS = [
  {
    code: "BENEFIT 01",
    title: "Workshops",
    accent: "#0078FE",
    icon: Wrench,
    description:
      "Hands-on technical sessions covering Gemini AI, Next.js, Firebase, Google Cloud, Flutter, and Kotlin—focused on shipping working code.",
  },
  {
    code: "BENEFIT 02",
    title: "Project collaboration",
    accent: "#1BC96F",
    icon: GitBranch,
    description:
      "Form cross-disciplinary squads with fellow engineers and designers to build open-source campus tools and hackathon prototypes.",
  },
  {
    code: "BENEFIT 03",
    title: "Mentorship",
    accent: "#FEE048",
    icon: GraduationCap,
    description:
      "Direct guidance from track leads, senior student organizers, and GDG alumni on architecture, code reviews, and career readiness.",
  },
  {
    code: "BENEFIT 04",
    title: "Community exposure",
    accent: "#EF2E2D",
    icon: Globe,
    description:
      "Plug into the global Google Developer Groups ecosystem—connecting with DevFest speakers, Google Developer Experts, and regional chapters.",
  },
] as const;

const CHAPTER_WORKFLOW = [
  {
    step: "STEP 01 // CADENCE",
    title: "Weekly Study Jams & Labs",
    accent: "#0078FE",
    icon: CalendarClock,
    description:
      "Focused peer-led sessions where members follow structured Google Cloud, AI/ML, Web, and Android codelabs together.",
  },
  {
    step: "STEP 02 // TRACKS",
    title: "Specialized Domain Squads",
    accent: "#1BC96F",
    icon: Layers,
    description:
      "Dedicated AI/ML, Web, Cloud, Android, and Design tracks guided by Executive Committee leads and core builders.",
  },
  {
    step: "STEP 03 // EXECUTION",
    title: "Build Sprints & Demo Days",
    accent: "#EF2E2D",
    icon: Users,
    description:
      "Hackathons, Solution Challenge sprints, and public showcases where student teams present working products to the campus.",
  },
] as const;

const FAQ_ITEMS = [
  {
    id: "what-is-gdg",
    question: "What is GDSC / GDG on Campus?",
    answer:
      "Google Developer Student Clubs (now Google Developer Groups on Campus) are university-based community groups for students interested in Google developer technologies. Students from all undergraduate or postgraduate programs with an interest in growing as a developer can join.",
  },
  {
    id: "benefits",
    question: "What are the benefits of joining?",
    answer:
      "Members gain hands-on technical experience through workshops and study jams, collaborate on real software projects, receive mentorship from senior leads, and connect with a global network of student leaders and industry experts.",
  },
  {
    id: "non-cs",
    question: "Is it only for students in Computer Science?",
    answer:
      "No! Students from all departments and academic backgrounds at Amal Jyothi who are interested in engineering, design, product thinking, or community building are welcome.",
  },
  {
    id: "how-to-join",
    question: "How do I join GDG AJCE and is it free?",
    answer:
      "You can join GDG AJCE through our official chapter page, register for any upcoming workshop on the Programs page, or join our campus WhatsApp community. Membership and events are 100% free.",
  },
] as const;

export default function AboutPage() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".about-hero-item", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".about-why-island", {
        y: 30,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".about-why-island",
          start: "top 86%",
          once: true,
        },
      });

      gsap.from(".about-mission-card", {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".about-mission-grid",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".about-benefit-card", {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".about-benefits-grid",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".about-workflow-card", {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".about-workflow-grid",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".about-faq-box", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".about-faq-box",
          start: "top 86%",
          once: true,
        },
      });

      gsap.from(".about-cta-island", {
        y: 28,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".about-cta-island",
          start: "top 88%",
          once: true,
        },
      });
    }, mainRef);
    return () => ctx.revert();
  }, []);

  return (
    <main
      ref={mainRef}
      className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203] relative overflow-hidden pb-28 select-none"
    >
      {/* 1. CHAPTER INTRODUCTION */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-[clamp(3rem,6vw,5rem)]">
        <div className="gdg-grid items-end">
          <div className="col-span-4 md:col-span-8 lg:col-span-8 space-y-6">
            <div className="about-hero-item">
              <Badge
                variant="outline"
                className="px-4 py-1.5 bg-[#FFFFFF] border-[rgba(1,2,3,0.12)] text-[#010203] font-mono text-xs uppercase tracking-widest"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FEE048]" />
                <span>ABOUT GDG ON CAMPUS // AJCE</span>
              </Badge>
            </div>

            <h1 className="about-hero-item text-[clamp(2.75rem,7vw,5.75rem)] font-extrabold text-[#010203] tracking-[-0.05em] leading-[0.94]">
              Build solutions using Google technology.
            </h1>

            <p className="about-hero-item text-base sm:text-lg text-[#52525B] leading-relaxed max-w-2xl">
              Google Developer Groups on Campus at Amal Jyothi College of Engineering is a student-run engineering community dedicated to learning modern developer tools, collaborating on real software, and solving local problems together.
            </p>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <div className="about-hero-item gdg-box p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B]">
                  CHAPTER SNAPSHOT
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#1BC96F]" />
              </div>
              <p className="text-sm text-[#52525B] leading-relaxed">
                Open to every department at AJCE—covering AI/ML, Web, Cloud, Android, and Design Systems.
              </p>
              <div className="pt-1 flex flex-wrap gap-2.5">
                <Button asChild variant="google" size="sm">
                  <Link href="/programs">
                    Explore Programs <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/team">Meet the Team</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY GDG EXISTS AT AJCE */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(2rem,4vw,4rem)]">
        <div className="about-why-island rounded-[40px] md:rounded-[56px] bg-[#010203] text-white p-8 sm:p-14 lg:p-16 space-y-8">
          <div className="gdg-grid items-center">
            <div className="col-span-4 md:col-span-8 lg:col-span-7 space-y-5">
              <span className="inline-block font-mono text-xs text-[#1BC96F] font-bold uppercase tracking-widest">
                WHY GDG EXISTS AT AJCE
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[1.04]">
                Bridging university lectures and real-world engineering.
              </h2>
              <p className="text-sm sm:text-lg text-white/75 leading-relaxed">
                Traditional coursework teaches fundamentals, but shipping modern software requires hands-on practice with production tools. GDG AJCE exists to give students a collaborative space for weekly study jams, peer mentorship, and building real-world applications outside the standard syllabus.
              </p>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-5 flex flex-col gap-4 lg:items-end">
              <div className="w-full lg:max-w-sm rounded-[28px] bg-white/5 border border-white/15 p-6 space-y-4">
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#FEE048]">
                  OFFICIAL CHAPTER CHANNELS
                </p>
                <div className="flex flex-col gap-3">
                  <Button asChild variant="google" size="default" className="w-full justify-between">
                    <a
                      href="https://gdsc.community.dev/amal-jyothi-college-of-engineering-kanjirappally"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Official Chapter Page</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="default"
                    className="w-full justify-between border-white/20 bg-white/10 text-white hover:bg-white/20 hover:border-white/30"
                  >
                    <a
                      href="https://chat.whatsapp.com/I283WPrqz0yGAfmqL1Bb8o"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Join WhatsApp Community</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MISSION & VALUES */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3.5rem,7vw,6rem)]">
        <div className="space-y-3 mb-10">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#52525B]">
            MISSION & VALUES
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold text-[#010203] tracking-[-0.04em]">
            Our Core Pillars
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] max-w-xl">
            Three principles that guide every workshop, hackathon, and project sprint at Amal Jyothi.
          </p>
        </div>

        <div className="about-mission-grid gdg-grid">
          {MISSION_VALUES.map((item) => (
            <div
              key={item.code}
              className="about-mission-card col-span-4 md:col-span-4 lg:col-span-4 gdg-box p-7 sm:p-9 flex flex-col justify-between gap-6 hover:border-[#010203]/30 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-xs font-bold tracking-widest"
                    style={{ color: item.accent }}
                  >
                    {item.code}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.accent }}
                  />
                </div>
                <h3 className="text-2xl font-bold text-[#010203] tracking-[-0.03em]">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-[#52525B] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. WHAT MEMBERS GET */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vw,5rem)]">
        <div className="space-y-3 mb-10">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#52525B]">
            MEMBER EXPERIENCE
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold text-[#010203] tracking-[-0.04em]">
            What Members Get
          </h2>
        </div>

        <div className="about-benefits-grid gdg-grid">
          {MEMBER_BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="about-benefit-card col-span-4 md:col-span-4 lg:col-span-6 gdg-box p-7 sm:p-9 flex flex-col justify-between gap-6 hover:border-[#010203]/30 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#52525B]">
                      {benefit.code}
                    </span>
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center border border-[rgba(1,2,3,0.12)]"
                      style={{ backgroundColor: `${benefit.accent}1A` }}
                    >
                      <Icon
                        className="w-5 h-5"
                        style={{
                          color: benefit.accent === "#FEE048" ? "#010203" : benefit.accent,
                        }}
                      />
                    </div>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#010203] tracking-[-0.03em]">
                    {benefit.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#52525B] leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. HOW THE CHAPTER WORKS */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vw,5rem)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#52525B]">
              OPERATING MODEL
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-[#010203] tracking-[-0.04em]">
              How the Chapter Works
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/team">
              View Executive Committee <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>

        <div className="about-workflow-grid gdg-grid">
          {CHAPTER_WORKFLOW.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="about-workflow-card col-span-4 md:col-span-4 lg:col-span-4 gdg-box p-7 sm:p-8 space-y-5 bg-[#F7F8FA]"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-xs font-bold tracking-widest"
                    style={{ color: item.accent }}
                  >
                    {item.step}
                  </span>
                  <Icon className="w-5 h-5" style={{ color: item.accent }} />
                </div>
                <h3 className="text-xl font-bold text-[#010203] tracking-[-0.02em]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vw,5rem)]">
        <div className="gdg-grid items-start">
          <div className="col-span-4 md:col-span-8 lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#0078FE] font-semibold">
              <HelpCircle className="w-4 h-4" />
              <span>FAQ</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#010203] tracking-[-0.04em]">
              Questions you might have
            </h2>
            <p className="text-sm text-[#52525B] leading-relaxed">
              Everything new members ask before attending their first GDG AJCE workshop or applying for the core team.
            </p>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-8">
            <div className="about-faq-box gdg-box p-6 sm:p-8">
              <Accordion type="single" collapsible defaultValue={FAQ_ITEMS[0].id}>
                {FAQ_ITEMS.map((item) => (
                  <AccordionItem
                    key={item.id}
                    value={item.id}
                    className="border-[rgba(1,2,3,0.12)] last:border-b-0"
                  >
                    <AccordionTrigger className="text-base sm:text-lg font-bold text-[#010203] hover:text-[#0078FE] py-5">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm sm:text-base text-[#52525B] leading-relaxed pb-5">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>
      </section>

      {/* 7. JOIN CTA */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="about-cta-island rounded-[40px] md:rounded-[56px] bg-[#010203] text-white p-8 sm:p-14 lg:p-16 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <span className="inline-block font-mono text-xs uppercase tracking-widest text-[#FEE048]">
                JOIN GDG ON CAMPUS AJCE
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.02]">
                Start building with the chapter today.
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Explore upcoming workshops, meet the Executive Committee, or reach out to collaborate with us on campus events.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Button asChild variant="google" size="lg">
                <Link href="/programs">
                  Browse Programs <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:border-white/30"
              >
                <Link href="/contact">Contact Us</Link>
              </Button>
            </div>
          </div>

          <div className="pt-8 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-white/70">
            <div className="flex flex-wrap items-center gap-5">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#1BC96F]" />
                Amal Jyothi College of Engineering, Kanjirappally, Kerala
              </span>
              <a
                href="mailto:dsc@amaljyothi.ac.in"
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-[#0078FE]" />
                dsc@amaljyothi.ac.in
              </a>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs uppercase tracking-wider">
              <a
                href="https://www.instagram.com/gdscajce/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://www.linkedin.com/in/gdsc-amal-jyothi-a74979256/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
