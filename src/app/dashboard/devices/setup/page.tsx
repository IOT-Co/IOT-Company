import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Set Up a New Device",
  description: "Connect your EnviroWatch sensor in 3 steps — no technical knowledge needed.",
};

const STEPS = [
  {
    number: "1",
    emoji: "🔌",
    title: "Plug in your device",
    body: "Plug your EnviroWatch device into any USB power adapter or power bank. Wait 10 seconds for the light to turn on.",
    tip: "The device is ready when the blue light starts blinking.",
  },
  {
    number: "2",
    emoji: "📶",
    title: "Connect your phone to the device",
    body: 'On your phone, open WiFi settings and connect to the network called "EnviroWatch-Setup". The password is 12345678.',
    tip: "A setup page will open automatically. If it doesn't, open your browser and go to 192.168.4.1",
  },
  {
    number: "3",
    emoji: "🔑",
    title: "Enter your WiFi password",
    body: 'On the setup page, select your WiFi network from the list and type your password. Tap "Connect Device".',
    tip: 'Pick the name of your restaurant WiFi — the same network your phone normally uses.',
  },
  {
    number: "✅",
    emoji: "🎉",
    title: "You\'re done!",
    body: "Your device will appear on this page within a few seconds. Temperature readings will start automatically.",
    tip: null,
  },
];

export default function DeviceSetupPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      {/* Header */}
      <div className="mb-10 text-center">
        <span className="inline-block rounded-full bg-[#2563eb]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#2563eb]">
          Device Setup
        </span>
        <h1 className="mt-4 font-[family-name:var(--font-display,inherit)] text-3xl font-bold text-[#0f172a] sm:text-4xl">
          Set up your EnviroWatch device
        </h1>
        <p className="mt-3 text-base text-[#64748b]">
          Takes about 3 minutes. No tools or technical knowledge needed.
        </p>
      </div>

      {/* Steps */}
      <div className="relative space-y-4">
        {/* Connecting line */}
        <div
          className="absolute left-[31px] top-10 hidden w-[2px] sm:block"
          style={{
            height: "calc(100% - 80px)",
            background: "linear-gradient(to bottom, #2563eb44, #2563eb11)",
          }}
          aria-hidden
        />

        {STEPS.map((step, i) => (
          <div
            key={step.number}
            className="relative flex gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:gap-5"
          >
            {/* Step indicator */}
            <div
              className={`relative z-10 flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full text-xl font-bold shadow-sm ${
                i === STEPS.length - 1
                  ? "bg-[#dcfce7] text-[#16a34a]"
                  : "bg-[#2563eb] text-white"
              }`}
            >
              <span className="text-2xl leading-none">{step.emoji}</span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {i < STEPS.length - 1 && (
                  <span className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">
                    Step {step.number}
                  </span>
                )}
              </div>
              <h2 className="mt-0.5 text-lg font-bold text-[#0f172a]">{step.title}</h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#374151]">{step.body}</p>
              {step.tip && (
                <p className="mt-2.5 rounded-lg bg-[#f0f9ff] px-3 py-2 text-xs font-medium text-[#0369a1]">
                  💡 {step.tip}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Troubleshooting */}
      <div className="mt-8 rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-5">
        <h3 className="font-bold text-[#92400e]">Something not working?</h3>
        <ul className="mt-3 space-y-2 text-sm text-[#78350f]">
          <li>
            <span className="font-semibold">Wrong WiFi password</span> — the device will
            restart and you can try again from step 2.
          </li>
          <li>
            <span className="font-semibold">Page didn&apos;t open automatically</span> — open
            your browser and type <code className="rounded bg-[#fef3c7] px-1">192.168.4.1</code>
          </li>
          <li>
            <span className="font-semibold">Device not appearing after 60 seconds</span> —
            unplug it, wait 5 seconds, plug it back in.
          </li>
        </ul>
      </div>

      {/* CTA */}
      <div className="mt-8 flex flex-wrap gap-3 justify-center">
        <Link
          href="/dashboard/devices"
          className="rounded-xl bg-[#2563eb] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#1d4ed8] transition-colors"
        >
          View my devices
        </Link>
        <Link
          href="/dashboard/support"
          className="rounded-xl border border-[#e2e8f0] bg-white px-6 py-3 text-sm font-bold text-[#374151] hover:bg-[#f8fafc] transition-colors"
        >
          Contact support
        </Link>
      </div>
    </div>
  );
}
