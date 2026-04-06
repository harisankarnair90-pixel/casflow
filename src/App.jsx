import { useState, useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, Area, AreaChart } from "recharts";

const CATEGORIES = ["Food", "Clothing", "Services", "Entertainment", "Work", "Health", "Transport", "Education", "Other"];

const CATEGORY_COLORS = {
  Food: "#f97316",
  Clothing: "#a855f7",
  Services: "#3b82f6",
  Entertainment: "#ec4899",
  Work: "#10b981",
  Health: "#ef4444",
  Transport: "#f59e0b",
  Education: "#6366f1",
  Other: "#64748b",
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getWeekDay(dateStr) {
  const d = new Date(dateStr);
  const day = d.getDay();
  return DAYS[day === 0 ? 6 : day - 1];
}

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

const SAMPLE_DATA = [
  { id: 1, description: "Lunch at café", amount: 420, category: "Food", date: "2025-03-31" },
  { id: 2, description: "Netflix subscription", amount: 649, category: "Entertainment", date: "2025-03-30" },
  { id: 3, description: "Groceries", amount: 1200, category: "Food", date: "2025-03-29" },
  { id: 4, description: "T-shirt & jeans", amount: 1800, category: "Clothing", date: "2025-03-29" },
  { id: 5, description: "Internet bill", amount: 999, category: "Services", date: "2025-03-28" },
  { id: 6, description: "Bus pass", amount: 500, category: "Transport", date: "2025-03-27" },
  { id: 7, description: "Doctor visit", amount: 750, category: "Health", date: "2025-03-26" },
  { id: 8, description: "Online course", amount: 2499, category: "Education", date: "2025-03-25" },
];

let nextId = 9;

const formatINR = (val) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);

export default function CashFlow() {
  const [records, setRecords] = useState(SAMPLE_DATA);
  const [form, setForm] = useState({ description: "", amount: "", category: "Food", date: getTodayStr() });
  const [errors, setErrors] = useState({});
  const [sortOrder, setSortOrder] = useState("desc");
  const [filterCategory, setFilterCategory] = useState("All");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const validate = () => {
    const e = {};
    if (!form.description.trim()) e.description = "Description required";
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) e.amount = "Enter a valid amount";
    if (!form.date) e.date = "Date required";
    return e;
  };

  const handleAdd = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setRecords(prev => [...prev, { ...form, amount: Number(form.amount), id: nextId++ }]);
    setForm({ description: "", amount: "", category: "Food", date: getTodayStr() });
    showToast("Expense added!");
  };

  const handleDelete = (id) => {
    setRecords(prev => prev.filter(r => r.id !== id));
    showToast("Record deleted.");
  };

  // Pie chart data
  const pieData = useMemo(() => {
    const totals = {};
    records.forEach(r => { totals[r.category] = (totals[r.category] || 0) + r.amount; });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [records]);

  // Weekly bar chart data (last 7 days by label)
  const weeklyData = useMemo(() => {
    const dayTotals = Object.fromEntries(DAYS.map(d => [d, 0]));
    records.forEach(r => {
      const day = getWeekDay(r.date);
      if (dayTotals[day] !== undefined) dayTotals[day] += r.amount;
    });
    return DAYS.map(d => ({ day: d, amount: dayTotals[d] }));
  }, [records]);

  // Table
  const filtered = useMemo(() => {
    let data = filterCategory === "All" ? [...records] : records.filter(r => r.category === filterCategory);
    data.sort((a, b) => sortOrder === "asc" ? a.amount - b.amount : b.amount - a.amount);
    return data;
  }, [records, sortOrder, filterCategory]);

  const totalFiltered = filtered.reduce((s, r) => s + r.amount, 0);
  const grandTotal = records.reduce((s, r) => s + r.amount, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: "#1e1e2e", border: "1px solid #333", borderRadius: 8, padding: "8px 14px" }}>
          <p style={{ color: "#a0a0c0", fontSize: 12, margin: 0 }}>{payload[0].name || payload[0].payload?.day}</p>
          <p style={{ color: "#fff", fontWeight: 700, margin: 0 }}>{formatINR(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={styles.root}>
      {/* Toast */}
      {toastMsg && (
        <div style={styles.toast}>{toastMsg}</div>
      )}

      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>₹</span>
          <span style={styles.logoText}>CashFlow</span>
        </div>
        <nav style={styles.nav}>
          {[
            { id: "dashboard", label: "Dashboard", icon: "⬡" },
            { id: "add", label: "Add Expense", icon: "+" },
            { id: "records", label: "Records", icon: "≡" },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{ ...styles.navBtn, ...(activeTab === tab.id ? styles.navBtnActive : {}) }}
            >
              <span style={styles.navIcon}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
          <button
            onClick={() => window.open("portfolio.html", "_blank")}
            style={styles.aboutBtn}
          >
            <span style={styles.navIcon}>👤</span>
            About
            <span style={styles.extIcon}>↗</span>
          </button>
        </nav>
        <div style={styles.sidebarTotal}>
          <div style={styles.sidebarTotalLabel}>Total Spent</div>
          <div style={styles.sidebarTotalAmt}>{formatINR(grandTotal)}</div>
        </div>
      </aside>

      {/* Main */}
      <main style={styles.main}>
        {/* Header */}
        <header style={styles.header}>
          <div>
            <h1 style={styles.pageTitle}>
              {activeTab === "dashboard" && "Overview"}
              {activeTab === "add" && "Add Expense"}
              {activeTab === "records" && "All Records"}
            </h1>
            <p style={styles.pageSubtitle}>{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          <div style={styles.statsRow}>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Entries</span>
              <span style={styles.statVal}>{records.length}</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Categories</span>
              <span style={styles.statVal}>{pieData.length}</span>
            </div>
          </div>
        </header>

        {/* Dashboard */}
        {activeTab === "dashboard" && (
          <div style={styles.dashGrid}>
            {/* Pie Chart */}
            <section style={{ ...styles.card, gridColumn: "span 1" }}>
              <h2 style={styles.cardTitle}>Spending by Category</h2>
              <ResponsiveContainer width="100%" height={340}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} innerRadius={60} paddingAngle={3}>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || "#94a3b8"} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12, color: "#a0a0c0" }} />
                </PieChart>
              </ResponsiveContainer>
            </section>

            {/* Weekly Bar Chart */}
            <section style={{ ...styles.card, gridColumn: "span 2" }}>
              <h2 style={styles.cardTitle}>Weekly Spending Habits</h2>
              <ResponsiveContainer width="100%" height={340}>
                <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                  <XAxis dataKey="day" tick={{ fill: "#a0a0c0", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#a0a0c0", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2.5} fill="url(#areaGrad)" dot={{ fill: "#6366f1", r: 4 }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            </section>

            {/* Category breakdown cards */}
            <section style={{ ...styles.card, gridColumn: "span 3" }}>
              <h2 style={styles.cardTitle}>Category Breakdown</h2>
              <div style={styles.catGrid}>
                {pieData.map(c => (
                  <div key={c.name} style={{ ...styles.catCard, borderTop: `3px solid ${CATEGORY_COLORS[c.name] || "#6366f1"}` }}>
                    <div style={styles.catName}>{c.name}</div>
                    <div style={styles.catAmt}>{formatINR(c.value)}</div>
                    <div style={styles.catPct}>{((c.value / grandTotal) * 100).toFixed(1)}%</div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Add Expense */}
        {activeTab === "add" && (
          <div style={styles.addWrap}>
            <section style={styles.formCard}>
              <h2 style={styles.cardTitle}>New Expense Entry</h2>
              <div style={styles.formGrid}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Description</label>
                  <input
                    style={{ ...styles.input, ...(errors.description ? styles.inputErr : {}) }}
                    placeholder="e.g. Lunch at café"
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  />
                  {errors.description && <span style={styles.errText}>{errors.description}</span>}
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Amount (₹)</label>
                  <input
                    style={{ ...styles.input, ...(errors.amount ? styles.inputErr : {}) }}
                    type="number" placeholder="0.00"
                    value={form.amount}
                    onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  />
                  {errors.amount && <span style={styles.errText}>{errors.amount}</span>}
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Category</label>
                  <select style={styles.input} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Date</label>
                  <input
                    style={{ ...styles.input, ...(errors.date ? styles.inputErr : {}) }}
                    type="date" value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  />
                  {errors.date && <span style={styles.errText}>{errors.date}</span>}
                </div>
              </div>
              <button style={styles.addBtn} onClick={handleAdd}>+ Add Expense</button>
            </section>

            {/* Quick recent */}
            <section style={{ ...styles.card, marginTop: 24 }}>
              <h2 style={styles.cardTitle}>Recent Entries</h2>
              <table style={styles.table}>
                <thead>
                  <tr>
                    {["Description", "Category", "Amount", "Date", ""].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...records].reverse().slice(0, 5).map(r => (
                    <tr key={r.id} style={styles.tr}>
                      <td style={styles.td}>{r.description}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, background: CATEGORY_COLORS[r.category] + "22", color: CATEGORY_COLORS[r.category] }}>
                          {r.category}
                        </span>
                      </td>
                      <td style={{ ...styles.td, color: "#f97316", fontWeight: 700 }}>{formatINR(r.amount)}</td>
                      <td style={{ ...styles.td, color: "#60a5fa" }}>{r.date}</td>
                      <td style={styles.td}>
                        <button onClick={() => handleDelete(r.id)} style={styles.delBtn}>✕</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {/* Records Table */}
        {activeTab === "records" && (
          <section style={styles.card}>
            <div style={styles.tableControls}>
              <h2 style={{ ...styles.cardTitle, margin: 0 }}>All Records</h2>
              <div style={styles.filterRow}>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>Category</label>
                  <select style={styles.filterSelect} value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
                    <option value="All">All</option>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>Sort by Amount</label>
                  <select style={styles.filterSelect} value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
                    <option value="desc">High → Low</option>
                    <option value="asc">Low → High</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    {["#", "Description", "Category", "Amount", "Date", "Action"].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, i) => (
                    <tr key={r.id} style={{ ...styles.tr, animationDelay: `${i * 30}ms` }}>
                      <td style={{ ...styles.td, color: "#555" }}>{i + 1}</td>
                      <td style={styles.td}>{r.description}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, background: CATEGORY_COLORS[r.category] + "22", color: CATEGORY_COLORS[r.category] }}>
                          {r.category}
                        </span>
                      </td>
                      <td style={{ ...styles.td, color: "#f97316", fontWeight: 700 }}>{formatINR(r.amount)}</td>
                      <td style={{ ...styles.td, color: "#60a5fa" }}>{r.date}</td>
                      <td style={styles.td}>
                        <button onClick={() => handleDelete(r.id)} style={styles.delBtn}>✕</button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={6} style={{ ...styles.td, textAlign: "center", color: "#555", padding: 32 }}>No records found.</td></tr>
                  )}
                </tbody>
                <tfoot>
                  <tr style={{ borderTop: "2px solid #2a2a3e" }}>
                    <td colSpan={3} style={{ ...styles.td, fontWeight: 700, color: "#a0a0c0" }}>
                      Total ({filterCategory === "All" ? "All Categories" : filterCategory}) — {filtered.length} entries
                    </td>
                    <td style={{ ...styles.td, fontWeight: 700, color: "#10b981", fontSize: 16 }}>{formatINR(totalFiltered)}</td>
                    <td colSpan={2}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

const styles = {
  root: {
    display: "flex",
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 48,
    overflow: "hidden",
    background: "#0f0f1a",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    color: "#e0e0f0",
  },
  sidebar: {
    width: 220,
    height: "100%",
    background: "#13131f",
    borderRight: "1px solid #1e1e30",
    display: "flex",
    flexDirection: "column",
    padding: "24px 14px 20px",
    gap: 6,
    flexShrink: 0,
    boxSizing: "border-box",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 24,
    paddingLeft: 4,
  },
  logoIcon: {
    background: "linear-gradient(135deg, #6366f1, #a855f7)",
    color: "#fff",
    width: 34,
    height: 34,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 900,
    fontSize: 18,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 800,
    background: "linear-gradient(90deg, #6366f1, #a855f7)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: "-0.5px",
  },
  nav: { display: "flex", flexDirection: "column", gap: 4, marginBottom: 16 },
  navBtn: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 14px",
    borderRadius: 10,
    border: "none",
    background: "transparent",
    color: "#666",
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.15s",
  },
  navBtnActive: {
    background: "linear-gradient(135deg, #6366f122, #a855f722)",
    color: "#a78bfa",
    borderLeft: "3px solid #7c3aed",
  },
  navIcon: { fontSize: 16, width: 20, textAlign: "center" },
  aboutBtn: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #2a2a42",
    background: "linear-gradient(135deg, #1a1a2e, #16213e)",
    color: "#a78bfa",
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
    textAlign: "left",
    marginTop: 8,
    transition: "all 0.15s",
    width: "100%",
  },
  extIcon: { marginLeft: "auto", fontSize: 12, color: "#555" },
  sidebarTotal: {
    marginTop: "auto",
    background: "linear-gradient(135deg, #1a1a2e, #16213e)",
    borderRadius: 12,
    padding: "14px 16px",
    border: "1px solid #2a2a4a",
    flexShrink: 0,
  },
  sidebarTotalLabel: { fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: 1 },
  sidebarTotalAmt: { fontSize: 20, fontWeight: 800, color: "#10b981", marginTop: 4 },
  main: { flex: 1, padding: "20px 28px", overflowY: "auto", height: "100%", boxSizing: "border-box", minWidth: 0 },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    flexWrap: "wrap",
    gap: 16,
  },
  pageTitle: { fontSize: 28, fontWeight: 800, margin: 0, letterSpacing: "-0.5px" },
  pageSubtitle: { fontSize: 13, color: "#555", margin: "4px 0 0" },
  statsRow: { display: "flex", gap: 12 },
  statCard: {
    background: "#13131f",
    border: "1px solid #1e1e30",
    borderRadius: 12,
    padding: "10px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  statLabel: { fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 1 },
  statVal: { fontSize: 22, fontWeight: 800, color: "#e0e0f0" },
  dashGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: 18,
  },
  card: {
    background: "#13131f",
    border: "1px solid #1e1e30",
    borderRadius: 16,
    padding: 24,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: "#a0a0c0",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 16,
    marginTop: 0,
  },
  catGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
    gap: 12,
  },
  catCard: {
    background: "#0f0f1a",
    borderRadius: 10,
    padding: "14px 16px",
  },
  catName: { fontSize: 12, color: "#666", marginBottom: 6 },
  catAmt: { fontSize: 16, fontWeight: 800, color: "#e0e0f0" },
  catPct: { fontSize: 11, color: "#555", marginTop: 4 },
  addWrap: {},
  formCard: {
    background: "#13131f",
    border: "1px solid #1e1e30",
    borderRadius: 16,
    padding: 28,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
    marginBottom: 20,
  },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 12, color: "#666", textTransform: "uppercase", letterSpacing: 0.8 },
  input: {
    background: "#0f0f1a",
    border: "1px solid #2a2a3e",
    borderRadius: 10,
    padding: "11px 14px",
    color: "#e0e0f0",
    fontSize: 14,
    outline: "none",
    transition: "border 0.15s",
  },
  inputErr: { border: "1px solid #ef4444" },
  errText: { fontSize: 11, color: "#ef4444" },
  addBtn: {
    background: "linear-gradient(135deg, #6366f1, #a855f7)",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    padding: "12px 28px",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
    transition: "opacity 0.15s",
    letterSpacing: 0.5,
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "left",
    fontSize: 11,
    color: "#555",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    padding: "10px 12px",
    borderBottom: "1px solid #1e1e30",
  },
  tr: { transition: "background 0.1s" },
  td: {
    padding: "12px 12px",
    fontSize: 14,
    borderBottom: "1px solid #1a1a28",
    color: "#c0c0d8",
    verticalAlign: "middle",
  },
  badge: {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
  },
  delBtn: {
    background: "#1e1e30",
    border: "none",
    color: "#666",
    width: 28,
    height: 28,
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 13,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.15s",
  },
  tableControls: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    flexWrap: "wrap",
    gap: 12,
  },
  filterRow: { display: "flex", gap: 12, flexWrap: "wrap" },
  filterGroup: { display: "flex", flexDirection: "column", gap: 4 },
  filterLabel: { fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 0.8 },
  filterSelect: {
    background: "#0f0f1a",
    border: "1px solid #2a2a3e",
    borderRadius: 8,
    padding: "7px 12px",
    color: "#e0e0f0",
    fontSize: 13,
    cursor: "pointer",
  },
  tableWrap: { overflowX: "auto" },
  toast: {
    position: "fixed",
    bottom: 24,
    right: 24,
    background: "linear-gradient(135deg, #6366f1, #a855f7)",
    color: "#fff",
    padding: "12px 24px",
    borderRadius: 12,
    fontWeight: 600,
    fontSize: 14,
    zIndex: 9999,
    boxShadow: "0 8px 32px #6366f144",
  },
};
