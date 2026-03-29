import { useState, useRef, useEffect, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════════════════════════ */
const CRO = { name: "David McNeil", initials: "DM", title: "Chief Revenue Officer — Weave", quarter: "Q1 2026", week: "Week 11 of 13" };

const METRICS = {
  totalARR: 48200000, arrGrowth: 22,
  nrr: 112, nrrTarget: 108,
  newBizPipeline: 14800000, newBizTarget: 4800000, pipelineCoverage: 3.1,
  grossChurn: 8.2, churnBudget: 10,
  newBizClosed: 3400000, newBizQuota: 4800000,
  expansionClosed: 1100000, expansionTarget: 1600000,
};

/* ── VPs ────────────────────────────────────────────────────────── */
const VPS = [
  { id: "sdr", name: "Rachel Simmons", initials: "RS", title: "VP of SDR", color: "#8B5CF6", lightColor: "#F3F0FF",
    kpis: [
      { label: "MQLs Generated", value: "1,840", target: "2,200", status: "yellow" },
      { label: "SQL Conversion", value: "34%", target: "30%", status: "green" },
      { label: "Meetings Booked", value: "412", target: "500", status: "yellow" },
      { label: "SDR Productivity", value: "51.5/rep", target: "55/rep", status: "yellow" },
      { label: "Inbound/Outbound", value: "55% / 45%", target: "50/50", status: "green" },
      { label: "Avg Response Time", value: "4.2 min", target: "<5 min", status: "green" },
    ],
    risks: ["MQL volume 16% below target — marketing pipeline softening in optometry vertical", "2 SDRs still ramping (hired in Feb) — won't hit full productivity until April"],
    opportunities: ["Dental trade show next month — historically generates 3x normal MQL volume", "AI Receptionist webinar series converting at 2.8x normal rate"],
    actions: ["Review marketing alignment on optometry lead gen with CMO", "Accelerate ramp plan for new SDRs — pair with top performers"],
  },
  { id: "ae", name: "Taylor Youngblood", initials: "TY", title: "VP of Sales (AE)", color: "#0057FF", lightColor: "#EBF1FF",
    kpis: [
      { label: "New Biz Closed", value: "$3.4M", target: "$4.8M", status: "yellow" },
      { label: "Win Rate", value: "28%", target: "30%", status: "yellow" },
      { label: "Avg Deal Size", value: "$7.2K ARR", target: "$7.5K", status: "yellow" },
      { label: "Pipeline Coverage", value: "3.1x", target: "3.0x", status: "green" },
      { label: "Deal Velocity", value: "38 days", target: "35 days", status: "yellow" },
      { label: "Forecast Accuracy", value: "84%", target: "80%", status: "green" },
    ],
    risks: ["Win rate trending down from 31% last quarter — losing more to Podium on reviews-first buyers", "2 of 5 AEs below 50% attainment at week 11", "3 enterprise DSO deals ($132K combined) all in negotiation — timing risk for Q1"],
    opportunities: ["AI Receptionist attach rate improving — 38% vs 28% last quarter", "Competitive displacement pipeline strong — $2.1M from Demandforce migrations", "Sofia Gutierrez at 75% attainment — potential team lead promotion"],
    actions: ["Inspect Dylan Park's pipeline quality and coaching plan with Taylor", "Review enterprise DSO pricing framework — deals stalling at negotiation", "Plan Podium competitive response with product marketing"],
  },
  { id: "cs", name: "James Whitfield", initials: "JW", title: "VP of Customer Success", color: "#10B981", lightColor: "#ECFDF5",
    kpis: [
      { label: "Gross Churn", value: "8.2%", target: "<10%", status: "green" },
      { label: "Net Revenue Retention", value: "112%", target: "108%", status: "green" },
      { label: "Logo Retention", value: "91%", target: "90%", status: "green" },
      { label: "Expansion Revenue", value: "$1.1M", target: "$1.6M", status: "yellow" },
      { label: "Avg Health Score", value: "74", target: "75", status: "yellow" },
      { label: "Renewals Next 90d", value: "$4.8M", target: "—", status: "green" },
    ],
    risks: ["Expansion revenue 31% below target — CSMs not positioning payments upsell effectively", "12 accounts ($890K ARR) with health score below 50 — at risk of churn", "Veterinary segment showing 14% churn vs 7% for dental — product gaps?"],
    opportunities: ["Payments upsell opportunity: 2,100 active accounts without payments ($6.3M expansion TAM)", "AI Receptionist upsell to existing base — early adopters showing 22% higher NRR", "Q2 renewal cohort is 85% dental — strongest retention segment"],
    actions: ["Launch targeted payments upsell campaign with CS team", "Review vet segment churn with product team — identify feature gaps", "Build playbook for health score recovery on at-risk accounts"],
  },
];

/* ── SDR Team ───────────────────────────────────────────────────── */
const SDRS = [
  { name: "Alex Torres", meetings: 68, sqlRate: 38, quota: 65, status: "green", ramp: "Fully ramped" },
  { name: "Priya Sharma", meetings: 62, sqlRate: 36, quota: 65, status: "green", ramp: "Fully ramped" },
  { name: "Mike Johnson", meetings: 58, sqlRate: 32, quota: 65, status: "yellow", ramp: "Fully ramped" },
  { name: "Sarah Kim", meetings: 55, sqlRate: 34, quota: 65, status: "yellow", ramp: "Fully ramped" },
  { name: "David Chen", meetings: 52, sqlRate: 30, quota: 65, status: "yellow", ramp: "Fully ramped" },
  { name: "Emma Wilson", meetings: 48, sqlRate: 28, quota: 65, status: "yellow", ramp: "Fully ramped" },
  { name: "Jake Rivera", meetings: 38, sqlRate: 24, quota: 65, status: "red", ramp: "Ramping (Feb hire)" },
  { name: "Lisa Nguyen", meetings: 31, sqlRate: 22, quota: 65, status: "red", ramp: "Ramping (Feb hire)" },
];

/* ── AE Team ────────────────────────────────────────────────────── */
const AES = [
  { name: "Sofia Gutierrez", closed: 480000, quota: 640000, pipeline: 1520000, coverage: 2.38, winRate: 35, commit: 620000, status: "green" },
  { name: "Marcus Chen", closed: 420000, quota: 640000, pipeline: 1380000, coverage: 2.16, winRate: 32, commit: 580000, status: "green" },
  { name: "Jenna Patel", closed: 395000, quota: 640000, pipeline: 1200000, coverage: 1.88, winRate: 28, commit: 540000, status: "yellow" },
  { name: "Ryan O'Brien", closed: 310000, quota: 640000, pipeline: 1100000, coverage: 1.72, winRate: 24, commit: 470000, status: "yellow" },
  { name: "Dylan Park", closed: 215000, quota: 640000, pipeline: 1200000, coverage: 1.88, winRate: 19, commit: 390000, status: "red" },
];

/* ── Top Deals ──────────────────────────────────────────────────── */
const TOP_DEALS = [
  { practice: "Sunrise Dental Collective", type: "DSO — 7 locations", rep: "Marcus Chen", stage: "Discovery", amount: 84000, close: "6/15", prob: 25, signal: "competitive", signalText: "Evaluating Dentrix bundle" },
  { practice: "Valley Orthopedic Group", type: "Ortho — 5 locations", rep: "Jenna Patel", stage: "Demo", amount: 60000, close: "5/30", prob: 35, signal: "risk", signalText: "Complex decision, missed upsell" },
  { practice: "Bright Smile Dental Group", type: "DSO — 4 locations", rep: "Marcus Chen", stage: "Negotiation", amount: 48000, close: "3/28", prob: 80, signal: "momentum", signalText: "Champion engaged" },
  { practice: "Premier Dermatology Partners", type: "Derm — 3 locations", rep: "Ryan O'Brien", stage: "Discovery", amount: 36000, close: "5/15", prob: 30, signal: "risk", signalText: "Budget holder unknown" },
  { practice: "Peninsula Eye Associates", type: "Optometry — 2 locations", rep: "Jenna Patel", stage: "Proposal", amount: 24000, close: "3/31", prob: 60, signal: "risk", signalText: "Single-threaded" },
  { practice: "ClearView Optometry", type: "Optometry", rep: "Marcus Chen", stage: "Proposal", amount: 12000, close: "4/10", prob: 55, signal: "risk", signalText: "Going dark — 5 days" },
  { practice: "Coastal Family Eye Care", type: "Optometry", rep: "Ryan O'Brien", stage: "Negotiation", amount: 9600, close: "3/31", prob: 70, signal: "momentum", signalText: "Contract ending, displacing Birdeye" },
  { practice: "Mountain View Vet", type: "Veterinary", rep: "Dylan Park", stage: "Demo", amount: 9600, close: "4/15", prob: 40, signal: "competitive", signalText: "Podium compete" },
  { practice: "Smile Design Studio", type: "Dental", rep: "Sofia Gutierrez", stage: "Demo", amount: 8400, close: "4/20", prob: 50, signal: "competitive", signalText: "RevenueWell displacement" },
  { practice: "Lakewood Family Dentistry", type: "Dental", rep: "Sofia Gutierrez", stage: "Negotiation", amount: 7200, close: "3/26", prob: 90, signal: "momentum", signalText: "Ready to sign" },
];

/* ── CS Team & Renewals ──────────────────────────────────────────── */
const CSMS = [
  { name: "Amanda Foster", accounts: 142, arr: 12800000, nrr: 118, healthAvg: 78, atRisk: 2, status: "green" },
  { name: "Brian Kowalski", accounts: 138, arr: 12200000, nrr: 114, healthAvg: 76, atRisk: 3, status: "green" },
  { name: "Christina Reyes", accounts: 135, arr: 11900000, nrr: 108, healthAvg: 72, atRisk: 4, status: "yellow" },
  { name: "Derek Thompson", accounts: 128, arr: 11300000, nrr: 106, healthAvg: 70, atRisk: 3, status: "yellow" },
];

const RENEWALS = [
  { account: "SmileCare Dental Network", type: "DSO — 12 locations", arr: 144000, renewal: "4/15", health: 82, risk: "low", csm: "Amanda Foster" },
  { account: "Pacific Coast Optometry", type: "Optometry — 6 locations", arr: 72000, renewal: "4/22", health: 68, risk: "medium", csm: "Brian Kowalski" },
  { account: "Greenfield Veterinary Group", type: "Vet — 4 locations", arr: 48000, renewal: "4/01", health: 45, risk: "high", csm: "Christina Reyes" },
  { account: "Downtown Dental Associates", type: "Dental — 3 locations", arr: 36000, renewal: "4/10", health: 88, risk: "low", csm: "Amanda Foster" },
  { account: "VisionFirst Eye Centers", type: "Optometry — 5 locations", arr: 60000, renewal: "5/01", health: 52, risk: "high", csm: "Derek Thompson" },
  { account: "Sunrise Pet Hospital", type: "Veterinary", arr: 9600, renewal: "4/18", health: 38, risk: "high", csm: "Christina Reyes" },
  { account: "Premier Smile Group", type: "Dental — 8 locations", arr: 96000, renewal: "5/15", health: 91, risk: "low", csm: "Brian Kowalski" },
  { account: "Valley View Dental", type: "Dental", arr: 8400, renewal: "4/05", health: 75, risk: "low", csm: "Derek Thompson" },
  { account: "OrthoHealth Partners", type: "Ortho — 3 locations", arr: 36000, renewal: "5/20", health: 61, risk: "medium", csm: "Amanda Foster" },
  { account: "ClearSight Optometry", type: "Optometry — 2 locations", arr: 19200, renewal: "4/28", health: 42, risk: "high", csm: "Derek Thompson" },
];

const AT_RISK_ACCOUNTS = [
  { account: "Greenfield Veterinary Group", arr: 48000, health: 45, reason: "Low product adoption — only using phone + texting. No engagement with CSM in 45 days.", csm: "Christina Reyes" },
  { account: "VisionFirst Eye Centers", arr: 60000, health: 52, reason: "Billing dispute unresolved for 3 months. Champion left the organization. New office manager evaluating Podium.", csm: "Derek Thompson" },
  { account: "Sunrise Pet Hospital", arr: 9600, health: 38, reason: "Only 2 of 5 staff trained. Support tickets increasing. Owner mentioned 'not seeing the ROI' in last QBR.", csm: "Christina Reyes" },
  { account: "ClearSight Optometry", arr: 19200, health: 42, reason: "Competitor (Birdeye) actively pitching. Current pricing feels high for features used. Under-utilizing scheduling and reviews.", csm: "Derek Thompson" },
];

/* ── Chat Responses ─────────────────────────────────────────────── */
const CHAT = {
  revenue: "**Revenue Summary — Q1 W11**\n\nTotal ARR: **$48.2M** (+22% YoY)\n\n| Metric | Actual | Target | Status |\n|--------|--------|--------|--------|\n| New Business | $3.4M | $4.8M | 71% — need $1.4M in 2 weeks |\n| Expansion | $1.1M | $1.6M | 69% — payments upsell lagging |\n| Gross Churn | 8.2% | <10% | On track |\n| NRR | 112% | 108% | Exceeding target |\n\n**Key storyline:** Retention is strong, but new business and expansion are behind pace. The gap is closable if we land the 3 enterprise DSO deals in negotiation ($132K) and accelerate the payments upsell campaign.",
  arr: "**ARR Breakdown — $48.2M**\n\n| Segment | ARR | % | Churn | NRR |\n|---------|-----|---|-------|-----|\n| Dental | $28.9M | 60% | 6.8% | 116% |\n| Optometry | $10.6M | 22% | 9.1% | 110% |\n| Veterinary | $4.3M | 9% | 14.2% | 98% |\n| Specialty Medical | $4.4M | 9% | 8.5% | 108% |\n\n**Concern:** Veterinary segment at 14.2% churn and NRR below 100% — we're shrinking in this segment. Need product team alignment on vet-specific gaps.",
  churn: "**Churn Analysis — Q1**\n\nGross churn: **8.2%** (budget: 10%) — healthy overall\n\n**Top churn reasons:**\n1. Price sensitivity (32%) — mostly single-location practices\n2. Low product adoption (28%) — using <3 of 8 products\n3. Competitor switch (22%) — Podium winning on reviews\n4. Business closure (18%) — not preventable\n\n**Segment risk:**\n- Veterinary: 14.2% churn (2x dental)\n- 12 accounts ($890K ARR) with health score <50\n- VisionFirst ($60K) and Greenfield Vet ($48K) most urgent\n\n**Action:** Launch health score recovery playbook for <50 accounts. Vet segment needs dedicated product attention.",
  retention: "**Net Revenue Retention: 112%** (target: 108%)\n\nThis means for every $1 of ARR from a year ago, we now have $1.12 — expansion is outpacing churn.\n\n**Drivers:**\n- Payments upsell: +$420K expansion this quarter\n- AI Receptionist upsell: +$310K expansion\n- Multi-location expansion: +$280K\n- Pricing increases: +$190K\n\n**Headwind:** Gross churn removing $3.95M annualized. Vet segment is NRR negative (98%).\n\n**Lever:** 2,100 accounts without payments = $6.3M expansion TAM. If we attach payments to just 15% in Q2, that's ~$950K incremental ARR.",
  pipeline: "**New Business Pipeline: $14.8M**\n\nCoverage: **3.1x** on $4.8M quarterly target (healthy)\n\n| Stage | Value | Deals | Avg Age |\n|-------|-------|-------|---------|\n| Discovery | $2.8M | 42 | 14 days |\n| Demo | $3.6M | 38 | 21 days |\n| Proposal | $4.2M | 35 | 28 days |\n| Negotiation | $4.2M | 22 | 34 days |\n\n**Watch items:**\n- 3 enterprise deals ($132K) in negotiation — need to close Q1\n- Win rate trending down (28% vs 31% last Q) — Podium taking share\n- Demo-to-proposal conversion strong at 68%\n- Discovery-to-demo needs work (52% vs 60% target)",
  forecast: "**Q1 Forecast — Week 11**\n\n| Category | Budget | Commit | Best Case |\n|----------|--------|--------|----------|\n| New Business | $4.8M | $3.6M | $4.1M |\n| Expansion | $1.6M | $1.2M | $1.4M |\n| **Total** | **$6.4M** | **$4.8M** | **$5.5M** |\n\n**Gap to budget:** $1.6M on combined target\n**Realistic Q1 landing:** $5.0M-$5.5M (78-86% of plan)\n\nQ1 will likely miss plan by $900K-$1.4M. Key variables: Bright Smile DSO ($48K this week), payments upsell acceleration, and whether ClearView re-engages.",
  sdr: "**SDR Org — Rachel Simmons**\n\nThe top-of-funnel machine is producing but below plan:\n- **MQLs:** 1,840 / 2,200 (84%) — optometry leads soft\n- **SQL conversion:** 34% (above 30% target)\n- **Meetings booked:** 412 / 500 (82%)\n\n**Bright spots:** SQL quality is high (34% conversion). Inbound/outbound mix is balanced. AI Receptionist webinars converting 2.8x.\n\n**Concerns:** 2 new SDRs still ramping. Overall volume 16% below plan. Marketing needs to increase optometry lead gen.\n\n**My recommendation:** Don't panic on volume — quality is strong. Focus Rachel on ramping new SDRs faster and lean into the AI Receptionist webinar channel that's working.",
  ae: "**AE Org — Taylor Youngblood**\n\n$3.4M closed of $4.8M quota (71%) with 2 weeks left.\n\n**Rep breakdown:**\n| Rep | Attainment | Status |\n|-----|-----------|--------|\n| Sofia Gutierrez | 75% | On track — team leader |\n| Marcus Chen | 66% | On track — big DSO deals |\n| Jenna Patel | 62% | At risk — single-threading |\n| Ryan O'Brien | 48% | At risk — needs AI demo skills |\n| Dylan Park | 34% | Behind — discovery + follow-up |\n\n**Key issues:** Win rate down to 28%, Dylan needs intensive coaching, Podium competitive pressure increasing.\n\n**My recommendation:** Focus Taylor on the 3 negotiation-stage deals this week. Dylan needs a structured 30-day improvement plan.",
  cs: "**CS Org — James Whitfield**\n\nRetention metrics are strong, but expansion is lagging:\n- **Gross churn:** 8.2% (under 10% budget)\n- **NRR:** 112% (above 108% target)\n- **Expansion revenue:** $1.1M / $1.6M (69%)\n\n**CSM breakdown:**\n| CSM | NRR | At-Risk |\n|-----|-----|---------|\n| Amanda Foster | 118% | 2 accounts |\n| Brian Kowalski | 114% | 3 accounts |\n| Christina Reyes | 108% | 4 accounts |\n| Derek Thompson | 106% | 3 accounts |\n\n**Key issues:** Payments upsell not being positioned in QBRs. 12 accounts with health <50. Vet segment churn at 14%.\n\n**My recommendation:** Launch structured payments upsell motion in Q2 QBRs. Get product team involved in vet segment gaps.",
  rachel: "**Rachel Simmons — VP of SDR**\n\nRachel's org is generating decent pipeline quality but volume is below target. Her SQL conversion at 34% shows the leads being generated are high quality — the issue is quantity, not quality.\n\n**What's working:** AI Receptionist webinar channel (2.8x conversion), inbound/outbound balance, strong SQL rates\n**What's not:** MQL volume 16% below plan, 2 new hires still ramping, optometry vertical leads soft\n\n**1:1 focus areas:**\n1. Marketing alignment — optometry lead gen plan\n2. New SDR ramp acceleration\n3. Double down on AI Receptionist webinar series\n4. Outbound targeting for DSO segment",
  taylor: "**Taylor Youngblood — VP of Sales (AE)**\n\nTaylor's org has good pipeline ($14.8M, 3.1x coverage) but conversion is the challenge. Win rate dropped from 31% to 28%, largely driven by Podium competitive losses and Dylan Park's underperformance.\n\n**What's working:** Pipeline generation, forecast accuracy (84%), Sofia's performance as a team model\n**What's not:** Win rate declining, 2 AEs below 50%, deal velocity slowing (38 vs 35 day target)\n\n**1:1 focus areas:**\n1. Dylan Park remediation plan — 30-day improvement or PIP discussion\n2. Podium competitive playbook with product marketing\n3. Enterprise DSO deal strategy — 3 deals in negotiation\n4. Sofia for team lead / mentorship role",
  james: "**James Whitfield — VP of Customer Success**\n\nJames has the retention engine running well — churn under budget and NRR above target. The gap is expansion revenue: CSMs aren't effectively positioning upsells during QBRs.\n\n**What's working:** Churn management, logo retention at 91%, dental segment NRR at 116%\n**What's not:** Expansion revenue 31% below target, vet segment churn at 14%, 12 accounts with health <50\n\n**1:1 focus areas:**\n1. Payments upsell playbook for QBRs — biggest expansion lever\n2. At-risk account review (VisionFirst, Greenfield Vet, Sunrise Pet)\n3. Vet segment churn — need product team escalation\n4. AI Receptionist upsell as retention and expansion play",
  funnel: "**Full-Funnel Metrics — Q1**\n\n| Stage | Volume | Conversion | vs Target |\n|-------|--------|------------|----------|\n| MQLs | 1,840 | — | 84% of plan |\n| SQLs | 626 | 34% from MQL | Above 30% target |\n| Opportunities | 312 | 50% from SQL | On target |\n| Proposals | 218 | 70% from Opp | Strong |\n| Closed Won | 88 | 28% win rate | Below 30% target |\n| Active Customers | 5,430 | — | +14% YoY |\n| Renewing (90d) | 890 | 91% retention | Above 90% target |\n\n**The bottleneck:** MQL volume (top) and win rate (bottom). Middle of funnel is converting well.",
  expansion: "**Expansion Revenue — $1.1M / $1.6M (69%)**\n\n| Product | Expansion | % of Total |\n|---------|-----------|------------|\n| Payments (Text-to-Pay) | $420K | 38% |\n| AI Receptionist | $310K | 28% |\n| Multi-location adds | $280K | 25% |\n| Pricing increases | $90K | 8% |\n\n**Biggest opportunity:** 2,100 active accounts without payments = $6.3M TAM. Even 15% attach in Q2 = ~$950K.\n\n**AI Receptionist upsell:** Early adopters showing 22% higher NRR. Base penetration only 18% — massive headroom.\n\n**Recommendation:** Make payments the #1 CS KPI for Q2. Every QBR should include a payments ROI slide.",
  atrisk: "**At-Risk Accounts — 12 accounts, $890K ARR**\n\n**Critical (health <50):**\n| Account | ARR | Health | Issue |\n|---------|-----|--------|-------|\n| Sunrise Pet Hospital | $9.6K | 38 | Low adoption, no ROI seen |\n| ClearSight Optometry | $19.2K | 42 | Birdeye pitching, pricing concern |\n| Greenfield Vet Group | $48K | 45 | No CSM engagement 45 days |\n| VisionFirst Eye Centers | $60K | 52 | Billing dispute, champion left |\n\n**Top 2 priorities:** VisionFirst ($60K) and Greenfield Vet ($48K) — combined $108K ARR. Both need executive-level intervention.\n\n**Recommendation:** You (David) should join the VisionFirst recovery call. For Greenfield, get James to personally re-engage this week.",
  podium: "**Podium Competitive Landscape**\n\nPodium is our #1 competitive threat, especially for reviews-first buyers.\n\n**Q1 head-to-head:** Won 12, Lost 8 (60% win rate in competitive deals)\n**Where we lose:** Practices where reviews/reputation is the primary need — Podium's core.\n**Where we win:** All-in-one buyers (phone + text + scheduling + payments). AI Receptionist is our strongest differentiator.\n\n**New data point:** Podium is discounting aggressively in optometry. We lost 3 optometry deals on price in the last 6 weeks.\n\n**Recommended actions:**\n1. Product marketing: refresh competitive battle card\n2. Pricing: evaluate optometry-specific bundle\n3. Sales enablement: Podium objection handling workshop\n4. Lead with AI Receptionist in all competitive deals — Podium has no answer",
  product: "**Product Attach Rates Across Base**\n\n| Product | Penetration | Trend | Revenue Impact |\n|---------|------------|-------|----------------|\n| Phone + Texting | 100% | Stable | Core product |\n| Scheduling | 78% | +3% QoQ | Retention driver |\n| Reviews | 52% | +5% QoQ | Competitive moat |\n| Payments | 22% | +4% QoQ | Biggest expansion opp |\n| AI Receptionist | 18% | +8% QoQ | Fastest growing |\n| Email Marketing | 31% | +2% QoQ | Steady |\n| Call Intelligence | 15% | +3% QoQ | Enterprise feature |\n| Practice Analytics | 12% | +2% QoQ | Enterprise feature |\n\n**Key insight:** Every additional product attached reduces churn by ~15%. Customers using 5+ products have 4% churn vs 12% for 2-product customers.",
};

const TABS = ["Revenue overview", "Top of funnel", "Pipeline & new business", "Renewals & churn"];

/* ── Helpers ────────────────────────────────────────────────────── */
const fmt = n => n >= 1000000 ? `$${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)}M` : n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K` : `$${n}`;
const pct = (a, b) => Math.round((a / b) * 100);

/* ═══════════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════════ */
export default function WeaveCROCockpit() {
  const [tab, setTab] = useState(0);
  const [detail, setDetail] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([{ role: "ai", text: "Hi David. I'm your CRO strategic advisor. Ask me about revenue, ARR, churn, retention, pipeline, forecast, funnel, expansion, competitors, product attach, or any of your VPs — Rachel (SDR), Taylor (AE), James (CS)." }]);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  const handleChat = useCallback(() => {
    if (!chatInput.trim()) return;
    const q = chatInput.toLowerCase().trim();
    setChatMessages(p => [...p, { role: "user", text: chatInput }]);
    setChatInput("");
    let reply = "I can help with revenue, ARR, churn, retention, NRR, pipeline, forecast, funnel, expansion, at-risk accounts, Podium/competitors, product attach rates, or your VPs (Rachel, Taylor, James). What would you like to dig into?";
    if (q.includes("revenue") || q.includes("overview") || q.includes("summary")) reply = CHAT.revenue;
    else if (q.includes("arr") || q.includes("segment")) reply = CHAT.arr;
    else if (q.includes("churn")) reply = CHAT.churn;
    else if (q.includes("retention") || q.includes("nrr")) reply = CHAT.retention;
    else if (q.includes("pipeline") || q.includes("coverage")) reply = CHAT.pipeline;
    else if (q.includes("forecast") || q.includes("commit") || q.includes("landing")) reply = CHAT.forecast;
    else if (q.includes("sdr") || q.includes("top of funnel") || q.includes("mql") || q.includes("sql")) reply = CHAT.sdr;
    else if (q.includes("ae") || q.includes("new biz") || q.includes("new business") || q.includes("win rate")) reply = CHAT.ae;
    else if (q.includes("cs") || q.includes("customer success") || q.includes("renewal")) reply = CHAT.cs;
    else if (q.includes("rachel")) reply = CHAT.rachel;
    else if (q.includes("taylor")) reply = CHAT.taylor;
    else if (q.includes("james")) reply = CHAT.james;
    else if (q.includes("funnel") || q.includes("conversion")) reply = CHAT.funnel;
    else if (q.includes("expan") || q.includes("upsell") || q.includes("cross-sell")) reply = CHAT.expansion;
    else if (q.includes("risk") || q.includes("at-risk") || q.includes("health")) reply = CHAT.atrisk;
    else if (q.includes("podium") || q.includes("competitor") || q.includes("birdeye") || q.includes("demandforce")) reply = CHAT.podium;
    else if (q.includes("product") || q.includes("attach") || q.includes("payment") || q.includes("receptionist")) reply = CHAT.product;
    setTimeout(() => setChatMessages(p => [...p, { role: "ai", text: reply }]), 400);
  }, [chatInput]);

  /* ── Colors ─────────────────────────────────────────────────────── */
  const C = { bg: "#F8F9FB", card: "#FFFFFF", border: "#E5E7EB", primary: "#0F172A", primaryBlue: "#3B82F6", primaryLight: "#EFF6FF", accent: "#10B981", accentLight: "#ECFDF5", warn: "#F59E0B", warnLight: "#FFFBEB", danger: "#EF4444", dangerLight: "#FEF2F2", text: "#111827", textSecondary: "#6B7280", purple: "#8B5CF6", purpleLight: "#F3F0FF" };
  const statusColor = s => s === "green" ? C.accent : s === "yellow" ? C.warn : C.danger;
  const riskColor = r => r === "low" ? C.accent : r === "medium" ? C.warn : C.danger;
  const signalColors = { risk: { bg: "#FCEBEB", color: "#A32D2D" }, momentum: { bg: "#E1F5EE", color: "#0F6E56" }, competitive: { bg: "#EEEDFE", color: "#534AB7" } };

  /* ── Render Detail Panel ────────────────────────────────────────── */
  const renderDetail = () => {
    if (!detail) return null;
    const { type, data } = detail;

    if (type === "vp") {
      const v = data;
      return (
        <div style={{ padding: 24 }}>
          <button style={{ float: "right", background: "none", border: "none", fontSize: 20, cursor: "pointer", color: C.textSecondary }} onClick={() => setDetail(null)}>&times;</button>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: v.lightColor, color: v.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15 }}>{v.initials}</div>
            <div><div style={{ fontSize: 17, fontWeight: 700 }}>{v.name}</div><div style={{ fontSize: 13, color: C.textSecondary }}>{v.title}</div></div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", marginBottom: 8 }}>KPIs vs Targets</div>
            {v.kpis.map((k, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < v.kpis.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <span style={{ fontSize: 13 }}>{k.label}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{k.value}</span>
                  <span style={{ fontSize: 11, color: C.textSecondary }}>/ {k.target}</span>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor(k.status) }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", marginBottom: 8 }}>Key Risks</div>
            {v.risks.map((r, i) => (
              <div key={i} style={{ padding: "8px 12px", borderRadius: 8, background: C.dangerLight, fontSize: 13, lineHeight: 1.5, marginBottom: 6 }}>{r}</div>
            ))}
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", marginBottom: 8 }}>Opportunities</div>
            {v.opportunities.map((o, i) => (
              <div key={i} style={{ padding: "8px 12px", borderRadius: 8, background: C.accentLight, fontSize: 13, lineHeight: 1.5, marginBottom: 6 }}>{o}</div>
            ))}
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", marginBottom: 8 }}>Suggested CRO Actions</div>
            {v.actions.map((a, i) => (
              <div key={i} style={{ padding: "8px 12px", borderRadius: 8, background: C.primaryLight, border: `1px solid ${C.primaryBlue}33`, fontSize: 13, lineHeight: 1.5, marginBottom: 6 }}>{a}</div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  /* ── Funnel Visualization ───────────────────────────────────────── */
  const renderFunnel = () => {
    const stages = [
      { label: "MQLs", value: 1840, color: "#8B5CF6" },
      { label: "SQLs", value: 626, color: "#6366F1" },
      { label: "Opportunities", value: 312, color: "#3B82F6" },
      { label: "Proposals", value: 218, color: "#0EA5E9" },
      { label: "Closed Won", value: 88, color: "#10B981" },
    ];
    const max = stages[0].value;
    return (
      <div style={{ marginBottom: 24 }}>
        {stages.map((s, i) => {
          const widthPct = Math.max((s.value / max) * 100, 15);
          const conv = i > 0 ? `${Math.round((s.value / stages[i - 1].value) * 100)}%` : null;
          return (
            <div key={s.label} style={{ marginBottom: 4, position: "relative" }}>
              {conv && <div style={{ position: "absolute", left: -40, top: -10, fontSize: 10, color: C.textSecondary, width: 36, textAlign: "right" }}>{conv}</div>}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 100, fontSize: 12, color: C.textSecondary, textAlign: "right", flexShrink: 0 }}>{s.label}</div>
                <div style={{ width: `${widthPct}%`, height: 36, borderRadius: 6, background: s.color, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 600, fontSize: 13, transition: "width 0.4s", minWidth: 60 }}>{s.value.toLocaleString()}</div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  /* ── Analytics View ─────────────────────────────────────────────── */
  const renderAnalytics = () => {
    const waterfall = [
      { label: "Starting ARR", value: 42800000, color: C.primaryBlue, display: "$42.8M" },
      { label: "+ New Business", value: 3400000, color: C.accent, display: "+$3.4M" },
      { label: "+ Expansion", value: 1100000, color: "#8B5CF6", display: "+$1.1M" },
      { label: "- Churn", value: -3950000, color: C.danger, display: "-$3.95M" },
      { label: "= Ending ARR", value: 48200000, color: C.primary, display: "$48.2M" },
    ];
    const maxW = Math.max(...waterfall.map(w => Math.abs(w.value)));
    const funnelConv = [
      { label: "MQL → SQL", rate: 34, target: 30, color: "#8B5CF6" },
      { label: "SQL → Opp", rate: 50, target: 50, color: "#6366F1" },
      { label: "Opp → Proposal", rate: 70, target: 65, color: "#3B82F6" },
      { label: "Proposal → Close", rate: 28, target: 30, color: "#10B981" },
    ];
    const churnReasons = [
      { reason: "Price sensitivity", pct: 32, color: C.danger },
      { reason: "Low adoption", pct: 28, color: C.warn },
      { reason: "Competitor switch", pct: 22, color: "#8B5CF6" },
      { reason: "Business closure", pct: 18, color: C.textSecondary },
    ];
    const revMix = [
      { label: "Existing (Renew)", value: 43350000, pct: 90, color: C.primaryBlue },
      { label: "New Business", value: 3400000, pct: 7, color: C.accent },
      { label: "Expansion", value: 1100000, pct: 2.3, color: "#8B5CF6" },
    ];

    const cardStyle = { padding: 20, borderRadius: 10, border: `1px solid ${C.border}`, background: C.card };
    const titleStyle = { fontSize: 14, fontWeight: 600, marginBottom: 16 };
    const barRow = { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 };
    const barLabel = { width: 110, fontSize: 12, color: C.textSecondary, textAlign: "right", flexShrink: 0 };
    const barTrack = { flex: 1, height: 22, borderRadius: 4, background: C.bg, overflow: "hidden" };

    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={cardStyle}>
          <div style={titleStyle}>Revenue Waterfall (Q1 YTD)</div>
          {waterfall.map(w => (
            <div key={w.label} style={barRow}>
              <div style={barLabel}>{w.label}</div>
              <div style={barTrack}><div style={{ height: "100%", borderRadius: 4, background: w.color, width: `${(Math.abs(w.value) / maxW) * 100}%`, transition: "width 0.4s" }} /></div>
              <div style={{ width: 60, fontSize: 12, fontWeight: 600 }}>{w.display}</div>
            </div>
          ))}
        </div>
        <div style={cardStyle}>
          <div style={titleStyle}>Funnel Conversion Rates</div>
          {funnelConv.map(f => (
            <div key={f.label} style={barRow}>
              <div style={barLabel}>{f.label}</div>
              <div style={barTrack}><div style={{ height: "100%", borderRadius: 4, background: f.color, width: `${f.rate}%` }} /></div>
              <div style={{ width: 70, fontSize: 12 }}><span style={{ fontWeight: 600 }}>{f.rate}%</span> <span style={{ color: C.textSecondary }}>/ {f.target}%</span></div>
            </div>
          ))}
        </div>
        <div style={cardStyle}>
          <div style={titleStyle}>Churn Reasons (Q1)</div>
          {churnReasons.map(c => (
            <div key={c.reason} style={barRow}>
              <div style={barLabel}>{c.reason}</div>
              <div style={barTrack}><div style={{ height: "100%", borderRadius: 4, background: c.color, width: `${c.pct}%` }} /></div>
              <div style={{ width: 40, fontSize: 12, fontWeight: 600 }}>{c.pct}%</div>
            </div>
          ))}
        </div>
        <div style={cardStyle}>
          <div style={titleStyle}>Revenue Mix (ARR)</div>
          {revMix.map(r => (
            <div key={r.label} style={barRow}>
              <div style={barLabel}>{r.label}</div>
              <div style={barTrack}><div style={{ height: "100%", borderRadius: 4, background: r.color, width: `${r.pct}%` }} /></div>
              <div style={{ width: 60, fontSize: 12, fontWeight: 600 }}>{fmt(r.value)}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  /* ── Tab Content ────────────────────────────────────────────────── */
  const renderTab = () => {
    if (showAnalytics) return renderAnalytics();

    /* Tab 0: Revenue Overview */
    if (tab === 0) return (
      <div>
        {/* VP Cards */}
        <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>Direct Reports</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
          {VPS.map(v => (
            <div key={v.id} style={{ padding: "18px 20px", borderRadius: 12, border: `1px solid ${C.border}`, borderTop: `4px solid ${v.color}`, background: C.card, cursor: "pointer", transition: "box-shadow 0.15s" }} onClick={() => setDetail({ type: "vp", data: v })} onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)"} onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: v.lightColor, color: v.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>{v.initials}</div>
                <div><div style={{ fontSize: 14, fontWeight: 600 }}>{v.name}</div><div style={{ fontSize: 12, color: C.textSecondary }}>{v.title}</div></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {v.kpis.slice(0, 4).map((k, i) => (
                  <div key={i} style={{ padding: "6px 8px", borderRadius: 6, background: C.bg }}>
                    <div style={{ fontSize: 10, color: C.textSecondary, textTransform: "uppercase" }}>{k.label}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ fontSize: 14, fontWeight: 600 }}>{k.value}</span><span style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor(k.status) }} /></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        {/* Funnel */}
        <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>Full Funnel — Q1</div>
        <div style={{ padding: 20, borderRadius: 12, border: `1px solid ${C.border}`, background: C.card, marginBottom: 28, paddingLeft: 60 }}>
          {renderFunnel()}
        </div>
        {/* Key Metrics Grid */}
        <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>Revenue Health Indicators</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[
            { label: "Dental NRR", value: "116%", sub: "60% of ARR", color: C.accent },
            { label: "Optometry NRR", value: "110%", sub: "22% of ARR", color: C.primaryBlue },
            { label: "Veterinary NRR", value: "98%", sub: "9% of ARR — shrinking", color: C.danger },
            { label: "Specialty NRR", value: "108%", sub: "9% of ARR", color: C.warn },
            { label: "Payments Attach", value: "22%", sub: "2,100 accounts w/o", color: C.warn },
            { label: "AI Recept. Attach", value: "18%", sub: "Fastest growing +8%", color: "#8B5CF6" },
            { label: "Avg Products/Acct", value: "3.2", sub: "5+ = 4% churn", color: C.primaryBlue },
            { label: "Customer Count", value: "5,430", sub: "+14% YoY", color: C.accent },
          ].map((m, i) => (
            <div key={i} style={{ padding: "14px 16px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.card }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{m.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: m.color, marginTop: 4 }}>{m.value}</div>
              <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 2 }}>{m.sub}</div>
            </div>
          ))}
        </div>
      </div>
    );

    /* Tab 1: Top of Funnel (SDR) */
    if (tab === 1) {
      const vp = VPS[0];
      return (
        <div>
          <div style={{ padding: "16px 20px", borderRadius: 12, border: `1px solid ${C.border}`, borderLeft: `4px solid ${vp.color}`, background: C.card, marginBottom: 20, cursor: "pointer" }} onClick={() => setDetail({ type: "vp", data: vp })}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: vp.lightColor, color: vp.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>{vp.initials}</div>
                <div><span style={{ fontSize: 15, fontWeight: 600 }}>{vp.name}</span><span style={{ fontSize: 13, color: C.textSecondary, marginLeft: 8 }}>{vp.title}</span></div>
              </div>
              <span style={{ fontSize: 12, color: C.primaryBlue, fontWeight: 500 }}>View full scorecard →</span>
            </div>
          </div>
          {/* SDR Summary Metrics */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
            {[
              { label: "MQLs", value: "1,840", sub: "84% of 2,200 target", status: "yellow" },
              { label: "SQL Conversion", value: "34%", sub: "vs 30% target", status: "green" },
              { label: "Meetings Booked", value: "412", sub: "82% of 500 target", status: "yellow" },
              { label: "Avg Response Time", value: "4.2 min", sub: "vs <5 min target", status: "green" },
            ].map((m, i) => (
              <div key={i} style={{ padding: "14px 16px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.card }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{m.label}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}><span style={{ fontSize: 20, fontWeight: 700 }}>{m.value}</span><span style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor(m.status) }} /></div>
                <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 2 }}>{m.sub}</div>
              </div>
            ))}
          </div>
          {/* Channel Performance */}
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>Channel Performance</div>
          <div style={{ padding: 20, borderRadius: 12, border: `1px solid ${C.border}`, background: C.card, marginBottom: 24 }}>
            {[
              { channel: "Inbound — Website", mqls: 520, conv: "38%", color: "#3B82F6" },
              { channel: "Outbound — SDR", mqls: 480, conv: "32%", color: "#8B5CF6" },
              { channel: "Webinars (AI Recept.)", mqls: 340, conv: "42%", color: "#10B981" },
              { channel: "Events / Trade Shows", mqls: 280, conv: "28%", color: "#F59E0B" },
              { channel: "Content / SEO", mqls: 220, conv: "36%", color: "#EC4899" },
            ].map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: i < 4 ? `1px solid ${C.border}` : "none" }}>
                <div style={{ width: 180, fontSize: 13 }}>{c.channel}</div>
                <div style={{ flex: 1, height: 20, borderRadius: 4, background: C.bg, overflow: "hidden" }}><div style={{ height: "100%", borderRadius: 4, background: c.color, width: `${(c.mqls / 520) * 100}%` }} /></div>
                <div style={{ width: 60, fontSize: 12, fontWeight: 600 }}>{c.mqls} MQLs</div>
                <div style={{ width: 50, fontSize: 12, color: C.textSecondary }}>{c.conv}</div>
              </div>
            ))}
          </div>
          {/* SDR Team */}
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>SDR Team</div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>{["SDR", "Meetings", "Quota", "Attainment", "SQL Rate", "Status", "Ramp"].map(h => <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", borderBottom: `1px solid ${C.border}` }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {SDRS.map((s, i) => (
                <tr key={i} style={{ background: i % 2 ? C.bg : C.card }}>
                  <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 500 }}>{s.name}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 600 }}>{s.meetings}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13, color: C.textSecondary }}>{s.quota}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 60, height: 6, borderRadius: 3, background: C.border }}><div style={{ height: 6, borderRadius: 3, background: statusColor(s.status), width: `${Math.min((s.meetings / s.quota) * 100, 100)}%` }} /></div>
                      <span style={{ fontSize: 12 }}>{Math.round((s.meetings / s.quota) * 100)}%</span>
                    </div>
                  </td>
                  <td style={{ padding: "10px 12px", fontSize: 13 }}>{s.sqlRate}%</td>
                  <td style={{ padding: "10px 12px" }}><span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, background: s.status === "green" ? C.accentLight : s.status === "yellow" ? C.warnLight : C.dangerLight, color: statusColor(s.status) }}>{s.status === "green" ? "On Track" : s.status === "yellow" ? "At Risk" : "Behind"}</span></td>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: C.textSecondary }}>{s.ramp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    /* Tab 2: Pipeline & New Business (AE) */
    if (tab === 2) {
      const vp = VPS[1];
      return (
        <div>
          <div style={{ padding: "16px 20px", borderRadius: 12, border: `1px solid ${C.border}`, borderLeft: `4px solid ${vp.color}`, background: C.card, marginBottom: 20, cursor: "pointer" }} onClick={() => setDetail({ type: "vp", data: vp })}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: vp.lightColor, color: vp.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>{vp.initials}</div>
                <div><span style={{ fontSize: 15, fontWeight: 600 }}>{vp.name}</span><span style={{ fontSize: 13, color: C.textSecondary, marginLeft: 8 }}>{vp.title}</span></div>
              </div>
              <span style={{ fontSize: 12, color: C.primaryBlue, fontWeight: 500 }}>View full scorecard →</span>
            </div>
          </div>
          {/* Pipeline Metrics */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
            {[
              { label: "Pipeline Value", value: "$14.8M", sub: "3.1x coverage", status: "green" },
              { label: "Weighted Forecast", value: "$4.2M", sub: "vs $4.8M target", status: "yellow" },
              { label: "Win Rate", value: "28%", sub: "vs 31% last Q", status: "yellow" },
              { label: "Deal Velocity", value: "38 days", sub: "vs 35 day target", status: "yellow" },
            ].map((m, i) => (
              <div key={i} style={{ padding: "14px 16px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.card }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{m.label}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}><span style={{ fontSize: 20, fontWeight: 700 }}>{m.value}</span><span style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor(m.status) }} /></div>
                <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 2 }}>{m.sub}</div>
              </div>
            ))}
          </div>
          {/* AE Team */}
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>AE Team — Quota Attainment</div>
          <div style={{ marginBottom: 24 }}>
            {AES.map((a, i) => (
              <div key={i} style={{ padding: "14px 18px", borderRadius: 10, border: `1px solid ${C.border}`, borderLeft: `4px solid ${statusColor(a.status)}`, background: C.card, marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{a.name}</span>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, background: a.status === "green" ? C.accentLight : a.status === "yellow" ? C.warnLight : C.dangerLight, color: statusColor(a.status) }}>{a.status === "green" ? "On Track" : a.status === "yellow" ? "At Risk" : "Behind"}</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, fontSize: 12 }}>
                  <div><div style={{ color: C.textSecondary, fontSize: 10, textTransform: "uppercase" }}>Closed</div><div style={{ fontWeight: 600 }}>{fmt(a.closed)}</div></div>
                  <div><div style={{ color: C.textSecondary, fontSize: 10, textTransform: "uppercase" }}>Quota</div><div style={{ fontWeight: 600 }}>{fmt(a.quota)}</div></div>
                  <div><div style={{ color: C.textSecondary, fontSize: 10, textTransform: "uppercase" }}>Coverage</div><div style={{ fontWeight: 600 }}>{a.coverage}x</div></div>
                  <div><div style={{ color: C.textSecondary, fontSize: 10, textTransform: "uppercase" }}>Win Rate</div><div style={{ fontWeight: 600 }}>{a.winRate}%</div></div>
                  <div><div style={{ color: C.textSecondary, fontSize: 10, textTransform: "uppercase" }}>Commit</div><div style={{ fontWeight: 600 }}>{fmt(a.commit)}</div></div>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: C.border, marginTop: 10 }}><div style={{ height: 6, borderRadius: 3, background: statusColor(a.status), width: `${pct(a.closed, a.quota)}%` }} /></div>
                <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 4, textAlign: "right" }}>{pct(a.closed, a.quota)}% attainment</div>
              </div>
            ))}
          </div>
          {/* Top Deals */}
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>Top 10 Deals</div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>{["Practice", "Type", "Rep", "Stage", "ARR", "Close", "Prob", "Signal"].map(h => <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", borderBottom: `1px solid ${C.border}` }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {TOP_DEALS.map((d, i) => {
                const sc = signalColors[d.signal] || signalColors.risk;
                return (
                  <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 500 }}>{d.practice}</td>
                    <td style={{ padding: "10px 12px", fontSize: 12, color: C.textSecondary }}>{d.type}</td>
                    <td style={{ padding: "10px 12px", fontSize: 13 }}>{d.rep.split(" ")[0]}</td>
                    <td style={{ padding: "10px 12px" }}><span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 500, background: d.stage === "Negotiation" ? C.accentLight : d.stage === "Proposal" ? C.primaryLight : d.stage === "Demo" ? C.warnLight : C.bg, color: d.stage === "Negotiation" ? C.accent : d.stage === "Proposal" ? C.primaryBlue : d.stage === "Demo" ? C.warn : C.textSecondary }}>{d.stage}</span></td>
                    <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 600 }}>{fmt(d.amount)}</td>
                    <td style={{ padding: "10px 12px", fontSize: 13 }}>{d.close}</td>
                    <td style={{ padding: "10px 12px", fontSize: 13 }}>{d.prob}%</td>
                    <td style={{ padding: "10px 12px" }}><span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 500, background: sc.bg, color: sc.color }}>{d.signalText}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
    }

    /* Tab 3: Renewals & Churn (CS) */
    if (tab === 3) {
      const vp = VPS[2];
      return (
        <div>
          <div style={{ padding: "16px 20px", borderRadius: 12, border: `1px solid ${C.border}`, borderLeft: `4px solid ${vp.color}`, background: C.card, marginBottom: 20, cursor: "pointer" }} onClick={() => setDetail({ type: "vp", data: vp })}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: vp.lightColor, color: vp.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>{vp.initials}</div>
                <div><span style={{ fontSize: 15, fontWeight: 600 }}>{vp.name}</span><span style={{ fontSize: 13, color: C.textSecondary, marginLeft: 8 }}>{vp.title}</span></div>
              </div>
              <span style={{ fontSize: 12, color: C.primaryBlue, fontWeight: 500 }}>View full scorecard →</span>
            </div>
          </div>
          {/* CS Metrics */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
            {[
              { label: "Gross Churn", value: "8.2%", sub: "vs 10% budget", status: "green" },
              { label: "Net Revenue Retention", value: "112%", sub: "vs 108% target", status: "green" },
              { label: "Logo Retention", value: "91%", sub: "vs 90% target", status: "green" },
              { label: "Expansion Revenue", value: "$1.1M", sub: "vs $1.6M target (69%)", status: "yellow" },
            ].map((m, i) => (
              <div key={i} style={{ padding: "14px 16px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.card }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{m.label}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}><span style={{ fontSize: 20, fontWeight: 700 }}>{m.value}</span><span style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor(m.status) }} /></div>
                <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 2 }}>{m.sub}</div>
              </div>
            ))}
          </div>
          {/* At-Risk Accounts */}
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>At-Risk Accounts (Health &lt; 50)</div>
          <div style={{ marginBottom: 24 }}>
            {AT_RISK_ACCOUNTS.map((a, i) => (
              <div key={i} style={{ padding: "14px 18px", borderRadius: 10, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.danger}`, background: C.card, marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <div><span style={{ fontSize: 14, fontWeight: 600 }}>{a.account}</span><span style={{ fontSize: 12, color: C.textSecondary, marginLeft: 8 }}>{fmt(a.arr)} ARR</span></div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 12, color: C.textSecondary }}>Health:</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: C.danger }}>{a.health}</span>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.5, marginBottom: 4 }}>{a.reason}</div>
                <div style={{ fontSize: 12, color: C.textSecondary }}>CSM: {a.csm}</div>
              </div>
            ))}
          </div>
          {/* CSM Team */}
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>CS Team</div>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 24 }}>
            <thead>
              <tr>{["CSM", "Accounts", "ARR", "NRR", "Avg Health", "At-Risk", "Status"].map(h => <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", borderBottom: `1px solid ${C.border}` }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {CSMS.map((c, i) => (
                <tr key={i} style={{ background: i % 2 ? C.bg : C.card }}>
                  <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 500 }}>{c.name}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13 }}>{c.accounts}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 600 }}>{fmt(c.arr)}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 600, color: c.nrr >= 110 ? C.accent : c.nrr >= 105 ? C.warn : C.danger }}>{c.nrr}%</td>
                  <td style={{ padding: "10px 12px", fontSize: 13 }}>{c.healthAvg}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 600, color: c.atRisk >= 4 ? C.danger : c.atRisk >= 3 ? C.warn : C.textSecondary }}>{c.atRisk}</td>
                  <td style={{ padding: "10px 12px" }}><span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, background: c.status === "green" ? C.accentLight : C.warnLight, color: statusColor(c.status) }}>{c.status === "green" ? "On Track" : "At Risk"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Upcoming Renewals */}
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>Upcoming Renewals (Next 90 Days)</div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>{["Account", "Type", "ARR", "Renewal", "Health", "Risk", "CSM"].map(h => <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", borderBottom: `1px solid ${C.border}` }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {RENEWALS.map((r, i) => (
                <tr key={i} style={{ background: i % 2 ? C.bg : C.card }}>
                  <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 500 }}>{r.account}</td>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: C.textSecondary }}>{r.type}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 600 }}>{fmt(r.arr)}</td>
                  <td style={{ padding: "10px 12px", fontSize: 13 }}>{r.renewal}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 40, height: 6, borderRadius: 3, background: C.border }}><div style={{ height: 6, borderRadius: 3, background: r.health >= 70 ? C.accent : r.health >= 50 ? C.warn : C.danger, width: `${r.health}%` }} /></div>
                      <span style={{ fontSize: 12 }}>{r.health}</span>
                    </div>
                  </td>
                  <td style={{ padding: "10px 12px" }}><span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, background: r.risk === "low" ? C.accentLight : r.risk === "medium" ? C.warnLight : C.dangerLight, color: riskColor(r.risk) }}>{r.risk.toUpperCase()}</span></td>
                  <td style={{ padding: "10px 12px", fontSize: 12 }}>{r.csm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return null;
  };

  /* ═══════════════════════════════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════════════════════════════ */
  const attPct = pct(METRICS.newBizClosed, METRICS.newBizQuota);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", background: C.bg, color: C.text, fontSize: 14 }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${C.primary} 0%, #1E293B 100%)`, color: "#fff", padding: "20px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 17 }}>{CRO.initials}</div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{CRO.name} — CRO Cockpit</div>
            <div style={{ fontSize: 13, opacity: 0.85 }}>{CRO.title} &middot; {CRO.quarter} &middot; {CRO.week}</div>
          </div>
        </div>
        <button style={{ padding: "8px 18px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.3)", background: showAnalytics ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 500 }} onClick={() => setShowAnalytics(v => !v)}>{showAnalytics ? "Close Analytics" : "Analytics"}</button>
      </div>

      {/* Metrics Strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14, padding: "18px 32px", background: C.card, borderBottom: `1px solid ${C.border}` }}>
        <div style={{ padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.bg }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Total ARR</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{fmt(METRICS.totalARR)}</div>
          <div style={{ fontSize: 12, color: C.accent }}>+{METRICS.arrGrowth}% YoY</div>
        </div>
        <div style={{ padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.bg }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Net Revenue Retention</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: C.accent }}>{METRICS.nrr}%</div>
          <div style={{ fontSize: 12, color: C.textSecondary }}>vs {METRICS.nrrTarget}% target</div>
        </div>
        <div style={{ padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.bg }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>New Biz Pipeline</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{fmt(METRICS.newBizPipeline)}</div>
          <div style={{ fontSize: 12, color: C.textSecondary }}>{METRICS.pipelineCoverage}x coverage</div>
        </div>
        <div style={{ padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.bg }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Gross Churn</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: C.accent }}>{METRICS.grossChurn}%</div>
          <div style={{ fontSize: 12, color: C.textSecondary }}>vs {METRICS.churnBudget}% budget</div>
        </div>
        <div style={{ padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.bg }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Q1 New Biz</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{fmt(METRICS.newBizClosed)}</div>
          <div style={{ fontSize: 12, color: C.textSecondary }}>{attPct}% of {fmt(METRICS.newBizQuota)}</div>
          <div style={{ height: 5, borderRadius: 3, background: C.border, marginTop: 6 }}><div style={{ height: 5, borderRadius: 3, background: attPct >= 75 ? C.accent : attPct >= 50 ? C.warn : C.danger, width: `${attPct}%` }} /></div>
        </div>
        <div style={{ padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.bg }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Q1 Expansion</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{fmt(METRICS.expansionClosed)}</div>
          <div style={{ fontSize: 12, color: C.textSecondary }}>{pct(METRICS.expansionClosed, METRICS.expansionTarget)}% of {fmt(METRICS.expansionTarget)}</div>
          <div style={{ height: 5, borderRadius: 3, background: C.border, marginTop: 6 }}><div style={{ height: 5, borderRadius: 3, background: pct(METRICS.expansionClosed, METRICS.expansionTarget) >= 75 ? C.accent : C.warn, width: `${pct(METRICS.expansionClosed, METRICS.expansionTarget)}%` }} /></div>
        </div>
      </div>

      {/* Body: Main + Chat Side Panel */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Main content area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${C.border}`, background: C.card, padding: "0 32px" }}>
            {TABS.map((t, i) => (
              <div key={t} style={{ padding: "14px 20px", cursor: "pointer", fontWeight: tab === i && !showAnalytics ? 600 : 400, color: tab === i && !showAnalytics ? C.primaryBlue : C.textSecondary, borderBottom: tab === i && !showAnalytics ? `2px solid ${C.primaryBlue}` : "2px solid transparent", fontSize: 14, transition: "all 0.15s" }} onClick={() => { setTab(i); setShowAnalytics(false); setDetail(null); }}>{t}</div>
            ))}
          </div>
          {/* Tab Content + Detail Panel */}
          <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
            <div style={{ flex: 1, overflow: "auto", padding: "24px 32px" }}>
              {renderTab()}
            </div>
            {detail && (
              <div style={{ width: 400, borderLeft: `1px solid ${C.border}`, background: C.card, overflow: "auto", flexShrink: 0 }}>
                {renderDetail()}
              </div>
            )}
          </div>
        </div>

        {/* Persistent Chat Side Panel */}
        <div style={{ width: 340, borderLeft: `1px solid ${C.border}`, background: C.card, display: "flex", flexDirection: "column", flexShrink: 0 }}>
          <div style={{ padding: "16px 20px", background: C.primary, color: "#fff", fontWeight: 600, fontSize: 14 }}>Claude — CRO Strategic Advisor</div>
          <div style={{ flex: 1, overflow: "auto", padding: "16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            {chatMessages.map((m, i) => (
              <div key={i} style={{ padding: "10px 14px", borderRadius: 12, maxWidth: "92%", fontSize: 13, lineHeight: 1.55, alignSelf: m.role === "user" ? "flex-end" : "flex-start", background: m.role === "user" ? C.primaryBlue : C.bg, color: m.role === "user" ? "#fff" : C.text, whiteSpace: "pre-wrap" }}>
                {m.role === "ai" ? m.text.split("\n").map((line, j) => <span key={j}>{line.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\|(.*?)\|/g, "$1")}<br /></span>) : m.text}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderTop: `1px solid ${C.border}` }}>
            <input style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 13, outline: "none" }} value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChat()} placeholder="Ask about revenue, VPs, churn..." />
            <button style={{ padding: "8px 14px", borderRadius: 8, background: C.primaryBlue, color: "#fff", border: "none", cursor: "pointer", fontWeight: 600, fontSize: 13 }} onClick={handleChat}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}
