import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0A0B0F",
  surface: "#111318",
  surfaceHigh: "#1A1D26",
  border: "#1F2335",
  accent: "#7C6FF7",
  accentSoft: "#9D99F5",
  accentGlow: "rgba(124,111,247,0.15)",
  green: "#4ADE80",
  amber: "#FBBF24",
  red: "#F87171",
  cyan: "#22D3EE",
  text: "#E8EAF6",
  textMuted: "#6B7280",
  textDim: "#374151",
};

const mockTasks = [
  { id: 1, title: "Product Strategy Deck", priority: "high", duration: 90, deadline: "Today, 5PM", status: "scheduled", category: "Work", progress: 60 },
  { id: 2, title: "Review Q3 Reports", priority: "high", duration: 45, deadline: "Today, 3PM", status: "in-progress", category: "Work", progress: 30 },
  { id: 3, title: "Team Sync Call", priority: "medium", duration: 30, deadline: "Today, 2PM", status: "completed", category: "Meeting", progress: 100 },
  { id: 4, title: "Read Design System Docs", priority: "low", duration: 60, deadline: "Tomorrow", status: "pending", category: "Learning", progress: 0 },
  { id: 5, title: "Workout Session", priority: "medium", duration: 45, deadline: "Today, 7PM", status: "scheduled", category: "Health", progress: 0 },
  { id: 6, title: "Reply to Client Emails", priority: "high", duration: 20, deadline: "Today, 1PM", status: "completed", category: "Work", progress: 100 },
];

const scheduleBlocks = [
  { time: "06:00", label: "Wake Up", type: "fixed", duration: 1 },
  { time: "06:30", label: "Morning Routine", type: "fixed", duration: 2 },
  { time: "07:30", label: "Commute", type: "buffer", duration: 2 },
  { time: "09:00", label: "Product Strategy Deck", type: "task", duration: 3, priority: "high" },
  { time: "10:30", label: "Break", type: "buffer", duration: 1 },
  { time: "11:00", label: "Review Q3 Reports", type: "task", duration: 2, priority: "high" },
  { time: "12:00", label: "Lunch", type: "fixed", duration: 2 },
  { time: "13:00", label: "Reply to Client Emails", type: "task", duration: 1, priority: "high", done: true },
  { time: "14:00", label: "Team Sync Call", type: "task", duration: 1, done: true },
  { time: "15:00", label: "Focus Block", type: "buffer", duration: 2 },
  { time: "17:00", label: "Commute Back", type: "fixed", duration: 2 },
  { time: "19:00", label: "Workout Session", type: "task", duration: 2, priority: "medium" },
  { time: "21:00", label: "Wind Down", type: "fixed", duration: 2 },
  { time: "23:00", label: "Sleep", type: "fixed", duration: 1 },
];

const chatHistory = [
  { role: "assistant", content: "Good morning! I've optimized your schedule for today. You have 6 tasks with 2 high-priority items due before 5PM. Shall I walk you through the plan?" },
  { role: "user", content: "Move the workout to 8pm instead" },
  { role: "assistant", content: "Done! Workout shifted to 8:00 PM. I've also added a 15-min buffer before it. Your evening now looks more balanced 💪" },
];

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const currentDay = 3; // Thursday (0-indexed)

// ---- Sub-components ----

function Sidebar({ active, setActive }) {
  const nav = [
    { id: "dashboard", icon: "▣", label: "Dashboard" },
    { id: "schedule", icon: "◷", label: "Schedule" },
    { id: "tasks", icon: "✦", label: "Tasks" },
    { id: "chat", icon: "◈", label: "AI Assistant" },
    { id: "routine", icon: "◉", label: "Routine" },
  ];

  return (
    <aside style={{
      width: 72, background: COLORS.surface, borderRight: `1px solid ${COLORS.border}`,
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "24px 0", gap: 8, flexShrink: 0
    }}>
      {/* Logo */}
      <div style={{ marginBottom: 32 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: `linear-gradient(135deg, ${COLORS.accent}, #A78BFA)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, fontWeight: 700, color: "#fff",
          boxShadow: `0 0 20px ${COLORS.accentGlow}`
        }}>A</div>
      </div>

      {nav.map(item => (
        <button key={item.id} onClick={() => setActive(item.id)} style={{
          width: 44, height: 44, borderRadius: 12, border: "none",
          background: active === item.id ? COLORS.accentGlow : "transparent",
          color: active === item.id ? COLORS.accentSoft : COLORS.textMuted,
          fontSize: 20, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.2s",
          outline: active === item.id ? `1px solid ${COLORS.accent}30` : "none",
          position: "relative",
        }} title={item.label}>
          {item.icon}
          {active === item.id && (
            <div style={{
              position: "absolute", right: -9, width: 3, height: 24,
              background: COLORS.accent, borderRadius: 3,
            }} />
          )}
        </button>
      ))}

      <div style={{ flex: 1 }} />

      <div style={{
        width: 36, height: 36, borderRadius: "50%",
        background: `linear-gradient(135deg, #7C6FF7, #22D3EE)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer"
      }}>T</div>
    </aside>
  );
}

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div style={{
      background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`,
      borderRadius: 16, padding: "20px 24px", flex: 1,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
      }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: COLORS.textMuted, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
          <div style={{ color: COLORS.text, fontSize: 32, fontWeight: 700, lineHeight: 1 }}>{value}</div>
          <div style={{ color: color, fontSize: 12, marginTop: 6 }}>{sub}</div>
        </div>
        <div style={{ fontSize: 24, opacity: 0.4 }}>{icon}</div>
      </div>
    </div>
  );
}

function PriorityBadge({ priority }) {
  const map = {
    high: { color: COLORS.red, bg: "rgba(248,113,113,0.1)", label: "High" },
    medium: { color: COLORS.amber, bg: "rgba(251,191,36,0.1)", label: "Med" },
    low: { color: COLORS.green, bg: "rgba(74,222,128,0.1)", label: "Low" },
  };
  const s = map[priority] || map.low;
  return (
    <span style={{
      background: s.bg, color: s.color, borderRadius: 6,
      padding: "2px 8px", fontSize: 10, fontWeight: 600, letterSpacing: "0.05em"
    }}>{s.label}</span>
  );
}

function TaskRow({ task }) {
  const statusColor = task.status === "completed" ? COLORS.green : task.status === "in-progress" ? COLORS.cyan : COLORS.textMuted;
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "12px 16px", borderRadius: 10,
      background: COLORS.surface, border: `1px solid ${COLORS.border}`,
      marginBottom: 6, transition: "all 0.2s",
    }}>
      <div style={{
        width: 8, height: 8, borderRadius: "50%",
        background: task.status === "completed" ? COLORS.green : task.priority === "high" ? COLORS.red : COLORS.accent,
        flexShrink: 0,
      }} />
      <div style={{ flex: 1 }}>
        <div style={{
          color: task.status === "completed" ? COLORS.textMuted : COLORS.text,
          fontSize: 13, fontWeight: 500,
          textDecoration: task.status === "completed" ? "line-through" : "none",
        }}>{task.title}</div>
        <div style={{ color: COLORS.textMuted, fontSize: 11, marginTop: 2 }}>{task.deadline} · {task.duration}min · {task.category}</div>
      </div>
      <PriorityBadge priority={task.priority} />
      {task.status === "in-progress" && (
        <div style={{ width: 60 }}>
          <div style={{ background: COLORS.border, borderRadius: 4, height: 4 }}>
            <div style={{ width: `${task.progress}%`, height: "100%", background: COLORS.cyan, borderRadius: 4 }} />
          </div>
        </div>
      )}
    </div>
  );
}

function Dashboard() {
  return (
    <div style={{ padding: "32px 36px", overflowY: "auto", flex: 1 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <div style={{ color: COLORS.textMuted, fontSize: 12, marginBottom: 4 }}>Thursday, March 02, 2026</div>
          <h1 style={{ color: COLORS.text, fontSize: 26, fontWeight: 700, margin: 0 }}>
            Good morning, <span style={{ color: COLORS.accentSoft }}>Tanish</span> ✦
          </h1>
        </div>
        <button style={{
          background: `linear-gradient(135deg, ${COLORS.accent}, #A78BFA)`,
          border: "none", borderRadius: 10, padding: "10px 20px",
          color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          ⚡ Recalculate Schedule
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
        <StatCard label="Tasks Today" value="6" sub="2 high priority" color={COLORS.accent} icon="✦" />
        <StatCard label="Completed" value="2" sub="33% done" color={COLORS.green} icon="✓" />
        <StatCard label="Focus Time" value="3.5h" sub="Remaining today" color={COLORS.cyan} icon="◷" />
        <StatCard label="Efficiency" value="87%" sub="+12% vs yesterday" color={COLORS.amber} icon="↑" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Today's Tasks */}
        <div style={{ background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ color: COLORS.text, fontSize: 15, fontWeight: 600, margin: 0 }}>Today's Tasks</h2>
            <span style={{ color: COLORS.accent, fontSize: 12, cursor: "pointer" }}>View all →</span>
          </div>
          {mockTasks.map(t => <TaskRow key={t.id} task={t} />)}
        </div>

        {/* Timeline */}
        <div style={{ background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ color: COLORS.text, fontSize: 15, fontWeight: 600, margin: 0 }}>Today's Timeline</h2>
            <span style={{ color: COLORS.textMuted, fontSize: 11 }}>Current: 11:45 AM</span>
          </div>
          <div style={{ overflowY: "auto", maxHeight: 400 }}>
            {scheduleBlocks.slice(4, 12).map((block, i) => {
              const typeColor = block.type === "task" ? (block.priority === "high" ? COLORS.red : COLORS.accent) :
                block.type === "buffer" ? COLORS.amber : COLORS.textDim;
              return (
                <div key={i} style={{ display: "flex", gap: 12, marginBottom: 8 }}>
                  <div style={{ color: COLORS.textMuted, fontSize: 10, width: 36, paddingTop: 4, flexShrink: 0 }}>{block.time}</div>
                  <div style={{ width: 2, background: block.done ? COLORS.green : typeColor, borderRadius: 2, opacity: 0.5 }} />
                  <div style={{
                    flex: 1, background: block.done ? "rgba(74,222,128,0.05)" : `${typeColor}10`,
                    border: `1px solid ${block.done ? COLORS.green : typeColor}30`,
                    borderRadius: 8, padding: "6px 10px",
                  }}>
                    <div style={{ color: block.done ? COLORS.textMuted : COLORS.text, fontSize: 12, fontWeight: 500 }}>
                      {block.done ? "✓ " : ""}{block.label}
                    </div>
                    <div style={{ color: COLORS.textMuted, fontSize: 10, marginTop: 2 }}>
                      {block.duration * 30}min · {block.type}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Progress */}
        <div style={{ background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 20 }}>
          <h2 style={{ color: COLORS.text, fontSize: 15, fontWeight: 600, margin: "0 0 16px 0" }}>Weekly Overview</h2>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 80 }}>
            {[65, 80, 45, 90, 30, 0, 0].map((val, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{
                  width: "100%", height: `${val}%`, borderRadius: "4px 4px 0 0",
                  background: i === currentDay
                    ? `linear-gradient(180deg, ${COLORS.accent}, ${COLORS.accentSoft})`
                    : i < currentDay ? COLORS.green + "60" : COLORS.border,
                  minHeight: val ? 4 : 2, transition: "height 0.5s ease",
                }} />
                <div style={{
                  color: i === currentDay ? COLORS.accentSoft : COLORS.textMuted,
                  fontSize: 10, fontWeight: i === currentDay ? 700 : 400,
                }}>{weekDays[i]}</div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insight */}
        <div style={{
          background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`,
          borderRadius: 16, padding: 20, position: "relative", overflow: "hidden"
        }}>
          <div style={{
            position: "absolute", top: -30, right: -30, width: 100, height: 100,
            borderRadius: "50%", background: `${COLORS.accent}15`, filter: "blur(20px)"
          }} />
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 10,
              background: `linear-gradient(135deg, ${COLORS.accent}, #A78BFA)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14
            }}>◈</div>
            <h2 style={{ color: COLORS.text, fontSize: 15, fontWeight: 600, margin: 0 }}>Amilia's Insight</h2>
          </div>
          <p style={{ color: COLORS.textMuted, fontSize: 13, lineHeight: 1.6, margin: "0 0 14px 0" }}>
            You're most productive between <span style={{ color: COLORS.accentSoft }}>9–11 AM</span>. I've scheduled your 2 high-priority tasks in that window. Your current pace suggests <span style={{ color: COLORS.green }}>all tasks completed by 8PM</span>.
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {["Rescheduling needed?", "Energy tips", "See focus score"].map(hint => (
              <span key={hint} style={{
                background: COLORS.accentGlow, color: COLORS.accentSoft,
                borderRadius: 20, padding: "4px 10px", fontSize: 11, cursor: "pointer",
                border: `1px solid ${COLORS.accent}30`,
              }}>{hint}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Schedule() {
  return (
    <div style={{ padding: "32px 36px", flex: 1, overflowY: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h1 style={{ color: COLORS.text, fontSize: 22, fontWeight: 700, margin: "0 0 4px 0" }}>Schedule</h1>
          <div style={{ color: COLORS.textMuted, fontSize: 12 }}>Thursday, March 02 · 14 blocks · 7.5h planned</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {weekDays.map((d, i) => (
            <button key={d} style={{
              width: 36, height: 36, borderRadius: 10, border: "none",
              background: i === currentDay ? COLORS.accent : COLORS.surfaceHigh,
              color: i === currentDay ? "#fff" : COLORS.textMuted,
              fontSize: 11, cursor: "pointer", fontWeight: i === currentDay ? 700 : 400,
            }}>{d}</button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 20 }}>
        {/* Timeline */}
        <div style={{ flex: 1 }}>
          {scheduleBlocks.map((block, i) => {
            const typeColor = block.type === "task" ? (block.priority === "high" ? COLORS.red : block.priority === "medium" ? COLORS.accent : COLORS.cyan) :
              block.type === "buffer" ? COLORS.amber : COLORS.textDim;
            return (
              <div key={i} style={{ display: "flex", gap: 16, marginBottom: 4 }}>
                <div style={{ width: 44, color: COLORS.textMuted, fontSize: 11, paddingTop: 12, flexShrink: 0, textAlign: "right" }}>{block.time}</div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: block.done ? COLORS.green : typeColor, marginTop: 12, flexShrink: 0 }} />
                  {i < scheduleBlocks.length - 1 && <div style={{ width: 2, flex: 1, background: COLORS.border, minHeight: 16 }} />}
                </div>
                <div style={{
                  flex: 1, marginBottom: 4, background: block.done ? "rgba(74,222,128,0.05)" : `${typeColor}08`,
                  border: `1px solid ${block.done ? COLORS.green + "40" : typeColor + "20"}`,
                  borderRadius: 10, padding: "10px 14px",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                  <div>
                    <div style={{ color: block.done ? COLORS.textMuted : COLORS.text, fontSize: 13, fontWeight: 500 }}>
                      {block.done && "✓ "}{block.label}
                    </div>
                    <div style={{ color: COLORS.textMuted, fontSize: 10, marginTop: 2 }}>
                      {block.duration * 30}min · <span style={{ color: typeColor, textTransform: "capitalize" }}>{block.type}</span>
                    </div>
                  </div>
                  {block.type === "task" && !block.done && (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button style={{
                        background: COLORS.green + "20", color: COLORS.green,
                        border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer"
                      }}>Done</button>
                      <button style={{
                        background: COLORS.amber + "20", color: COLORS.amber,
                        border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer"
                      }}>Skip</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Side summary */}
        <div style={{ width: 220 }}>
          <div style={{ background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 16, marginBottom: 12 }}>
            <div style={{ color: COLORS.textMuted, fontSize: 11, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>Time Breakdown</div>
            {[
              { label: "Task Time", value: "5h 30m", color: COLORS.accent },
              { label: "Fixed Blocks", value: "3h 00m", color: COLORS.textDim },
              { label: "Buffer", value: "1h 30m", color: COLORS.amber },
            ].map(item => (
              <div key={item.label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ color: COLORS.textMuted, fontSize: 12 }}>{item.label}</span>
                <span style={{ color: item.color, fontSize: 12, fontWeight: 600 }}>{item.value}</span>
              </div>
            ))}
          </div>
          <div style={{ background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 16 }}>
            <div style={{ color: COLORS.textMuted, fontSize: 11, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>Focus Score</div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 40, fontWeight: 700, color: COLORS.accent, lineHeight: 1 }}>87</div>
              <div style={{ color: COLORS.textMuted, fontSize: 11, marginTop: 4 }}>/ 100</div>
              <div style={{
                marginTop: 12, background: COLORS.border, borderRadius: 6, height: 6,
              }}>
                <div style={{ width: "87%", height: "100%", background: `linear-gradient(90deg, ${COLORS.accent}, #A78BFA)`, borderRadius: 6 }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Tasks() {
  const [filter, setFilter] = useState("all");
  const filters = ["all", "high", "medium", "low", "completed"];

  const filtered = filter === "all" ? mockTasks :
    filter === "completed" ? mockTasks.filter(t => t.status === "completed") :
      mockTasks.filter(t => t.priority === filter);

  return (
    <div style={{ padding: "32px 36px", flex: 1, overflowY: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ color: COLORS.text, fontSize: 22, fontWeight: 700, margin: 0 }}>Tasks</h1>
        <button style={{
          background: `linear-gradient(135deg, ${COLORS.accent}, #A78BFA)`,
          border: "none", borderRadius: 10, padding: "10px 18px",
          color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>+ Add Task</button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? COLORS.accent : COLORS.surfaceHigh,
            border: `1px solid ${filter === f ? COLORS.accent : COLORS.border}`,
            borderRadius: 8, padding: "6px 14px", color: filter === f ? "#fff" : COLORS.textMuted,
            fontSize: 12, cursor: "pointer", textTransform: "capitalize", fontWeight: filter === f ? 600 : 400,
          }}>{f}</button>
        ))}
      </div>

      {/* Task Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {filtered.map(task => (
          <div key={task.id} style={{
            background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`,
            borderRadius: 14, padding: 18, position: "relative", overflow: "hidden"
          }}>
            <div style={{
              position: "absolute", left: 0, top: 0, bottom: 0, width: 3,
              background: task.priority === "high" ? COLORS.red : task.priority === "medium" ? COLORS.accent : COLORS.green,
            }} />
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <PriorityBadge priority={task.priority} />
              <span style={{ color: COLORS.textMuted, fontSize: 11 }}>{task.category}</span>
            </div>
            <div style={{ color: COLORS.text, fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{task.title}</div>
            <div style={{ color: COLORS.textMuted, fontSize: 12, marginBottom: 12 }}>
              ⏱ {task.duration}min · 📅 {task.deadline}
            </div>
            {task.status === "in-progress" && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: COLORS.textMuted, fontSize: 10 }}>Progress</span>
                  <span style={{ color: COLORS.cyan, fontSize: 10 }}>{task.progress}%</span>
                </div>
                <div style={{ background: COLORS.border, borderRadius: 4, height: 4 }}>
                  <div style={{ width: `${task.progress}%`, height: "100%", background: COLORS.cyan, borderRadius: 4 }} />
                </div>
              </div>
            )}
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              background: task.status === "completed" ? COLORS.green + "15" : task.status === "in-progress" ? COLORS.cyan + "15" : COLORS.border,
              borderRadius: 6, padding: "3px 8px",
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: "50%",
                background: task.status === "completed" ? COLORS.green : task.status === "in-progress" ? COLORS.cyan : COLORS.textMuted,
              }} />
              <span style={{
                fontSize: 11, color: task.status === "completed" ? COLORS.green : task.status === "in-progress" ? COLORS.cyan : COLORS.textMuted,
                textTransform: "capitalize"
              }}>{task.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Chat() {
  const [messages, setMessages] = useState(chatHistory);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are Amilia, an AI time management assistant. The user has these tasks today: ${mockTasks.map(t => t.title).join(", ")}. Be concise, helpful, and proactive about scheduling. Use emojis sparingly. Keep replies under 3 sentences unless asked for detail.`,
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "I couldn't process that. Please try again.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Connection issue. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = ["What should I focus on now?", "I'm feeling low energy", "Move all tasks to tomorrow morning", "How's my day looking?"];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div style={{ padding: "20px 28px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: `linear-gradient(135deg, ${COLORS.accent}, #A78BFA)`,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18
        }}>◈</div>
        <div>
          <div style={{ color: COLORS.text, fontSize: 15, fontWeight: 600 }}>Amilia</div>
          <div style={{ color: COLORS.green, fontSize: 11 }}>● Online · Ready to optimize</div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
            {msg.role === "assistant" && (
              <div style={{
                width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                background: `linear-gradient(135deg, ${COLORS.accent}, #A78BFA)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, marginRight: 10, alignSelf: "flex-end",
              }}>◈</div>
            )}
            <div style={{
              maxWidth: "70%",
              background: msg.role === "user" ? `linear-gradient(135deg, ${COLORS.accent}, #A78BFA)` : COLORS.surfaceHigh,
              border: msg.role === "user" ? "none" : `1px solid ${COLORS.border}`,
              borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              padding: "12px 16px", color: COLORS.text, fontSize: 13, lineHeight: 1.6,
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              background: `linear-gradient(135deg, ${COLORS.accent}, #A78BFA)`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12
            }}>◈</div>
            <div style={{
              background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`,
              borderRadius: "18px 18px 18px 4px", padding: "12px 16px",
              display: "flex", gap: 4, alignItems: "center",
            }}>
              {[0, 1, 2].map(d => (
                <div key={d} style={{
                  width: 6, height: 6, borderRadius: "50%",
                  background: COLORS.accent, animation: `pulse 1s ${d * 0.2}s infinite`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      <div style={{ padding: "0 28px 12px", display: "flex", gap: 8, flexWrap: "wrap" }}>
        {suggestions.map(s => (
          <button key={s} onClick={() => setInput(s)} style={{
            background: COLORS.accentGlow, color: COLORS.accentSoft,
            border: `1px solid ${COLORS.accent}30`, borderRadius: 20,
            padding: "5px 12px", fontSize: 11, cursor: "pointer",
          }}>{s}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{ padding: "0 28px 24px" }}>
        <div style={{
          display: "flex", gap: 10, background: COLORS.surfaceHigh,
          border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: "10px 14px",
        }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && sendMessage()}
            placeholder="Ask Amilia anything about your schedule..."
            style={{
              flex: 1, background: "none", border: "none", outline: "none",
              color: COLORS.text, fontSize: 13,
            }}
          />
          <button onClick={sendMessage} style={{
            background: `linear-gradient(135deg, ${COLORS.accent}, #A78BFA)`,
            border: "none", borderRadius: 10, width: 36, height: 36,
            color: "#fff", fontSize: 16, cursor: "pointer", display: "flex",
            alignItems: "center", justifyContent: "center",
          }}>→</button>
        </div>
      </div>
    </div>
  );
}

function Routine() {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const routine = {
    wake_time: "06:00", sleep_time: "23:00",
    work_start: "09:00", work_end: "18:00", commute: "45min",
  };

  return (
    <div style={{ padding: "32px 36px", flex: 1, overflowY: "auto" }}>
      <h1 style={{ color: COLORS.text, fontSize: 22, fontWeight: 700, margin: "0 0 24px 0" }}>Weekly Routine</h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Fixed Schedule */}
        <div style={{ background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 20 }}>
          <h2 style={{ color: COLORS.text, fontSize: 15, fontWeight: 600, margin: "0 0 16px 0" }}>Daily Fixed Blocks</h2>
          {[
            { label: "Wake Time", value: routine.wake_time, icon: "☀" },
            { label: "Work Start", value: routine.work_start, icon: "💼" },
            { label: "Work End", value: routine.work_end, icon: "🏠" },
            { label: "Commute", value: routine.commute, icon: "🚌" },
            { label: "Sleep Time", value: routine.sleep_time, icon: "🌙" },
          ].map(item => (
            <div key={item.label} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "12px 0", borderBottom: `1px solid ${COLORS.border}`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span style={{ color: COLORS.textMuted, fontSize: 13 }}>{item.label}</span>
              </div>
              <div style={{
                background: COLORS.accentGlow, color: COLORS.accentSoft,
                borderRadius: 8, padding: "4px 12px", fontSize: 13, fontWeight: 600,
              }}>{item.value}</div>
            </div>
          ))}
        </div>

        {/* Weekly calendar */}
        <div style={{ background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 20 }}>
          <h2 style={{ color: COLORS.text, fontSize: 15, fontWeight: 600, margin: "0 0 16px 0" }}>Work Days</h2>
          {days.map((day, i) => {
            const isWork = i < 5;
            return (
              <div key={day} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "10px 0", borderBottom: i < 6 ? `1px solid ${COLORS.border}` : "none",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: isWork ? COLORS.accent : COLORS.textDim,
                  }} />
                  <span style={{ color: i === currentDay ? COLORS.accentSoft : COLORS.text, fontSize: 13, fontWeight: i === currentDay ? 600 : 400 }}>{day}</span>
                  {i === currentDay && <span style={{ color: COLORS.accent, fontSize: 10 }}>Today</span>}
                </div>
                <span style={{
                  color: isWork ? COLORS.textMuted : COLORS.textDim, fontSize: 11,
                }}>{isWork ? "09:00 – 18:00" : "Off"}</span>
              </div>
            );
          })}
        </div>

        {/* Custom blocks */}
        <div style={{
          background: COLORS.surfaceHigh, border: `1px solid ${COLORS.border}`,
          borderRadius: 16, padding: 20, gridColumn: "span 2"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ color: COLORS.text, fontSize: 15, fontWeight: 600, margin: 0 }}>Custom Fixed Blocks</h2>
            <button style={{
              background: COLORS.accentGlow, color: COLORS.accentSoft,
              border: `1px solid ${COLORS.accent}30`, borderRadius: 8,
              padding: "6px 14px", fontSize: 12, cursor: "pointer",
            }}>+ Add Block</button>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {[
              { label: "Morning Workout", time: "06:30 – 07:15", days: "Mon, Wed, Fri", color: COLORS.green },
              { label: "Lunch Break", time: "12:00 – 13:00", days: "Mon – Fri", color: COLORS.amber },
              { label: "Evening Walk", time: "18:30 – 19:00", days: "Daily", color: COLORS.cyan },
              { label: "Weekly Review", time: "Sun 18:00 – 19:00", days: "Sunday", color: COLORS.accent },
            ].map(block => (
              <div key={block.label} style={{
                background: COLORS.surface, border: `1px solid ${COLORS.border}`,
                borderRadius: 12, padding: "12px 16px", minWidth: 180,
                borderLeft: `3px solid ${block.color}`,
              }}>
                <div style={{ color: COLORS.text, fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{block.label}</div>
                <div style={{ color: COLORS.textMuted, fontSize: 11 }}>{block.time}</div>
                <div style={{ color: block.color, fontSize: 10, marginTop: 4 }}>{block.days}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Main App ----

export default function App() {
  const [active, setActive] = useState("dashboard");

  const pages = {
    dashboard: <Dashboard />,
    schedule: <Schedule />,
    tasks: <Tasks />,
    chat: <Chat />,
    routine: <Routine />,
  };

  return (
    <div style={{
      display: "flex", height: "100vh", background: COLORS.bg,
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      color: COLORS.text, overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1F2335; border-radius: 4px; }
        input::placeholder { color: #4B5563; }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1); }
        }
      `}</style>

      <Sidebar active={active} setActive={setActive} />

      {/* Main Content */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {pages[active]}
      </main>
    </div>
  );
}
