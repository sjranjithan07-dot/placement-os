import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";

// --- Scene 1: Hero & Radar (0:00 - 0:30 | 0 - 900 frames) ---
const Scene1Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const pulse = Math.sin(frame / 10) * 4;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0b0f19",
        color: "#ffffff",
        fontFamily: "system-ui, -apple-system, sans-serif",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 100px",
      }}
    >
      {/* Left Column */}
      <div style={{ opacity, maxWidth: "600px" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "6px 14px",
            background: "rgba(59, 130, 246, 0.15)",
            border: "1px solid rgba(59, 130, 246, 0.4)",
            borderRadius: "9999px",
            marginBottom: "20px",
          }}
        >
          <span style={{ color: "#60a5fa", fontSize: "14px", fontWeight: "700", textTransform: "uppercase" }}>
            ⚡ PlacementOS Autonomous Engine
          </span>
        </div>
        <h1 style={{ fontSize: "52px", fontWeight: "900", lineHeight: "1.15", margin: "0 0 20px 0" }}>
          Stop Guessing. <br />
          <span
            style={{
              background: "linear-gradient(90deg, #60a5fa, #818cf8, #38bdf8)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Benchmark Day-1 Readiness.
          </span>
        </h1>
        <p style={{ color: "#94a3b8", fontSize: "20px", lineHeight: "1.5", margin: 0 }}>
          Real AI telemetry predicting engineering readiness before Day 1 of campus recruitment.
        </p>
      </div>

      {/* Right Column: 82% Telemetry Radar Card */}
      <div
        style={{
          width: "420px",
          backgroundColor: "#111827",
          border: "1px solid #1e293b",
          borderRadius: "24px",
          padding: "30px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #1f2937", paddingBottom: "15px" }}>
          <span style={{ fontSize: "15px", fontWeight: "700", color: "#e2e8f0" }}>📡 Telemetry Radar</span>
          <span style={{ background: "rgba(16, 185, 129, 0.2)", color: "#34d399", padding: "4px 10px", borderRadius: "9999px", fontSize: "12px", fontWeight: "800", border: "1px solid rgba(16, 185, 129, 0.4)" }}>
            ONLINE
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", margin: "35px 0" }}>
          <div
            style={{
              width: "180px",
              height: "180px",
              borderRadius: "50%",
              border: "6px solid #3b82f6",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(30, 58, 138, 0.25)",
              transform: `scale(${1 + pulse * 0.01})`,
              boxShadow: "0 0 50px rgba(59, 130, 246, 0.35)",
            }}
          >
            <span style={{ fontSize: "56px", fontWeight: "900", color: "#60a5fa" }}>82%</span>
            <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase" }}>
              Readiness Index
            </span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div style={{ background: "#0f172a", padding: "12px", borderRadius: "10px", border: "1px solid #1e293b", display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#94a3b8", fontSize: "13px" }}>Coding</span>
            <strong style={{ color: "#fff", fontSize: "14px" }}>78%</strong>
          </div>
          <div style={{ background: "#0f172a", padding: "12px", borderRadius: "10px", border: "1px solid #1e293b", display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#94a3b8", fontSize: "13px" }}>Interview</span>
            <strong style={{ color: "#fff", fontSize: "14px" }}>84%</strong>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- Scene 2: 4 Hiring Pillars (0:30 - 1:15 | 900 - 2250 frames) ---
const Scene2Pillars: React.FC = () => {
  const frame = useCurrentFrame();
  const pillars = [
    { title: "Algorithmic Coding", score: 78, note: "O(1) Memory Verification", color: "#3b82f6" },
    { title: "Technical Interview", score: 84, note: "STAR Method Calibration", color: "#8b5cf6" },
    { title: "Quantitative Logic", score: 91, note: "Tier-1 Speed & Elimination", color: "#10b981" },
    { title: "Spoken Clarity", score: 72, note: "140 WPM Fluency Rate", color: "#f59e0b" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f19", color: "#ffffff", padding: "80px", fontFamily: "sans-serif" }}>
      <div style={{ textAlign: "center", marginBottom: "50px" }}>
        <h2 style={{ fontSize: "44px", fontWeight: "900", margin: "0 0 10px 0" }}>4 Core Preparation Pillars</h2>
        <p style={{ color: "#94a3b8", fontSize: "20px", margin: 0 }}>
          Pinpointing exact skill gaps instead of generic score cards
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "24px", maxWidth: "1400px", margin: "0 auto", width: "100%" }}>
        {pillars.map((item, idx) => {
          const barWidth = interpolate(frame, [15 + idx * 10, 45 + idx * 10], [0, item.score], { extrapolateRight: "clamp" });
          return (
            <div key={idx} style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", height: "240px" }}>
              <div>
                <span style={{ fontSize: "12px", color: item.color, fontWeight: "800", textTransform: "uppercase" }}>PILLAR 0{idx + 1}</span>
                <h3 style={{ fontSize: "20px", fontWeight: "700", margin: "10px 0 6px 0" }}>{item.title}</h3>
                <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0 }}>{item.note}</p>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>Calibrated Score</span>
                  <span style={{ fontSize: "24px", fontWeight: "900", color: "#fff" }}>{item.score}%</span>
                </div>
                <div style={{ width: "100%", background: "#1f2937", height: "8px", borderRadius: "9999px", overflow: "hidden" }}>
                  <div style={{ width: `${barWidth}%`, height: "100%", background: item.color, borderRadius: "9999px" }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// --- Scene 3: Interactive Suite Tabs (1:15 - 2:00 | 2250 - 3600 frames) ---
const Scene3InteractiveSuite: React.FC = () => {
  const frame = useCurrentFrame();
  const activeTab = Math.min(Math.floor(frame / 450), 2); // 0, 1, or 2

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f19", color: "#ffffff", padding: "80px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%" }}>
        <h2 style={{ fontSize: "38px", fontWeight: "900", marginBottom: "25px" }}>Live Platform Telemetry Suite</h2>
        <div style={{ display: "flex", gap: "16px", marginBottom: "30px" }}>
          {["01 AI Mock Room", "02 Monaco CodeLab", "03 Readiness Radar"].map((tab, idx) => (
            <div
              key={idx}
              style={{
                padding: "12px 24px",
                borderRadius: "10px",
                fontWeight: "700",
                fontSize: "16px",
                background: activeTab === idx ? "#2563eb" : "#111827",
                border: activeTab === idx ? "1px solid #60a5fa" : "1px solid #1f2937",
                color: activeTab === idx ? "#ffffff" : "#94a3b8",
                boxShadow: activeTab === idx ? "0 10px 25px rgba(37,99,235,0.4)" : "none",
              }}
            >
              {tab}
            </div>
          ))}
        </div>

        <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: "20px", height: "380px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "40px" }}>
          {activeTab === 0 && (
            <div>
              <div style={{ fontSize: "50px", marginBottom: "15px" }}>🎙️</div>
              <h3 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 10px 0" }}>Neural Mock Interview Room</h3>
              <p style={{ color: "#94a3b8", fontSize: "18px" }}>Live eye tracking, 140 WPM speech pace evaluation, and STAR assertions.</p>
            </div>
          )}
          {activeTab === 1 && (
            <div>
              <div style={{ fontSize: "50px", marginBottom: "15px" }}>💻</div>
              <h3 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 10px 0" }}>Monaco CodeLab Sandbox</h3>
              <p style={{ color: "#94a3b8", fontSize: "18px" }}>VS Code-powered Monaco engine compiling C++, Java, Python in 42 milliseconds.</p>
            </div>
          )}
          {activeTab === 2 && (
            <div>
              <div style={{ fontSize: "50px", marginBottom: "15px" }}>📊</div>
              <h3 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 10px 0" }}>Predictive Calibration Radar</h3>
              <p style={{ color: "#94a3b8", fontSize: "18px" }}>Real-time cutoff benchmarks matched against Tier-1 recruiter scorecards.</p>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- Scene 4: AI Mock Room Details (2:00 - 2:45 | 3600 - 4950 frames) ---
const Scene4MockInterview: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f19", color: "#ffffff", padding: "80px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", background: "#111827", borderRadius: "20px", border: "1px solid #1f2937", overflow: "hidden" }}>
        <div style={{ background: "#0f172a", padding: "14px 24px", display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1f2937", fontSize: "13px" }}>
          <span style={{ color: "#ef4444", fontWeight: "800" }}>● REC (AI LIVE INTERVIEW SIMULATION)</span>
          <span style={{ color: "#94a3b8" }}>STAR Framework Analyzer Active</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px", padding: "30px" }}>
          <div style={{ background: "#030712", height: "300px", borderRadius: "14px", border: "1px solid #1f2937", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: "60px" }}>👤</span>
            <div style={{ position: "absolute", bottom: "16px", left: "16px", background: "rgba(15,23,42,0.9)", border: "1px solid #334155", padding: "8px 14px", borderRadius: "8px", fontSize: "13px" }}>
              Speaking Speed: <strong style={{ color: "#10b981" }}>140 WPM (Ideal)</strong>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ background: "#0f172a", padding: "18px", borderRadius: "12px", border: "1px solid #1f2937" }}>
              <span style={{ color: "#818cf8", fontSize: "11px", fontWeight: "800", textTransform: "uppercase" }}>AI Recruiter Prompt</span>
              <p style={{ fontSize: "14px", color: "#cbd5e1", marginTop: "8px", lineHeight: "1.4" }}>
                "Walk me through how you optimized the time complexity from O(N^2) to O(N log N)."
              </p>
            </div>
            <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", padding: "16px", borderRadius: "12px" }}>
              <span style={{ color: "#34d399", fontSize: "12px", fontWeight: "800" }}>✓ STAR Evaluation Passed</span>
              <p style={{ fontSize: "12px", color: "#94a3b8", margin: "4px 0 0 0" }}>Situation and Action verified with high confidence.</p>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- Scene 5: Monaco CodeLab (2:45 - 3:30 | 4950 - 6300 frames) ---
const Scene5CodeLab: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f19", color: "#ffffff", padding: "80px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", background: "#1e1e1e", borderRadius: "16px", border: "1px solid #333", overflow: "hidden", fontFamily: "monospace" }}>
        <div style={{ background: "#252526", padding: "10px 20px", display: "flex", justifyContent: "space-between", borderBottom: "1px solid #333", fontSize: "13px" }}>
          <span style={{ color: "#9cdcfe" }}>Solution.cpp — Monaco Algorithmic Sandbox</span>
          <span style={{ color: "#4ade80", fontWeight: "bold" }}>✓ 3/3 Hidden Testcases Passed</span>
        </div>
        <div style={{ padding: "28px", fontSize: "16px", lineHeight: "1.6", color: "#d4d4d4" }}>
          <span style={{ color: "#c586c0" }}>class</span> <span style={{ color: "#4ec9b0" }}>Solution</span> {"{"}<br />
          &nbsp;&nbsp;<span style={{ color: "#c586c0" }}>public:</span><br />
          &nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#4ec9b0" }}>int</span> <span style={{ color: "#dcdcaa" }}>maxSubArray</span>(vector&lt;<span style={{ color: "#4ec9b0" }}>int</span>&gt;& nums) {"{"}<br />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#4ec9b0" }}>int</span> cur = 0, ans = nums[0];<br />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#c586c0" }}>for</span> (<span style={{ color: "#4ec9b0" }}>int</span> x : nums) {"{"} cur = max(x, cur + x); ans = max(ans, cur); {"}"}<br />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#c586c0" }}>return</span> ans;<br />
          &nbsp;&nbsp;&nbsp;&nbsp;{"}"}<br />
          {"};"}
        </div>
        <div style={{ background: "#181818", padding: "14px 24px", borderTop: "1px solid #333", display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "sans-serif", fontSize: "13px" }}>
          <div style={{ display: "flex", gap: "24px" }}>
            <span>Runtime: <strong style={{ color: "#4ade80" }}>42ms</strong></span>
            <span>Memory: <strong style={{ color: "#60a5fa" }}>21.4 MB</strong></span>
            <span>Complexity: <strong style={{ color: "#a78bfa" }}>O(N) Time / O(1) Space</strong></span>
          </div>
          <span style={{ background: "rgba(34,197,94,0.2)", color: "#4ade80", padding: "4px 12px", borderRadius: "6px", fontWeight: "800" }}>ACCEPTED</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- Scene 6: Cutoffs & Roadmap (3:30 - 4:15 | 6300 - 7650 frames) ---
const Scene6Roadmap: React.FC = () => {
  const tracks = [
    { company: "Capgemini", cutoff: "75%", status: "Exceeded" },
    { company: "Amazon SDE-1", cutoff: "88%", status: "In Focus" },
    { company: "TCS Digital", cutoff: "70%", status: "Exceeded" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f19", color: "#ffffff", padding: "80px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%" }}>
        <h2 style={{ fontSize: "38px", fontWeight: "900", textAlign: "center", marginBottom: "40px" }}>Company Tracks & 7-Day Sprint Roadmap</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", marginBottom: "40px" }}>
          {tracks.map((t, idx) => (
            <div key={idx} style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: "16px", padding: "24px" }}>
              <span style={{ color: "#94a3b8", fontSize: "12px", textTransform: "uppercase" }}>Benchmark Track</span>
              <h3 style={{ fontSize: "22px", fontWeight: "800", margin: "8px 0" }}>{t.company}</h3>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "16px", alignItems: "center" }}>
                <span style={{ fontSize: "14px", color: "#94a3b8" }}>Cutoff: {t.cutoff}</span>
                <span style={{ fontSize: "12px", fontWeight: "800", padding: "4px 10px", borderRadius: "6px", background: t.status === "Exceeded" ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)", color: t.status === "Exceeded" ? "#34d399" : "#fbbf24" }}>
                  {t.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: "#111827", border: "1px solid #1f2937", padding: "20px 30px", borderRadius: "16px", display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#94a3b8" }}>
          <span>Day 1: Diagnostic</span>
          <span style={{ color: "#475569" }}>→</span>
          <span>Day 2-3: Monaco Sprint</span>
          <span style={{ color: "#475569" }}>→</span>
          <span>Day 4-5: System Telemetry</span>
          <span style={{ color: "#475569" }}>→</span>
          <span style={{ color: "#60a5fa", fontWeight: "800" }}>Day 6-7: AI Mock Panel</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- Scene 7: Dashboard Outro (4:15 - 5:00 | 7650 - 9000 frames) ---
const Scene7Outro: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f19", color: "#ffffff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "40px", fontFamily: "sans-serif" }}>
      <div style={{ width: "70px", height: "70px", borderRadius: "20px", background: "rgba(59,130,246,0.2)", border: "1px solid rgba(59,130,246,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "36px", marginBottom: "20px" }}>
        🚀
      </div>
      <h2 style={{ fontSize: "52px", fontWeight: "900", margin: "0 0 14px 0" }}>100% Free & Open Access</h2>
      <p style={{ color: "#94a3b8", fontSize: "20px", maxWidth: "600px", lineHeight: "1.5", margin: 0 }}>
        ATS resume diagnostics, Monaco algorithmic runner, and neural mock panels with zero paywalls.
      </p>
      <div style={{ marginTop: "35px", background: "#2563eb", color: "#fff", padding: "16px 36px", borderRadius: "12px", fontSize: "18px", fontWeight: "800", boxShadow: "0 15px 30px rgba(37,99,235,0.4)" }}>
        Start Diagnostic at PlacementOS
      </div>
    </AbsoluteFill>
  );
};

// --- Master Presentation Composition ---
export const PlacementOSPresentation: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={900}>
        <Scene1Hero />
      </Sequence>
      <Sequence from={900} durationInFrames={1350}>
        <Scene2Pillars />
      </Sequence>
      <Sequence from={2250} durationInFrames={1350}>
        <Scene3InteractiveSuite />
      </Sequence>
      <Sequence from={3600} durationInFrames={1350}>
        <Scene4MockInterview />
      </Sequence>
      <Sequence from={4950} durationInFrames={1350}>
        <Scene5CodeLab />
      </Sequence>
      <Sequence from={6300} durationInFrames={1350}>
        <Scene6Roadmap />
      </Sequence>
      <Sequence from={7650} durationInFrames={1350}>
        <Scene7Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
