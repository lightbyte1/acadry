/**
 * Sample data that mirrors the Figma design.
 *
 * Every export here is the shape a real query should return. Replace each one
 * with a hook (e.g. `useTenantOverviewStats(tenantSlug, range)`) and keep the
 * components untouched.
 */

// ── Date range ───────────────────────────────────────────

export type RangeValue = "7" | "30" | "90";

export const RANGE_OPTIONS: { value: RangeValue; label: string }[] = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

// ── KPI cards ────────────────────────────────────────────

export type Kpi = {
  key: string;
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down";
  spark: number[];
};

export const KPIS: Kpi[] = [
  {
    key: "revenue",
    label: "Revenue",
    value: "EGP 48,320",
    delta: "12.4%",
    trend: "up",
    spark: [31, 34, 33, 38, 36, 42, 40, 47, 45, 52, 55, 60],
  },
  {
    key: "active-students",
    label: "Active students",
    value: "1,284",
    delta: "8.1%",
    trend: "up",
    spark: [40, 41, 44, 43, 47, 49, 48, 52, 55, 54, 58, 61],
  },
  {
    key: "enrollments",
    label: "New enrollments",
    value: "312",
    delta: "5.2%",
    trend: "up",
    spark: [22, 30, 24, 33, 28, 31, 36, 29, 38, 35, 40, 39],
  },
  {
    key: "completion",
    label: "Completion rate",
    value: "64%",
    delta: "2.1%",
    trend: "down",
    spark: [70, 68, 69, 66, 67, 65, 66, 64, 65, 63, 64, 62],
  },
];

// ── Main chart ───────────────────────────────────────────

export type MetricKey = "revenue" | "enrollments" | "students";
export type SeriesPoint = { label: string; current: number; previous: number };

const DAY = 86_400_000;
const END = Date.UTC(2026, 10, 27); // fixed anchor keeps SSR and client identical
const dateLabel = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function buildSeries(
  fn: (i: number) => number,
  previousFactor: number,
  length = 30
): SeriesPoint[] {
  return Array.from({ length }, (_, i) => {
    const current = fn(i);
    return {
      label: dateLabel.format(new Date(END - (length - 1 - i) * DAY)),
      current,
      previous: Math.round(
        current * previousFactor * (1 + 0.06 * Math.sin(i * 1.3))
      ),
    };
  });
}

export const SERIES: Record<MetricKey, SeriesPoint[]> = {
  revenue: buildSeries(
    (i) =>
      Math.round(
        1200 + 28 * i + 380 * Math.sin(i * 0.9) + (i % 7 === 5 ? 300 : 0)
      ),
    0.82
  ),
  enrollments: buildSeries(
    (i) =>
      Math.max(
        2,
        Math.round(
          7 + 0.2 * i + 3 * Math.sin(i * 0.9 + 0.5) + (i % 7 === 5 ? 3 : 0)
        )
      ),
    0.85
  ),
  students: buildSeries(
    (i) => Math.round(1005 + 9.8 * i + 15 * Math.sin(i * 0.7)),
    0.9
  ),
};

export const METRICS: Record<
  MetricKey,
  { label: string; total: string; delta: string; format: (n: number) => string }
> = {
  revenue: {
    label: "Revenue",
    total: "EGP 48,320",
    delta: "12.4%",
    format: (n) => `EGP ${n.toLocaleString("en-US")}`,
  },
  enrollments: {
    label: "Enrollments",
    total: "312",
    delta: "5.2%",
    format: (n) => n.toLocaleString("en-US"),
  },
  students: {
    label: "Active students",
    total: "1,284",
    delta: "8.1%",
    format: (n) => n.toLocaleString("en-US"),
  },
};

// ── Sales funnel ─────────────────────────────────────────

export const FUNNEL = [
  { label: "Site visitors", value: 18420 },
  { label: "Course page views", value: 6310 },
  { label: "Checkout started", value: 1020 },
  { label: "Enrolled", value: 312 },
];

// ── Top courses ──────────────────────────────────────────

export type TopCourse = {
  id: string;
  title: string;
  meta: string;
  students: number;
  revenue: number;
  completion: number;
};

export const TOP_COURSES: TopCourse[] = [
  {
    id: "1",
    title: "Calligraphy foundations",
    meta: "Beginner · 24 lessons",
    students: 486,
    revenue: 19440,
    completion: 72,
  },
  {
    id: "2",
    title: "Arabic Thuluth masterclass",
    meta: "Advanced · 18 lessons",
    students: 214,
    revenue: 13910,
    completion: 58,
  },
  {
    id: "3",
    title: "Brush lettering for beginners",
    meta: "Beginner · 12 lessons",
    students: 331,
    revenue: 9930,
    completion: 81,
  },
  {
    id: "4",
    title: "Pen and ink illustration",
    meta: "Intermediate · 16 lessons",
    students: 127,
    revenue: 5040,
    completion: 44,
  },
];

// ── Payment methods ──────────────────────────────────────

export const PAYMENT_METHODS = [
  {
    method: "cards",
    label: "Cards",
    amount: 22227,
    share: 46,
    fill: "var(--chart-1)",
  },
  {
    method: "fawry",
    label: "Fawry and InstaPay",
    amount: 18362,
    share: 38,
    fill: "var(--chart-2)",
  },
  {
    method: "wallets",
    label: "Mobile wallets",
    amount: 7731,
    share: 16,
    fill: "var(--chart-3)",
  },
];

export const TOTAL_ORDERS = 312;

// ── Next steps ───────────────────────────────────────────

export type NextStep = {
  id: string;
  title: string;
  description?: string;
  done: boolean;
  /** Path relative to the tenant base, e.g. "/website/domains". */
  href?: string;
  cta?: string;
};

export const NEXT_STEPS: NextStep[] = [
  { id: "course", title: "Create your first course", done: true },
  { id: "video", title: "Upload a lesson video", done: true },
  { id: "publish", title: "Publish a course", done: true },
  {
    id: "domain",
    title: "Connect a custom domain",
    description: "Use learn.yourname.com for your site",
    done: false,
    href: "/website/domains",
    cta: "Connect",
  },
  {
    id: "payments",
    title: "Add a payment method",
    description: "Required to accept student payments",
    done: false,
    href: "/settings",
    cta: "Add",
  },
];

// ── Plan usage ───────────────────────────────────────────

export const PLAN_NAME = "Growth plan";
export const PLAN_RENEWS = "Renews Dec 12";

export const USAGE = [
  {
    label: "Active students",
    used: 1284,
    limit: 2000,
    display: "1,284 of 2,000",
  },
  {
    label: "Video storage",
    used: 38.2,
    limit: 100,
    display: "38.2 GB of 100 GB",
  },
  { label: "Team seats", used: 3, limit: 5, display: "3 of 5" },
];

export const BANDWIDTH = "412 GB";

// ── Recent activity ──────────────────────────────────────

export type ActivityKind =
  | "enrollment"
  | "payment"
  | "review"
  | "video"
  | "completion";

export const ACTIVITY: {
  id: string;
  kind: ActivityKind;
  text: string;
  time: string;
}[] = [
  {
    id: "1",
    kind: "enrollment",
    text: "Nour Adel enrolled in Calligraphy foundations",
    time: "2 min ago",
  },
  {
    id: "2",
    kind: "payment",
    text: "Payment of EGP 480 received via Fawry",
    time: "18 min ago",
  },
  {
    id: "3",
    kind: "review",
    text: "New 5-star review on Brush lettering for beginners",
    time: "1 hr ago",
  },
  {
    id: "4",
    kind: "video",
    text: "A lesson video finished processing",
    time: "3 hr ago",
  },
  {
    id: "5",
    kind: "completion",
    text: "Mostafa Khaled completed Arabic Thuluth masterclass",
    time: "Yesterday",
  },
];
