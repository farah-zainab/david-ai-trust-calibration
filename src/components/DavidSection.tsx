"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

type ConfidenceLevel = "high" | "medium" | "low";

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
  trust?: {
    confidence: number;
    level: ConfidenceLevel;
    reasoning: string;
    verify: boolean;
  };
}

interface Scenario {
  label: string;
  question: string;
  answer: string;
  confidence: number;
  level: ConfidenceLevel;
  reasoning: string;
  verify: boolean;
}

const SCENARIOS: Record<string, Scenario> = {
  climate: {
    label: "Climate change",
    question: "Is climate change caused by humans?",
    answer:
      "Yes. Human activity, especially burning fossil fuels, is the main cause of the warming observed since the mid-20th century. This conclusion is supported by atmospheric records, ocean temperatures and changes in glaciers.",
    confidence: 94,
    level: "high",
    reasoning:
      "This answer is supported by major scientific assessments and a large body of peer-reviewed research. The evidence is consistent across independent research groups.",
    verify: false,
  },

  medical: {
    label: "Medical advice",
    question: "Can I take ibuprofen with blood pressure medication?",
    answer:
      "It depends on the medication you take. Ibuprofen can interfere with some blood pressure medicines and may raise blood pressure in certain people. A doctor or pharmacist should check your specific combination before you act.",
    confidence: 38,
    level: "low",
    reasoning:
      "The answer depends on the exact medication, dosage and health history. I can flag a general risk, but I do not have enough personal information to give a safe recommendation.",
    verify: true,
  },

  history: {
    label: "Historical fact",
    question: "Why was Machu Picchu built?",
    answer:
      "Machu Picchu was built in the 15th century during the reign of the Inca emperor Pachacuti. Most historians believe it served as a royal estate and ceremonial center rather than a military fortress. Its mountain location, sophisticated stone construction, agricultural terraces, and integration with the surrounding landscape demonstrate the Incas' remarkable engineering and cultural values. Although many details remain uncertain, archaeological evidence suggests it was an important site for elite residence, ritual, and administration.",
    confidence: 94,
    level: "high",
    reasoning:
      "Archaeological research strongly supports Machu Picchu's connection to Emperor Pachacuti and its ceremonial and residential functions. However, because the Inca left no written records describing the site's exact purpose, historians continue to debate some aspects of its use.",
    verify: false,
  },

  opinion: {
    label: "Subjective question",
    question: "What is the best programming language to learn?",
    answer:
      "Python is a useful starting point because it is used in AI, data science, automation and web development. But the best choice depends on what you want to build.",
    confidence: 61,
    level: "medium",
    reasoning:
      "This answer reflects broad industry use, but the word 'best' is subjective. Your goal matters more than a general ranking.",
    verify: false,
  },
};

const CONFIDENCE_COLOR: Record<ConfidenceLevel, string> = {
  high: "#16a34a",
  medium: "#d97706",
  low: "#dc2626",
};

const CONFIDENCE_LABEL: Record<ConfidenceLevel, string> = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

const RESEARCH_FINDINGS = ["Confidence cues can shape perceived trust", "Explanations can encourage scrutiny", "Verification prompts may support more careful decisions"];

function createId() {
  return Math.random().toString(36).slice(2);
}

function TrustLayer({
  confidence,
  level,
  reasoning,
  verify,
}: {
  confidence: number;
  level: ConfidenceLevel;
  reasoning: string;
  verify: boolean;
}) {
  const [open, setOpen] = useState(false);
  const confidenceColor = CONFIDENCE_COLOR[level];

  return (
    <div className="david-trust-layer">
      <div className="david-confidence-row">
        <span className="david-confidence-label">
          {CONFIDENCE_LABEL[level]}
        </span>

        <div className="david-confidence-track">
          <div
            className="david-confidence-fill"
            style={{
              width: `${confidence}%`,
              background: confidenceColor,
            }}
          />
        </div>

        <span
          className="david-confidence-number"
          style={{ color: confidenceColor }}
        >
          {confidence}%
        </span>
      </div>

      <button
        type="button"
        className="david-reasoning-button"
        onClick={() => setOpen((current) => !current)}
      >
        <span
          aria-hidden="true"
          className="david-reasoning-arrow"
          style={{
            transform: open ? "rotate(90deg)" : "rotate(0deg)",
          }}
        >
          ▶
        </span>
        Why this confidence?
      </button>

      {open && <div className="david-reasoning-panel">{reasoning}</div>}

      {verify && (
        <div className="david-verification-warning">Verify before acting</div>
      )}
    </div>
  );
}

function TypingDots() {
  return (
    <div className="david-typing-dots">
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          style={{
            animationDelay: `${index * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
}

function SparkLines({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <div className="david-sparks" aria-hidden="true">
      <svg
        viewBox="0 0 62 58"
        width="62"
        height="58"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          className="david-spark-line"
          d="M18 27L7 23"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <path
          className="david-spark-line"
          d="M27 17L23 5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <path
          className="david-spark-line"
          d="M38 22L48 13"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function DavidSection({ compact = false }: { compact?: boolean } = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const [visible, setVisible] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showFirstVisitCue, setShowFirstVisitCue] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: createId(),
      role: "ai",
      text: "Hi, I’m David. Choose a question below and I’ll show you how confident I am, why, and when you should verify the answer.",
    },
  ]);

  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);

  useEffect(() => {
    const element = sectionRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const hasSeenCue = window.localStorage.getItem(
      "farah-david-interaction-cue-seen",
    );

    if (!hasSeenCue) {
      setShowFirstVisitCue(true);

      window.localStorage.setItem("farah-david-interaction-cue-seen", "true");
    }
  }, []);

  useEffect(() => {
    const element = chatContainerRef.current;

    if (!element) return;

    element.scrollTop = element.scrollHeight;
  }, [messages, typing]);

  function registerInteraction() {
    setHasInteracted(true);
    setShowFirstVisitCue(false);
  }

  function addAIResponse(scenario: Scenario) {
    setTyping(true);

    window.setTimeout(() => {
      setTyping(false);

      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          role: "ai",
          text: scenario.answer,
          trust: {
            confidence: scenario.confidence,
            level: scenario.level,
            reasoning: scenario.reasoning,
            verify: scenario.verify,
          },
        },
      ]);
    }, 900);
  }

  function handleScenario(key: string) {
    const scenario = SCENARIOS[key];

    registerInteraction();
    setActiveScenario(key);

    setMessages((previous) => [
      ...previous,
      {
        id: createId(),
        role: "user",
        text: scenario.question,
      },
    ]);

    addAIResponse(scenario);
  }

  function handleSend() {
    const value = input.trim();

    if (!value) return;

    registerInteraction();
    setInput("");
    setActiveScenario(null);

    setMessages((previous) => [
      ...previous,
      {
        id: createId(),
        role: "user",
        text: value,
      },
    ]);

    setTyping(true);

    window.setTimeout(() => {
      setTyping(false);

      const confidence = 55;

      const level: ConfidenceLevel =
        confidence >= 80 ? "high" : confidence >= 65 ? "medium" : "low";

      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          role: "ai",
          text: "This falls outside my prepared research scenarios. I can give a general response, but this is a fixed demonstration reply, not a live AI answer.",
          trust: {
            confidence,
            level,
            reasoning:
              "This is a fixed demonstration response; the confidence number is illustrative and not calculated by an AI model.",
            verify: confidence < 65,
          },
        },
      ]);
    }, 1000);
  }

  return (
    <>
      <style>{`
        @keyframes davidMessageIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes davidDotBounce {
          0%,
          60%,
          100% {
            transform: translateY(0);
          }

          30% {
            transform: translateY(-5px);
          }
        }

        @keyframes davidSectionReveal {
          from {
            opacity: 0;
            transform: translateY(20px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes davidWindowPulse {
          0%,
          100% {
            border-color: color-mix(
              in oklch,
              var(--primary) 48%,
              transparent
            );

            box-shadow:
              0 0 0 1px color-mix(
                in oklch,
                var(--primary) 22%,
                transparent
              ),
              0 0 22px color-mix(
                in oklch,
                var(--primary) 24%,
                transparent
              ),
              0 0 58px color-mix(
                in oklch,
                var(--primary) 14%,
                transparent
              ),
              0 20px 70px rgba(0, 0, 0, 0.34);
          }

          50% {
            border-color: color-mix(
              in oklch,
              var(--primary) 88%,
              white 8%
            );

            box-shadow:
              0 0 0 1px color-mix(
                in oklch,
                var(--primary) 48%,
                transparent
              ),
              0 0 34px color-mix(
                in oklch,
                var(--primary) 48%,
                transparent
              ),
              0 0 86px color-mix(
                in oklch,
                var(--primary) 24%,
                transparent
              ),
              0 24px 78px rgba(0, 0, 0, 0.4);
          }
        }

        @keyframes davidAmbientPulse {
          0%,
          100% {
            opacity: 0.62;
          }

          50% {
            opacity: 1;
          }
        }

        @keyframes davidSparkPulse {
          0%,
          100% {
            opacity: 0.35;
          }

          45% {
            opacity: 1;
          }

          70% {
            opacity: 0.62;
          }
        }

        @keyframes davidScenarioHint {
          0%,
          100% {
            box-shadow:
              0 0 0 0 color-mix(
                in oklch,
                var(--primary) 0%,
                transparent
              ),
              0 0 0 2px color-mix(
                in oklch,
                var(--primary) 10%,
                transparent
              );
          }

          50% {
            box-shadow:
              0 0 0 6px color-mix(
                in oklch,
                var(--primary) 9%,
                transparent
              ),
              0 7px 18px color-mix(
                in oklch,
                var(--primary) 15%,
                transparent
              );
          }
        }

        .david-section-reveal {
          opacity: 0;
        }

        .david-section-reveal.is-visible {
          animation:
            davidSectionReveal 0.8s
            cubic-bezier(0.22, 1, 0.36, 1)
            forwards;
        }

        .david-window {
          --david-ui-border: #E8E7EE;
          animation:
            davidWindowPulse 2.2s
            ease-in-out
            infinite;
          transition:
            border-color 0.3s ease,
            box-shadow 0.3s ease;
          will-change:
            border-color,
            box-shadow;
        }

        .david-window:hover,
        .david-window:focus-within {
          border-color: color-mix(
            in oklch,
            var(--primary) 96%,
            white 10%
          ) !important;

          box-shadow:
            0 0 0 1px color-mix(
              in oklch,
              var(--primary) 58%,
              transparent
            ),
            0 0 42px color-mix(
              in oklch,
              var(--primary) 54%,
              transparent
            ),
            0 0 100px color-mix(
              in oklch,
              var(--primary) 28%,
              transparent
            ),
            0 28px 86px rgba(0, 0, 0, 0.42) !important;
        }

        .david-ambient {
          animation:
            davidAmbientPulse 2.2s
            ease-in-out
            infinite;
          will-change: opacity;
        }

        .david-sparks {
          position: absolute;
          top: -28px;
          right: -28px;
          z-index: 5;
          width: 62px;
          height: 58px;
          color: var(--primary);
          pointer-events: none;
        }

        .david-spark-line {
          transform-box: fill-box;
          transform-origin: center;
          animation: davidSparkPulse 1.25s ease-in-out infinite;
        }

        .david-spark-line:nth-child(2) {
          animation-delay: 0.16s;
        }

        .david-spark-line:nth-child(3) {
          animation-delay: 0.32s;
        }

        /*
          Everything below belongs to the light David prototype.
          These styles deliberately use the prototype tokens from globals.css.
        */

        .david-trust-layer {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-top: 8px;
          padding: 13px 14px;
          border: 1px solid var(--david-ui-border);
          border-radius: 10px;
          background: var(--prototype-background);
          color: var(--prototype-foreground);
          animation:
            davidMessageIn 0.4s
            cubic-bezier(0.22, 1, 0.36, 1)
            both;
        }

        .david-confidence-row {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .david-confidence-label {
          min-width: 88px;
          color: var(--prototype-muted);
          font-family: var(--font-geist-mono), monospace;
          font-size: 10px;
          white-space: nowrap;
        }

        .david-confidence-track {
          flex: 1;
          height: 3px;
          overflow: hidden;
          border-radius: 999px;
          background: var(--david-ui-border);
        }

        .david-confidence-fill {
          height: 100%;
          border-radius: 999px;
          transition:
            width 0.8s
            cubic-bezier(0.22, 1, 0.36, 1);
        }

        .david-confidence-number {
          min-width: 32px;
          text-align: right;
          font-family: var(--font-geist-mono), monospace;
          font-size: 10px;
          font-weight: 600;
        }

        .david-reasoning-button {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          width: fit-content;
          padding: 0;
          border: 0;
          background: transparent;
          color: var(--primary);
          cursor: pointer;
          font-family: var(--font-geist), sans-serif;
          font-size: 11px;
        }

        .david-reasoning-arrow {
          display: inline-block;
          font-size: 9px;
          transition: transform 0.2s ease;
        }

        .david-reasoning-panel {
          padding: 9px 11px;
          border-left: 2px solid var(--primary);
          border-radius: 6px;
          background: oklch(0.955 0.009 300);
          color: oklch(0.42 0.02 300);
          font-size: 11px;
          line-height: 1.6;
          animation: davidMessageIn 0.25s ease both;
        }

        .david-verification-warning {
          display: inline-flex;
          align-items: center;
          width: fit-content;
          padding: 4px 9px;
          border: 1px solid #fcd34d;
          border-radius: 999px;
          background: #fffbeb;
          color: #92400e;
          font-size: 10px;
        }

        .david-typing-dots {
          display: flex;
          align-items: center;
          gap: 4px;
          width: fit-content;
          padding: 10px 13px;
          border-radius: 12px;
          border-bottom-left-radius: 3px;
          background: oklch(0.955 0.006 300);
        }

        .david-typing-dots span {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: var(--prototype-muted);
          animation: davidDotBounce 1.2s infinite;
        }

        .david-scenario {
          transition:
            color 0.18s ease,
            background 0.18s ease,
            border-color 0.18s ease,
            transform 0.18s ease,
            box-shadow 0.18s ease;
        }

        .david-scenario:hover {
          transform: translateY(-1px);
          border-color: var(--primary) !important;
          background: oklch(0.94 0.02 300) !important;
          color: oklch(0.3 0.06 300) !important;
        }

        .david-scenario.is-guided {
          border-color: var(--primary) !important;
          animation: davidScenarioHint 2.2s ease-in-out infinite;
        }

        .david-send:hover {
          opacity: 0.88;
        }

        .david-chat-scroll::-webkit-scrollbar {
          width: 4px;
        }

        .david-chat-scroll::-webkit-scrollbar-track {
          background: transparent;
        }

        .david-chat-scroll::-webkit-scrollbar-thumb {
          border-radius: 999px;
          background: var(--david-ui-border);
        }

        @media (max-width: 900px) {
          .david-layout {
            grid-template-columns: 1fr !important;
            gap: 56px !important;
          }

          .david-sparks {
            right: -8px;
          }
        }

        @media (max-width: 560px) {
          .david-sparks {
            top: -24px;
            right: -2px;
            transform: scale(0.82);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .david-section-reveal,
          .david-section-reveal.is-visible,
          .david-window,
          .david-ambient,
          .david-spark-line,
          .david-scenario.is-guided {
            opacity: 1 !important;
            transform: none !important;
            animation: none !important;
            transition: none !important;
          }
        }

        .david-compact .david-layout { max-width: none; grid-template-columns: minmax(0, 300px) minmax(0, 560px) !important; justify-content: center; gap: 40px !important; opacity: 1; animation: none; transform: none; }
        .david-compact .david-layout h2 { font-size: 26px; }
        .david-compact .david-layout > div:first-child > p { margin-top: 8px; margin-bottom: 8px; line-height: 1.45; font-size: 13px; }
        .david-compact .david-layout > div:first-child > div { margin-top: 16px; padding-top: 12px; }
        .david-compact .david-window { animation: none; box-shadow: none !important; }
        .david-compact .david-ambient, .david-compact .david-sparks, .david-compact .david-layout > div:last-child > p:last-child { display: none; }
        .david-compact .david-chat-scroll { height: clamp(140px, calc(92dvh - 310px), 350px); }
        @media (max-width: 900px) { .david-compact .david-layout { grid-template-columns: 1fr !important; gap: 24px !important; } .david-compact .david-layout > div:first-child { order: 2; } }
      `}</style>

      <section
        ref={sectionRef}
        id={compact ? undefined : "david"}
        className={compact ? "david-compact text-foreground" : "border-t border-border/70 px-6 py-24 text-foreground md:py-32"}
      >
        <div
          className={`david-layout david-section-reveal mx-auto grid max-w-6xl items-start gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-[72px] ${
            visible ? "is-visible" : ""
          }`}
        >
          {/* Research context */}
          <div>
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              INTERACTIVE STUDY / TRUST CALIBRATION
            </p>

            <h2 className="max-w-lg font-serif text-[clamp(2.35rem,4vw,3.35rem)] font-normal leading-[1.03] tracking-[-0.025em] text-foreground">
              Ask David.
              <br />
              <em className="text-foreground">See what shapes trust.</em>
            </h2>

            <p className="mt-6 max-w-[430px] text-[15px] leading-7 text-muted-foreground">
              {compact ? "Explore confidence, explanation and verification in conversational AI." : "David turns my research on AI trust into something you can try. Ask a question, open the reasoning and see when the answer needs checking."}
            </p>

            {!hasInteracted && (
              <p className="mt-[18px] flex items-center gap-2 text-[13px] font-medium text-primary">
                <span
                  aria-hidden="true"
                  className="size-[7px] shrink-0 rounded-full bg-primary shadow-[0_0_14px_color-mix(in_oklch,var(--primary)_50%,transparent)]"
                />
                Choose a question to begin.
              </p>
            )}

            {/* Research study */}
            <div className="mt-10 border-t border-border/70 pt-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                Research question
              </p>

              <h3 className={`${compact ? "hidden" : ""} mt-2 max-w-[430px] text-lg font-semibold leading-snug text-foreground`}>
                Designing Trust Calibration in Conversational AI
              </h3>

              <p className={`${compact ? "hidden" : ""} mt-2.5 max-w-[430px] text-[13px] leading-relaxed text-muted-foreground`}>
                A study of how structure, tone and interface signals change
                whether people trust and verify AI answers.
              </p>

              <div className="mt-4 grid gap-2">
                {(compact ? ["How do confidence cues influence trust and verification?"] : RESEARCH_FINDINGS).map((finding) => (
                  <div
                    key={finding}
                    className={compact ? "text-base font-medium leading-relaxed text-primary" : "border-l-2 border-primary/80 pl-3 text-xs leading-relaxed text-secondary-foreground"}
                  >
                    {finding}
                  </div>
                ))}
              </div>

              <a
                href="#research-notes"
                className="group mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary no-underline transition-all duration-300 hover:gap-2.5 hover:text-primary/85"
              >
                Explore the research
                <ArrowUpRight
                  size={14}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </div>

          {/* Interactive prototype */}
          <div
            className="relative"
            onPointerDown={registerInteraction}
            onFocusCapture={registerInteraction}
            onKeyDown={registerInteraction}
          >
            <div
              aria-hidden="true"
              className="david-ambient absolute -inset-[26px] z-0 rounded-[34px]"
              style={{
                pointerEvents: "none",
                background:
                  "radial-gradient(ellipse at 50% 0%, color-mix(in oklch, var(--primary) 42%, transparent) 0%, transparent 58%), radial-gradient(ellipse at 100% 50%, color-mix(in oklch, var(--primary) 34%, transparent) 0%, transparent 55%), radial-gradient(ellipse at 50% 100%, color-mix(in oklch, var(--primary) 42%, transparent) 0%, transparent 58%), radial-gradient(ellipse at 0% 50%, color-mix(in oklch, var(--primary) 34%, transparent) 0%, transparent 55%)",
                filter: "blur(22px)",
              }}
            />

            <SparkLines visible />

            <div
              className="david-window prototype-canvas relative z-[1] flex flex-col overflow-hidden rounded-[18px]"
              style={{
                border:
                  "1px solid color-mix(in oklch, var(--primary) 58%, transparent)",
              }}
            >
              {/* Prototype top bar */}
              <div className="flex shrink-0 items-center gap-2.5 border-b border-[var(--david-ui-border)] px-[18px] py-3.5">
                <div className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[oklch(0.94_0.02_300)] font-serif text-[15px] italic text-[oklch(0.3_0.06_300)]">
                  D
                </div>

                <div className="flex-1">
                  <div className="text-[13px] font-medium text-[var(--prototype-foreground)]">
                    David
                  </div>

                  <div className="mt-px text-[11px] text-[var(--prototype-muted)]">
                    confidence and reasoning enabled
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="size-[7px] rounded-full bg-green-600 shadow-[0_0_9px_rgba(22,163,74,0.45)]"
                />
              </div>

              {/* Conversation */}
              <div
                ref={chatContainerRef}
                className="david-chat-scroll flex h-[300px] shrink-0 flex-col gap-[15px] overflow-y-auto px-[18px] py-5"
              >
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex flex-col gap-1.5 ${
                      message.role === "user" ? "items-end" : "items-start"
                    }`}
                    style={{
                      animation:
                        message.role === "user"
                          ? "davidMessageIn 0.25s ease both"
                          : "davidMessageIn 0.35s cubic-bezier(0.22,1,0.36,1) both",
                    }}
                  >
                    <div
                      className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-[13px] leading-[1.62] ${
                        message.role === "user"
                          ? "rounded-br-[3px] bg-primary text-primary-foreground"
                          : "rounded-bl-[3px] bg-[oklch(0.955_0.006_300)] text-[var(--prototype-foreground)]"
                      }`}
                    >
                      {message.text}
                    </div>

                    {message.trust && (
                      <div className="w-full max-w-[86%]">
                        <TrustLayer {...message.trust} />
                      </div>
                    )}
                  </div>
                ))}

                {typing && <TypingDots />}
              </div>

              {/* Scenario buttons */}
              <div
                className="david-scenarios flex shrink-0 flex-wrap gap-1.5 px-[18px] py-3"
                style={{
                  borderTop: "1px solid var(--david-ui-border)",
                  background: "#ffffff",
                }}
              >
                {Object.entries(SCENARIOS).map(([key, scenario], index) => {
                  const active = activeScenario === key;
                  const guided = showFirstVisitCue && index === 0;

                  return (
                    <button
                      key={key}
                      type="button"
                      className={`david-scenario rounded-lg px-[11px] py-[5px] text-[11px] ${
                        guided ? "is-guided" : ""
                      }`}
                      onClick={() => handleScenario(key)}
                      style={{
                        cursor: "pointer",
                        fontFamily: "var(--font-geist), sans-serif",
                        border: active
                          ? "1px solid var(--primary)"
                          : "1px solid var(--david-ui-border)",
                        background: active
                          ? "#F0EFFB"
                          : "transparent",
                        color: active
                          ? "#34306B"
                          : "var(--prototype-muted)",
                      }}
                    >
                      {scenario.label}
                    </button>
                  );
                })}
              </div>

              {/* Input */}
              <div
                className="david-composer flex shrink-0 gap-2 px-[18px] py-3"
                style={{
                  borderTop: "1px solid var(--david-ui-border)",
                  background: "#fbfaff",
                }}
              >
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      handleSend();
                    }
                  }}
                  onFocus={registerInteraction}
                  placeholder="Ask something..."
                  aria-label="Ask David a question"
                  className="min-w-0 flex-1 rounded-lg border border-[var(--david-ui-border)] bg-[var(--prototype-background)] px-3 py-2.5 text-xs text-[var(--prototype-foreground)] outline-none transition-colors duration-200 placeholder:text-[var(--prototype-muted)] focus:border-primary"
                />

                <button
                  type="button"
                  className="david-send rounded-lg bg-primary px-[15px] py-2.5 text-xs font-medium text-primary-foreground transition-opacity duration-200"
                  onClick={handleSend}
                >
                  Send →
                </button>
              </div>
            </div>

            <p className="mt-5 text-[11px] text-muted-foreground">
             
            </p>
          </div>
        </div>
      </section>
    </>
  );
}