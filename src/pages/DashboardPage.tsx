import FinancialPage from "./FinancialPage";
import "./pottal.css";
import Sidebar, { NavigationIcon } from "../components/layout/Sidebar";
import { NAVIGATION_ITEMS, PERSONAL_NAVIGATION_ITEMS, getVisibleNavigation, flattenNavigation } from "../config/navigation";
import { getLatestNotifications } from "../api/notificationService";
import type { NotificationDto } from "../types/notification";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getAssociations } from "../api/associationService";
import { getUsers, getMyProfile, getUserById } from "../api/userService";
import { getMembers } from "../api/memberService";
import { getCotisations } from "../api/cotisationService";
import { getUserAssociationRoles } from "../api/userAssociationRoleService";
import { getProjetsByFilters } from "../api/projetService";
import { useRole } from "../hooks/useRole";
import { useAuth } from "../context/AuthContext";
import { useWindowSize } from "../hooks/useWindowSize";
import type { ProjetDto } from "../types/projet";
import type { UserAssociationRoleDto } from "../types/userAssociationRole";
import {
  Chart,
  LineElement,
  PointElement,
  LineController,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
  Filler,
} from "chart.js";

Chart.register(
  LineElement,
  PointElement,
  LineController,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
  Filler
);


const ICON_PATHS: Record<string, string> = {"✦": "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z", "🏠": "M3 10l9-7 9 7v11h-6v-7H9v7H3Z", "🏛️": "M3 9l9-6 9 6H3M5 10v9m7-9v9m7-9v9M3 21h18", "👥": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8-8a4 4 0 0 1 0 8m5 10v-2a4 4 0 0 0-3-4", "👤": "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2", "🕐": "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-16v6l4 2", "💰": "M12 2v20m5-16H9a4 4 0 0 0 0 8h6a4 4 0 0 1 0 8H7", "💳": "M3 5h18v14H3Zm0 5h18m-14 5h4", "⚙️": "M12 3v3m0 12v3M3 12h3m12 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10", "📋": "M8 4H4v18h16V4h-4M8 2h8v5H8Zm0 10h8m-8 5h8", "📁": "M3 5h7l3 3h8v12H3Z", "🏢": "M5 22V3h14v19M9 7h1m4 0h1m-6 5h1m4 0h1m-6 5h1m4 0h1", "🛡️": "M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6Zm-4 10 3 3 5-6", "🔗": "M10 13l4-4m-6 7-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 1 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0", "📧": "M3 5h18v14H3Zm0 0 9 8 9-8", "🔑": "M8 14a6 6 0 1 1 6-6l8 8-4 4-2-2-2 2-3-3Z", "🔔": "M5 17h14l-2-4V8a5 5 0 0 0-10 0v5Zm5 3h4", "📄": "M5 2h9l5 5v15H5Zm9 0v6h5M8 13h8m-8 4h8", "ℹ️": "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-12v7m0-11v1", "⏻": "M12 2v10M6 5a9 9 0 1 0 12 0", "📅": "M3 5h18v16H3Zm0 5h18M7 2v6m10-6v6", "🔐": "M5 10h14v11H5Zm3 0V6a4 4 0 0 1 8 0v4", "🧾": "M5 3h14v18l-3-2-4 2-4-2-3 2Zm3 5h8m-8 5h8", "🎯": "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-5a5 5 0 1 0 0-10 5 5 0 0 0 0 10", "📂": "M3 5h7l3 3h8l-3 12H3Z"};
function IconLabel({ label }: { label: string }) {
  const key = Object.keys(ICON_PATHS).find(key => label.startsWith(key));
  return <>{key && <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}><path d={ICON_PATHS[key]} /></svg>}{key ? label.slice(key.length).trim() : label}</>;
}

const ALL_QUICK_ACTIONS = [
  { label: "✦ Pottal AI", path: "/ai", roles: ["SUPER_ADMIN", "ADMIN", "USER"] },
  { label: "Synthèse financière", path: "/finances", roles: ["SUPER_ADMIN", "ADMIN"] },
  { label: "🛡️ Assigner rôle", path: "/user-association-roles/new", roles: ["SUPER_ADMIN", "ADMIN"] },
  { label: "👥 Ajouter membre", path: "/members/new", roles: ["SUPER_ADMIN", "ADMIN"] },
  { label: "💰 Cotisation", path: "/cotisations/new", roles: ["SUPER_ADMIN", "ADMIN"] },
  { label: "📁 Nouveau projet", path: "/projets/new", roles: ["SUPER_ADMIN", "ADMIN"] },
  { label: "📧 Email", path: "/emails-envoyes/new", roles: ["SUPER_ADMIN", "ADMIN", "USER"] },
  { label: "👤 Utilisateur", path: "/users/new", roles: ["SUPER_ADMIN", "ADMIN"] },
  { label: "📄 Document", path: "/documents/new", roles: ["SUPER_ADMIN", "ADMIN"] },
];

const AI_SUGGESTIONS = [
  {
    label: "Analyser la situation financière",
    icon: "💰",
    prompt: "Analyse la situation financière de mon association.",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Identifier les cotisations impayées",
    icon: "💳",
    prompt: "Identifie les cotisations impayées de mon association.",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Analyser les budgets des projets",
    icon: "📁",
    prompt: "Analyse les budgets et les dépenses des projets.",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Préparer des rappels de cotisation",
    icon: "📧",
    prompt: "Aide-moi à préparer des rappels de cotisation.",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Consulter mes cotisations",
    icon: "💰",
    prompt: "Présente-moi la situation de mes cotisations.",
    roles: ["USER"],
  },
  {
    label: "Consulter mes statistiques",
    icon: "📋",
    prompt: "Présente-moi mes statistiques personnelles.",
    roles: ["USER"],
  },
  {
    label: "Consulter mon profil",
    icon: "👤",
    prompt: "Présente-moi les informations de mon profil.",
    roles: ["USER"],
  },
  {
    label: "Découvrir mon association",
    icon: "🏛️",
    prompt: "Présente-moi les informations de mon association.",
    roles: ["USER"],
  },
];

const AVATAR_COLORS = [
  { bg: "#eff6ff", color: "#1d4ed8" },
  { bg: "#f0fdf4", color: "#16a34a" },
  { bg: "#fffbeb", color: "#d97706" },
  { bg: "#f5f3ff", color: "#7c3aed" },
  { bg: "#fef2f2", color: "#dc2626" },
];

const ROLE_BADGES: Record<string, { label: string; bg: string; color: string }> = {
  SUPER_ADMIN: { label: "Super Admin", bg: "#7c3aed", color: "#fff" },
  ADMIN: { label: "Admin", bg: "#1d4ed8", color: "#fff" },
  USER: { label: "Utilisateur", bg: "#16a34a", color: "#fff" },
};

const STATUT_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  EN_ATTENTE: { bg: "#fef3c7", color: "#b45309", label: "En attente" },
  EN_COURS: { bg: "#e8f0fe", color: "#2563eb", label: "En cours" },
  TERMINE: { bg: "#dcfce7", color: "#15803d", label: "Terminé" },
  ANNULE: { bg: "#f1f5f9", color: "#64748b", label: "Annulé" },
};

const getDeviseSign = (code?: string) => {
  switch ((code ?? "").toUpperCase()) {
    case "EUR":
      return "€";
    case "USD":
    case "DOLLAR":
    case "$":
      return "$";
    case "CFA":
    case "XOF":
    case "XAF":
      return "FCFA";
    case "GNF":
    case "FG":
      return "GNF";
    default:
      return code || "—";
  }
};

function budgetColor(pct: number | null): string {
  if (pct === null) return '#64748b';
  return pct > 100 ? '#991b1b' : pct >= 100 ? '#dc2626' : pct >= 80 ? '#ea580c' : pct >= 50 ? '#a16207' : '#15803d';
}

export default function DashboardPage() {
  const navigate = useNavigate();

  const lineRef = useRef<HTMLCanvasElement>(null);
  const pieRef = useRef<HTMLCanvasElement>(null);
  const lineChart = useRef<Chart | null>(null);
  const pieChart = useRef<Chart | null>(null);

  const { role, isSuperAdmin, isAdminOrSuperAdmin } = useRole();
  const { user, logout } = useAuth();
  const { isMobile, isTablet } = useWindowSize();

  const [profileOpen, setProfileOpen] = useState(false);
  const [myAssociationId, setMyAssociationId] = useState<number | null | undefined>(undefined);

  const [roleUsers, setRoleUsers] = useState<Record<number, { name: string; initials: string }>>({});
  const [recentRoles, setRecentRoles] = useState<UserAssociationRoleDto[]>([]);
  const [recentProjets, setRecentProjets] = useState<ProjetDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("12");
  const [history, setHistory] = useState<{members: string[] | null; contributions: string[] | null} | null>(null);
  const [historyNotice, setHistoryNotice] = useState("Chargement de l’historique…");
  const [notifications, setNotifications] = useState<NotificationDto[] | null>(null);
  const [search, setSearch] = useState("");
  useEffect(() => {
    let active = true;
    getLatestNotifications().then(rows => { if (active) setNotifications(rows); }).catch(() => { if (active) setNotifications(null); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (myAssociationId === undefined || (!isSuperAdmin && !myAssociationId)) return;
    let active = true;
    setHistory(null);
    setHistoryNotice("Chargement de l’historique…");
    const filter = myAssociationId ? { associationId: myAssociationId } : {};
    async function collect<T>(fetchPage: (page: number) => Promise<{content: T[]; totalPages: number}>) {
      const first = await fetchPage(0);
      if (first.totalPages > 100) throw new Error("History requires server aggregation");
      const rows = [...first.content];
      for (let page = 1; page < first.totalPages; page++) {
        if (!active) return [];
        rows.push(...(await fetchPage(page)).content);
      }
      return rows;
    }
    function validDates(values: unknown[]) {
      return values.filter((date): date is string =>
        typeof date === "string" && /^\d{4}-\d{2}-\d{2}/.test(date) && Number.isFinite(Date.parse(date))
      );
    }
    let refreshing = false;
    async function refreshHistory() {
      if (!active || refreshing || document.hidden) return;
      refreshing = true;
      try {
        await Promise.allSettled([
      collect(page => getMembers({...filter, page, size: 100, sort: "id,asc"})),
      collect(page => getCotisations(filter, page, 100)),
    ] as const).then(([members, contributions]) => {
      if (!active) return;
      const notices: string[] = [];
      function extract<T>(result: PromiseSettledResult<T[]>, dateOf: (row: T) => unknown, label: string) {
        if (result.status === "rejected") {
          notices.push(`${label} : récupération impossible.`);
          return null;
        }
        const dates = validDates(result.value.map(dateOf));
        const missing = result.value.length - dates.length;
        if (missing) notices.push(`${label} : ${missing} date(s) manquante(s) ou invalide(s).`);
        return dates.length || !result.value.length ? dates : null;
      }
      const m = extract(members, row => row.createdAt, "Membres");
      const c = extract(contributions, row => row.dateCreation, "Cotisations");
      setHistoryNotice(notices.join(" "));
      setHistory(m === null && c === null ? null : {members: m, contributions: c});
    });
      } finally {
        refreshing = false;
      }
    }
    void refreshHistory();
    const timer = window.setInterval(refreshHistory, 60000);
    window.addEventListener("focus", refreshHistory);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshHistory);
    };
  }, [myAssociationId, isSuperAdmin]);

  const [stats, setStats] = useState([
    { label: "Associations", value: null as number | null, sub: "enregistrées", accent: "#7c3aed", iconBg: "#ede9fe", icon: "👥",  },
    { label: "Utilisateurs", value: null as number | null, sub: "inscrits", accent: "#2563eb", iconBg: "#dbeafe", icon: "👤",  },
    { label: "Membres", value: null as number | null, sub: "au total", accent: "#d97706", iconBg: "#fef3c7", icon: "👥",  },
    { label: "Cotisations", value: null as number | null, sub: "enregistrées", accent: "#e11d48", iconBg: "#ffe4e6", icon: "💰",  },
    { label: "Rôles assignés", value: null as number | null, sub: "affectations", accent: "#0f766e", iconBg: "#ccfbf1", icon: "🛡️",  },
    { label: "Projets", value: null as number | null, sub: "enregistrés", accent: "#0891b2", iconBg: "#ecfeff", icon: "📁",  },
  ]);

  const userInitials = user?.firstName && user?.lastName
  ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
  : "ME";

const userDisplayName = user?.firstName && user?.lastName
  ? `${user.firstName} ${user.lastName}`
  : user?.email?.split("@")[0] || "Mon compte";

  const searchItems = flattenNavigation(getVisibleNavigation([...NAVIGATION_ITEMS, ...PERSONAL_NAVIGATION_ITEMS], role, myAssociationId));
  const normalizeSearch = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const searchResults = searchItems.filter(item => normalizeSearch(item.label).includes(normalizeSearch(search)));

  const quickActions = ALL_QUICK_ACTIONS.filter((action) => role && action.roles.includes(role));
  const aiSuggestions = AI_SUGGESTIONS.filter((suggestion) => role && suggestion.roles.includes(role));
  const roleBadge = role ? ROLE_BADGES[role] : null;

  const handleLogout = logout;

  useEffect(() => {
    const loadProfileAssociation = async () => {
      if (isSuperAdmin) {
        setMyAssociationId(null);
        return;
      }

      try {
        const me = await getMyProfile();

        if (!me.id) {
          setMyAssociationId(null);
          return;
        }

        const rolesResponse = await getUserAssociationRoles({ userId: me.id }, 0, 1);
        const firstAssignment = rolesResponse.content?.[0];

        setMyAssociationId(firstAssignment?.associationId ?? null);
      } catch {
        setMyAssociationId(null);
      }
    };

    if (role) loadProfileAssociation();
  }, [role, isSuperAdmin]);

  useEffect(() => {
    if (myAssociationId === undefined) return;
    if (!isSuperAdmin && !myAssociationId) { setLoading(false); return; }

    let active = true;
    setRoleUsers({});
    setRecentRoles([]);
    const loadDashboardData = async () => {
      try {
        setLoading(true);

        const assocFilter = myAssociationId ? { associationId: myAssociationId } : {};

        const promises: Promise<any>[] = [
          isSuperAdmin
            ? getAssociations({}, 0, 1)
            : isAdminOrSuperAdmin && myAssociationId
            ? getAssociations({}, 0, 1)
            : Promise.resolve({ totalElements: 0 }),

          isAdminOrSuperAdmin
            ? getUsers(assocFilter, 0, 1)
            : Promise.resolve({ totalElements: 0 }),

          getMembers({ page: 0, size: 1, ...assocFilter }),

          getCotisations(assocFilter, 0, 1),

          isAdminOrSuperAdmin
            ? getUserAssociationRoles(myAssociationId ? { associationId: myAssociationId } : {}, 0, 5)
            : Promise.resolve({ totalElements: 0, content: [] }),

          getProjetsByFilters(myAssociationId ? { associationId: myAssociationId } : {}, 0, 5, "dateCreation,desc"),
        ];

        const [assocRes, usersRes, membersRes, cotisRes, rolesRes, projetsRes] =
          await Promise.allSettled(promises);

        if (!active) return;
        const total = (result: PromiseSettledResult<any>) =>
          result.status === "fulfilled" ? result.value?.totalElements ?? null : null;

        setStats((previousStats) =>
          previousStats.map((stat, index) => ({
            ...stat,
            value: [
              total(assocRes),
              total(usersRes),
              total(membersRes),
              total(cotisRes),
              total(rolesRes),
              total(projetsRes),
            ][index],
          }))
        );

        if (rolesRes.status === "fulfilled") {
          const assignments: UserAssociationRoleDto[] = rolesRes.value?.content?.slice(0, 5) ?? [];
          setRecentRoles(assignments);
          const ids = [...new Set(assignments.map(assignment => assignment.userId))];
          void Promise.allSettled(ids.map(async id => {
            const profile = await getUserById(id);
            const parts = [profile.firstName, profile.lastName].map(part => part?.trim() ?? "").filter(Boolean);
            return [id, { name: parts.join(" ") || "Nom indisponible", initials: parts.map(part => part[0]).join("").toUpperCase() || "?" }] as const;
          })).then(results => {
            if (active) setRoleUsers(Object.fromEntries(results.flatMap(result => result.status === "fulfilled" ? [result.value] : [])));
          });
        }

        if (projetsRes.status === "fulfilled") {
          setRecentProjets(projetsRes.value?.content?.slice(0, 4) ?? []);
        }
      } catch (error) {
        console.error("Erreur dashboard", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboardData();
    return () => { active = false; };
  }, [myAssociationId, isSuperAdmin, isAdminOrSuperAdmin]);

  useEffect(() => {
    if (loading) return;

    if (lineRef.current && history) {
      const now = new Date();
      const months = Array.from({length:period === "year" ? now.getMonth()+1 : Number(period)}, (_, i) => new Date(now.getFullYear(), now.getMonth() - (period === "year" ? now.getMonth()+1 : Number(period)) + i + 1, 1));
      const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
      const counts = (dates: string[] | null) => months.map(month => {
        const key = `${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,"0")}`;
        return dates === null ? null : dates.filter(date => date.slice(0, 7) <= key && date.slice(0, 10) <= today).length;
      });
      lineChart.current?.destroy();

      lineChart.current = new Chart(lineRef.current, {
        type: "line",
        data: {
          labels: months.map(month => month.toLocaleDateString("fr-FR", {month:"short", year:"2-digit"})),
          datasets: [
            {
              label: "Membres",
              data: counts(history.members),
              borderColor: "#2563EB",
              backgroundColor: "rgba(37,99,235,0.08)",
              borderWidth: 2,
              pointBackgroundColor: "#2563EB",
              pointRadius: 4,
              pointBorderWidth: 0,
              cubicInterpolationMode: "monotone",
              tension: 0.4,
              fill: true,
            },
            {
              label: "Cotisations",
              data: counts(history.contributions),
              borderColor: "#DC2626",
              backgroundColor: "rgba(220,38,38,0.08)",
              borderWidth: 2,
              pointBackgroundColor: "#DC2626",
              pointRadius: 4,
              pointBorderWidth: 0,
              cubicInterpolationMode: "monotone",
              tension: 0.4,
              fill: true,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "top", align: "center", labels: { font: { size: 13 }, boxWidth: 14 } },
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 12 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 6 } },
            y: { beginAtZero: true, grid: { color: "#f1f5f9" }, ticks: { precision: 0, font: { size: 12 } } },
          },
        },
      });
    }

    if (pieRef.current && stats.filter((_,i) => isSuperAdmin || (isAdminOrSuperAdmin ? i !== 0 : [2,3,5].includes(i))).every(stat => stat.value !== null)) {
      pieChart.current?.destroy();

      pieChart.current = new Chart(pieRef.current, {
        type: "bar",
        data: {
          labels: stats.filter((_,i) => isSuperAdmin || (isAdminOrSuperAdmin ? i !== 0 : [2,3,5].includes(i))).map((stat) => `${stat.label} : ${stat.value ?? "—"}`),
          datasets: [
            {
              data: stats.filter((_,i) => isSuperAdmin || (isAdminOrSuperAdmin ? i !== 0 : [2,3,5].includes(i))).map((stat) => stat.value ?? 0),
              backgroundColor: stats.filter((_,i) => isSuperAdmin || (isAdminOrSuperAdmin ? i !== 0 : [2,3,5].includes(i))).map((stat) => stat.accent),
              borderWidth: 0,
              borderRadius: 5,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
          },
          indexAxis: "y",
          scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
        },
      });
    }

    return () => {
      lineChart.current?.destroy();
      pieChart.current?.destroy();
    };
  }, [loading, stats, history, period, isSuperAdmin, isAdminOrSuperAdmin]);


  const visibleStats = stats.filter((_, index) => {
    if (isSuperAdmin) return true;
    if (isAdminOrSuperAdmin) return index !== 0;
    return index === 2 || index === 3 || index === 5;
  });

  return (
    <div className="pottal-dashboard"
      style={{
        display: "flex",
        width: "100%",
        minHeight: "100vh",
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        background: "#f1f5f9",
        position: "relative",
      }}
    >
      <Sidebar associationId={myAssociationId} isMobile={isMobile} isTablet={isTablet} />

      <main
        style={{
          flex: 1,
          minHeight: "100vh",
          overflowX: "hidden",
          padding: isMobile ? "68px 12px 16px" : "20px 24px",
        }}
      >
        {!isMobile && (
          <div style={s.topBar}>
            <div>
              <div style={{ ...s.topTitle, fontSize: isTablet ? 18 : 22 }}>Tableau de bord</div>
              <div style={s.topSub}>
                {new Date().toLocaleDateString("fr-FR", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
            </div>

            <div className="pottal-search"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg><input aria-label="Rechercher un module" placeholder="Rechercher un module…" value={search} onChange={e => setSearch(e.target.value)} />{search.trim() && <div className="pottal-search-results">{searchResults.map(item => <button key={item.id} onClick={() => {if (item.path) {setSearch(""); navigate(item.path);}}}><NavigationIcon name={item.icon}/>{item.label}</button>)}{searchResults.length === 0 && <span>Aucun module trouvé</span>}</div>}</div><div style={s.topRight}>
              <div style={s.notifBtn} onClick={() => navigate("/notifications")}>
                <IconLabel label="🔔" />
                {notifications && notifications.length > 0 && <div style={s.notifDot} />}
              </div>

              {isSuperAdmin && !isTablet && (
                <button style={s.addBtn} onClick={() => navigate("/associations/new")}>
                  + Nouvelle association
                </button>
              )}

              <div style={{ position: "relative" }}>
                <div style={s.avatarBtn} onClick={() => setProfileOpen(!profileOpen)}>
                  <div style={s.avatarCircle}>{userInitials}</div>

                  {!isTablet && (
                    <div style={{ lineHeight: 1.3 }}>

                      <div style={s.accountName}>{userDisplayName}</div>
                      {roleBadge && <div style={{ ...s.accountRole, color: roleBadge.bg }}>{roleBadge.label}</div>}
                    </div>
                  )}

                  <span style={{ fontSize: 10, color: "#94a3b8" }}>▼</span>
                </div>

                {profileOpen && (
                  <>
                    <div style={s.profileBackdrop} onClick={() => setProfileOpen(false)} />
                    <ProfileMenu
                      userEmail={user?.email}
                      userInitials={userInitials}
                      roleBadge={roleBadge}
                      navigate={navigate}
                      handleLogout={handleLogout}
                      setProfileOpen={setProfileOpen}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {isMobile && (
          <MobileHeader
            userEmail={user?.email}
            userInitials={userInitials}
            roleBadge={roleBadge}
            profileOpen={profileOpen}
            setProfileOpen={setProfileOpen}
            navigate={navigate}
            handleLogout={handleLogout}
          />
        )}

        <section className="pottal-hero pottal-hero-v3"><img className="pottal-hero-logo" src="/favicon.svg" alt="" /><div><span className="pottal-eyebrow">PLATEFORME DE GESTION ASSOCIATIVE</span><h1>POTTAL<span>_AI</span></h1><p>L’intelligence au service du collectif.</p><small>Gérez vos associations, vos finances et vos projets dans un espace unique.</small></div><ul className="pottal-benefits"><li>Gérez vos membres et cotisations</li><li>Pilotez vos projets et finances</li><li>Préparez vos rappels avec l’IA</li><li>Renforcez l’action collective</li></ul><div className="pottal-hero-action"><img src="/pottal-community.webp" alt="" /></div><button type="button" className="pottal-hero-assistant" aria-label="Discuter avec Pottal AI" onClick={() => navigate('/ai')}><img src="/assistant.svg" alt="" /><span className="pottal-hero-assistant-copy"><strong>Pottal AI</strong><span>Votre assistant intelligent</span><small>Posez vos questions et préparez vos actions avec confirmation.</small></span></button></section>
        {loading ? (
          <div style={s.loadWrap}>
            <p style={{ color: "#64748b", fontSize: 16 }}>Chargement des données…</p>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr 1fr" : isTablet ? "repeat(2, 1fr)" : "repeat(auto-fit, minmax(145px,1fr))",
                gap: isMobile ? 10 : 14,
                marginBottom: 18,
              }}
            >
              {[...visibleStats].sort((a,b) => (a.label === "Rôles assignés" ? 1 : b.label === "Rôles assignés" ? -1 : 0)).map((stat) => (
                <div key={stat.label} className="pottal-stat" style={{...s.sc, background: `linear-gradient(125deg, ${stat.iconBg}, ${stat.accent}12)`}}>
                  <div style={{ ...s.scAccent, background: stat.accent }} />
                  <div className="pottal-stat-icon" style={s.scTop}>
                    <div style={{ ...s.scIcon, background: stat.iconBg, color: stat.accent, width: isMobile ? 32 : 40, height: isMobile ? 32 : 40 }}>
                      <IconLabel label={stat.icon} />
                    </div>
                  </div>
                  <div className="pottal-stat-copy"><div style={{ ...s.scVal, fontSize: isMobile ? 24 : 28 }}>{stat.value?.toLocaleString("fr-FR") ?? "—"}</div>
                  <div style={s.scLbl}>{stat.label}</div>
                  <div style={s.scSub}>{stat.sub}</div></div>
                </div>
              ))}
            </div>

            {isAdminOrSuperAdmin && <FinancialPage embedded />}
            {isAdminOrSuperAdmin && <section className="pottal-alerts" aria-label="Alertes des projets récents">
              <h2>Alertes et points de vigilance</h2>
              <small>Sur les projets récents affichés</small>
              {recentProjets.filter(p => p.budget != null && p.budget > 0 && p.totalDepenses != null && p.totalDepenses / p.budget >= .8).map(p => {
                const ratio = p.totalDepenses! / p.budget! * 100;
                return <button type="button" key={p.id} onClick={() => navigate(`/projets/${p.id}`)}><strong style={{color: budgetColor(ratio)}}>{ratio.toLocaleString('fr-FR', {maximumFractionDigits: 1})} %</strong> {p.nom} — {ratio > 100 ? 'Budget dépassé' : ratio === 100 ? 'Budget consommé' : 'Budget presque épuisé'}</button>;
              })}
              {!recentProjets.some(p => p.budget != null && p.budget > 0 && p.totalDepenses != null && p.totalDepenses / p.budget >= .8) && <p>Aucune alerte budgétaire identifiée parmi les projets récents.</p>}
            </section>}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile || isTablet ? "1fr" : "minmax(0, 1.7fr) minmax(0, 1fr) minmax(0, 1fr)",
                gap: 16,
                marginBottom: 18,
              }}
            >
              <div style={s.card}>
                <div style={s.cardHdr}>
                  <span style={s.cardTitle}>Évolution des membres et cotisations</span>
                  <select aria-label="Période" value={period} onChange={e => setPeriod(e.target.value)}><option value={6}>6 derniers mois</option><option value={12}>12 derniers mois</option><option value="year">Année en cours</option></select>
                </div>
                <div style={{ height: isMobile ? 230 : 270, position: "relative", marginTop: 8 }}>
                  {history ? <canvas ref={lineRef} aria-label="Évolution cumulée des membres et cotisations existants" /> : <p style={s.emptyText}>{historyNotice || "Historique indisponible."}</p>}
                </div>
                <small>Cumul des enregistrements existants par date de création.</small>
                 {history && historyNotice && <p role="status" style={{fontSize: 12, color: "#92400e", marginTop: 8}}>{historyNotice} Les chiffres affichés peuvent être incomplets.</p>}
              </div>

              <div style={s.card}><div style={s.cardHdr}><span style={s.cardTitle}>Vue d’ensemble des enregistrements</span></div><div style={{height:270,position:"relative"}}><canvas ref={pieRef} aria-label="Répartition des enregistrements"/></div><small>Nombre d’enregistrements par catégorie</small></div>
              <div className="pottal-ai-card pottal-ai-card-enhanced">
                <div className="pottal-ai-card-header">
                  <div className="pottal-ai-card-heading">
                    <h2>Pottal AI</h2>
                    <strong>Votre assistant intelligent</strong>
                    <p>Analysez, anticipez et pilotez vos associations.</p>
                  </div>
                  <img src="/assistant.svg" alt="" />
                </div>
                {aiSuggestions.length > 0 && (
                  <div className="pottal-ai-suggestions">
                    <span className="pottal-ai-suggestions-title">Suggestions de questions</span>
                    {aiSuggestions.map(suggestion => (
                      <button key={suggestion.label} type="button" className="pottal-ai-suggestion"
                        onClick={() => navigate("/ai", { state: { prompt: suggestion.prompt } })}>
                        <span className="pottal-ai-suggestion-icon"><IconLabel label={suggestion.icon} /></span>
                        <span className="pottal-ai-suggestion-label">{suggestion.label}</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                      </button>
                    ))}
                  </div>
                )}
                <button type="button" className="pottal-primary pottal-ai-open" onClick={() => navigate("/ai")}>Discuter avec Pottal AI →</button>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile || isTablet ? "1fr" : isAdminOrSuperAdmin ? "minmax(0,1.7fr) minmax(0,1fr) minmax(0,1fr)" : "1fr 1fr",
                gap: 16,
                marginBottom: 18,
              }}
            >
              {isAdminOrSuperAdmin && (
                <div style={s.card}>
                  <div style={s.cardHdr}>
                    <span style={s.cardTitle}><IconLabel label="🧾 Derniers rôles assignés" /></span>
                    <button style={s.seeAll} onClick={() => navigate("/user-association-roles")}>
                      Voir tout →
                    </button>
                  </div>

                  {recentRoles.length === 0 ? (
                    <p style={s.emptyText}>Aucune affectation.</p>
                  ) : (
                    <div style={{ overflowX: "auto", minWidth: 0 }}><table style={s.table}>
                      <thead>
                        <tr>
                          <th style={s.th}>Utilisateur</th>
                          {!isMobile && <th style={s.th}>Association</th>}
                          <th style={s.th}>Rôle</th>
                          <th style={s.th}></th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentRoles.map((assignment, index) => {
                          const avatar = AVATAR_COLORS[index % AVATAR_COLORS.length];
                          const identity = roleUsers[assignment.userId];
                          const roleStyle = assignment.roleName === "ADMIN" ? { bg: "#dbeafe", color: "#1d4ed8" } : assignment.roleName === "USER" ? { bg: "#dcfce7", color: "#15803d" } : assignment.roleName === "SUPER_ADMIN" ? { bg: "#ede9fe", color: "#6d28d9" } : { bg: "#f1f5f9", color: "#475569" };

                          return (
                            <tr key={assignment.id ?? index}>
                              <td style={s.td}>
                                <div style={s.ucell}>
                                  <div style={{ ...s.av, background: avatar.bg, color: avatar.color }}>
                                    {identity?.initials ?? "?"}
                                  </div>
                                  <div style={s.uname}>{identity?.name ?? "Nom indisponible"}</div>
                                </div>
                              </td>

                              {!isMobile && (
                                <td style={{ ...s.td, color: "#64748b" }}>
                                  {assignment.associationName ?? `Association #${assignment.associationId}`}
                                </td>
                              )}

                              <td style={s.td}>
                                <span style={{ ...s.bdg, background: roleStyle.bg, color: roleStyle.color }}>
                                  {assignment.roleName ?? `Rôle #${assignment.roleId}`}
                                </span>
                              </td>

                              <td style={s.td}>
                                <button style={s.det} onClick={() => navigate(`/user-association-roles/${assignment.id}`)}>
                                  Détail
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table></div>
                  )}
                </div>
              )}

              <div style={s.card}>
                <div style={s.cardHdr}>
                  <span style={s.cardTitle}><IconLabel label="🎯 Accès rapides" /></span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "1fr 1fr 1fr", gap: 9 }}>
                  {quickActions.map((quickAction) => (
                    <button key={quickAction.path} className="pottal-quick-action" onClick={() => navigate(quickAction.path)}>
                      <IconLabel label={quickAction.label} />
                    </button>
                  ))}
                </div>

              </div>
            <div className="pottal-activity" style={{...s.card, marginBottom:0}}>
              {(                <div>
                  <div style={s.cardHdr}>
                    <span style={s.cardTitle}>Activité récente</span>
                  </div>

                  {notifications?.slice(0,4).map((notification,index) => <div key={notification.id ?? index} className="pottal-notification"><strong>{notification.titre}</strong><span>{notification.dateCreation ? new Date(notification.dateCreation).toLocaleDateString("fr-FR") : ""}</span></div>)}
                  <div style={s.notifItem}>
                    <div style={{ ...s.notifIc, background: "#eff6ff" }}><IconLabel label="👤" /></div>
                    <div>
                      <div style={s.notifTxt}>{notifications === null ? "Notifications indisponibles" : notifications.length === 0 ? "Aucune notification non lue" : "Consulter toutes les notifications"}</div>
                      <div style={s.notifTime}>
                        <button style={s.linkButton} onClick={() => navigate("/notifications")}>
                          Voir les notifications →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={s.card}>
                <div style={s.cardHdr}>
                  <span style={s.cardTitle}><IconLabel label="📁 Derniers projets" /></span>
                  <button style={s.seeAll} onClick={() => navigate("/projets")}>
                    Voir tout →
                  </button>
                </div>

                {recentProjets.length === 0 ? (
                  <div style={s.noProjectBox}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}><IconLabel label="📂" /></div>
                    Aucun projet enregistré.{" "}
                    {isAdminOrSuperAdmin && (
                      <button style={s.linkButton} onClick={() => navigate("/projets/new")}>
                        Créer le premier →
                      </button>
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr" : isTablet ? "1fr 1fr" : "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: 14,
                      alignItems: "stretch",
                    }}
                  >
                    {recentProjets.map((project) => {
                      const status = STATUT_STYLE[project.statut] ?? STATUT_STYLE.EN_ATTENTE;
                      const sign = getDeviseSign(project.devise ?? undefined);
                      const budget = project.budget ?? null;
                      const depenses = project.totalDepenses ?? null;
                      const restant = budget !== null && depenses !== null ? budget - depenses : null;
                      const pct = budget !== null && budget > 0 && depenses !== null ? depenses / budget * 100 : null;
                      const overBudget = restant !== null && restant < 0;
                      const barColor = budgetColor(pct);
                      const formatMoney = (value: number | null) => value === null ? "—" : `${value.toLocaleString("fr-FR")} ${sign}`;

                      return (
                        <div key={project.id} onClick={() => navigate(`/projets/${project.id}`)} className="pottal-project" style={s.projectCard}>
                          <div style={s.projectHeader}>
                            <span style={s.projectName}>{project.nom}</span>
                            <span style={{ ...s.projectStatus, background: status.bg, color: status.color }}>
                              {status.label}
                            </span>
                          </div>

                          <div className="pottal-project-manager" style={s.projectManager}>
                            <IconLabel label="👤" /> { [project.chefDeProjetPrenom, project.chefDeProjetNom].filter(Boolean).join(" ") || "Responsable non renseigné" }
                          </div>

                          <div className="pottal-project-finances" style={s.projectBudget}>
                            <div className="pottal-project-money"><span>Budget</span><strong>{formatMoney(budget)}</strong></div>
                            <div className="pottal-project-money"><span>Dépenses</span><strong>{formatMoney(depenses)}</strong></div>
                            <div className="pottal-project-money"><span>{overBudget ? "Dépassement" : "Budget restant"}</span><strong style={{color: overBudget ? "#dc2626" : "#15803d"}}>{formatMoney(overBudget && restant !== null ? -restant : restant)}</strong></div>
                            <div className="pottal-project-consumption"><span>Budget consommé</span><strong style={{color: barColor}}>{pct === null ? "—" : `${pct.toLocaleString("fr-FR", {maximumFractionDigits: 1})} %`}</strong></div>
                            {pct !== null && <div style={s.progressTrack} role="progressbar" aria-label="Budget consommé" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.max(0, Math.min(pct, 100))}>
                              <div style={{ ...s.progressBar, width: `${Math.max(0, Math.min(pct, 100))}%`, background: barColor }} />
                            </div>}
                            {overBudget && <span className="pottal-project-alert">Budget dépassé</span>}
                          </div>

                          {(project.dateDebut || project.dateFin) && (
                            <div style={s.projectDates}>
                              {project.dateDebut && (
                                <span>
                                  📅{" "}
                                  {new Date(project.dateDebut).toLocaleDateString("fr-FR", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              )}

                              {project.dateFin && (
                                <span>
                                  →{" "}
                                  {new Date(project.dateFin).toLocaleDateString("fr-FR", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {isAdminOrSuperAdmin && recentProjets.length > 0 && (
                  <div style={{ marginTop: 16, textAlign: "right" }}>
                    <button onClick={() => navigate("/projets/new")} style={s.newProjectButton}>
                      + Nouveau projet
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function ProfileMenu({
  userEmail,
  userInitials,
  roleBadge,
  navigate,
  handleLogout,
  setProfileOpen,
}: {
  userEmail?: string;
  userInitials: string;
  roleBadge: { label: string; bg: string; color: string } | null;
  navigate: ReturnType<typeof useNavigate>;
  handleLogout: () => void;
  setProfileOpen: (open: boolean) => void;
}) {
  return (
    <div style={s.profileMenu}>
      <div style={s.profileHeader}>
        <div style={{ ...s.avatarCircle, width: 44, height: 44, fontSize: 16, flexShrink: 0 }}>{userInitials}</div>
        <div>
          <div style={s.profileName}>{userEmail?.split("@")[0]}</div>
          <div style={s.profileEmail}>{userEmail}</div>
          {roleBadge && <div style={{ ...s.profileRoleBadge, background: roleBadge.bg, color: roleBadge.color }}>{roleBadge.label}</div>}
        </div>
      </div>

      <div style={s.profileDivider} />

      <button style={s.profileItem} onClick={() => { setProfileOpen(false); navigate("/users/me"); }}><IconLabel label="👤 Mon profil" /></button>
      <button style={s.profileItem} onClick={() => { setProfileOpen(false); navigate("/forgot-password"); }}><IconLabel label="🔐 Changer mot de passe" /></button>
      <button style={s.profileItem} onClick={() => { setProfileOpen(false); navigate("/notifications"); }}><IconLabel label="🔔 Mes notifications" /></button>

      <div style={s.profileDivider} />

      <button style={{ ...s.profileItem, color: "#dc2626" }} onClick={handleLogout}><IconLabel label="⏻ Déconnexion" /></button>
    </div>
  );
}

function MobileHeader({
  userEmail,
  userInitials,
  roleBadge,
  profileOpen,
  setProfileOpen,
  navigate,
  handleLogout,
}: {
  userEmail?: string;
  userInitials: string;
  roleBadge: { label: string; bg: string; color: string } | null;
  profileOpen: boolean;
  setProfileOpen: (open: boolean) => void;
  navigate: ReturnType<typeof useNavigate>;
  handleLogout: () => void;
}) {
  return (
    <div style={s.mobileDashboardHeader}>
      <div>
        <div style={s.mobileDashboardTitle}>Tableau de bord</div>
        <div style={s.mobileDashboardDate}>
          {new Date().toLocaleDateString("fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={s.notifBtn} onClick={() => navigate("/notifications")}>
          <IconLabel label="🔔" />
          <div style={s.notifDot} />
        </div>

        <div style={{ position: "relative" }}>
          <div style={{ ...s.avatarCircle, cursor: "pointer" }} onClick={() => setProfileOpen(!profileOpen)}>
            {userInitials}
          </div>

          {profileOpen && (
            <>
              <div style={s.profileBackdrop} onClick={() => setProfileOpen(false)} />
              <div style={{ ...s.profileMenu, right: 0, left: "auto" }}>
                <div style={s.profileHeader}>
                  <div style={{ ...s.avatarCircle, width: 44, height: 44, fontSize: 16, flexShrink: 0 }}>{userInitials}</div>
                  <div>
                    <div style={s.profileName}>{userEmail?.split("@")[0]}</div>
                    <div style={s.profileEmail}>{userEmail}</div>
                    {roleBadge && <div style={{ ...s.profileRoleBadge, background: roleBadge.bg, color: roleBadge.color }}>{roleBadge.label}</div>}
                  </div>
                </div>

                <div style={s.profileDivider} />

                <button style={s.profileItem} onClick={() => { setProfileOpen(false); navigate("/users/me"); }}><IconLabel label="👤 Mon profil" /></button>
                <button style={s.profileItem} onClick={() => { setProfileOpen(false); navigate("/forgot-password"); }}><IconLabel label="🔐 Changer mot de passe" /></button>
                <button style={s.profileItem} onClick={() => { setProfileOpen(false); navigate("/notifications"); }}><IconLabel label="🔔 Mes notifications" /></button>

                <div style={s.profileDivider} />

                <button style={{ ...s.profileItem, color: "#dc2626" }} onClick={handleLogout}><IconLabel label="⏻ Déconnexion" /></button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const s: Record<string, React.CSSProperties> = {
  topBar: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  topTitle: { fontSize: 26, fontWeight: 700, color: "#0f172a" },
  topSub: { fontSize: 14, color: "#64748b", marginTop: 3, textTransform: "capitalize" },
  topRight: { display: "flex", alignItems: "center", gap: 12 },
  notifBtn: { position: "relative", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 18 },
  notifDot: { position: "absolute", top: 6, right: 6, width: 8, height: 8, background: "#ef4444", borderRadius: "50%", border: "2px solid #fff" },
  addBtn: { background: "#5145cd", color: "#fff", border: "none", padding: "10px 18px", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" },
  avatarBtn: { display: "flex", alignItems: "center", gap: 10, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "8px 14px", cursor: "pointer" },
  avatarCircle: { width: 34, height: 34, borderRadius: "50%", background: "#2563eb", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 },
  accountName: { fontSize: 13, fontWeight: 600, color: "#0f172a" },
  accountRole: { fontSize: 11, fontWeight: 600 },
  profileBackdrop: { position: "fixed", inset: 0, zIndex: 98 },
  profileMenu: { position: "absolute", top: "calc(100% + 8px)", right: 0, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, boxShadow: "0 8px 30px rgba(0,0,0,0.12)", minWidth: 240, zIndex: 99, overflow: "hidden" },
  profileHeader: { padding: 16, display: "flex", alignItems: "center", gap: 12, background: "#f8fafc" },
  profileName: { fontWeight: 600, fontSize: 14, color: "#0f172a" },
  profileEmail: { fontSize: 12, color: "#64748b", marginTop: 2 },
  profileRoleBadge: { display: "inline-block", marginTop: 5, fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20 },
  profileDivider: { height: 1, background: "#f1f5f9" },
  profileItem: { display: "block", width: "100%", textAlign: "left", background: "transparent", border: "none", padding: "11px 16px", fontSize: 14, color: "#374151", cursor: "pointer", fontWeight: 500 },
  mobileDashboardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  mobileDashboardTitle: { fontSize: 18, fontWeight: 700, color: "#0f172a" },
  mobileDashboardDate: { fontSize: 12, color: "#64748b", marginTop: 2, textTransform: "capitalize" },
  loadWrap: { display: "flex", alignItems: "center", justifyContent: "center", minHeight: 300 },
  sc: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "12px", position: "relative", overflow: "hidden" },
  scAccent: { position: "absolute", left: 0, top: 0, bottom: 0, width: 5 },
  scTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 },
  scIcon: { width: 40, height: 40, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 },
  scTrend: { display: "flex", alignItems: "center", gap: 3, fontSize: 13, fontWeight: 600, padding: "3px 8px", borderRadius: 5 },
  scVal: { fontSize: 32, fontWeight: 700, color: "#0f172a", lineHeight: 1 },
  scLbl: { fontSize: 14, fontWeight: 600, color: "#475569", marginTop: 5 },
  scSub: { fontSize: 11, color: "#64748b", marginTop: 2 },
  card: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "18px", minWidth: 0 },
  cardHdr: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: 700, color: "#0f172a", letterSpacing: "0" },
  seeAll: { whiteSpace: "nowrap", flexShrink: 0, fontSize: 13, color: "#2563eb", background: "none", border: "none", cursor: "pointer", fontWeight: 600 },
  table: { width: "100%", tableLayout: "auto", borderCollapse: "collapse", fontSize: 14 },
  th: { textAlign: "left", color: "#94a3b8", fontWeight: 600, padding: "0 0 10px", fontSize: 12, textTransform: "uppercase", letterSpacing: ".05em", borderBottom: "1px solid #f1f5f9" },
  td: { padding: "6px 5px", borderBottom: "1px solid #f8fafc", color: "#334155", verticalAlign: "middle", fontSize: 12 },
  ucell: { display: "flex", alignItems: "center", gap: 10 },
  av: { width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 },
  uname: { fontWeight: 600, color: "#0f172a", fontSize: 12 },
  bdg: { display: "inline-block", whiteSpace: "nowrap", wordBreak: "normal", padding: "4px 10px", borderRadius: 5, fontSize: 12, fontWeight: 600, letterSpacing: ".03em" },
  det: { whiteSpace: "nowrap", wordBreak: "normal", minWidth: 64, background: "none", border: "1px solid #e2e8f0", borderRadius: 6, padding: "4px 12px", fontSize: 13, color: "#64748b", cursor: "pointer" },
  emptyText: { color: "#94a3b8", fontSize: 15, textAlign: "center", padding: "16px 0" },
  notifItem: { display: "flex", alignItems: "flex-start", gap: 12, padding: 12, background: "#f8fafc", borderRadius: 9 },
  notifIc: { width: 36, height: 36, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 },
  notifTxt: { fontSize: 14, color: "#334155", fontWeight: 500, lineHeight: 1.4 },
  notifTime: { fontSize: 12, color: "#94a3b8", marginTop: 3 },
  linkButton: { background: "none", border: "none", color: "#2563eb", cursor: "pointer", fontSize: 13, padding: 0, fontWeight: 600 },
  qbtn: { background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "12px 8px", fontSize: 13, color: "#334155", cursor: "pointer", textAlign: "center", fontWeight: 500, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 },
  noProjectBox: { textAlign: "center", padding: "24px 0", color: "#94a3b8", fontSize: 14 },
  projectCard: { border: "1px solid #e2e8f0", borderRadius: 10, padding: 10, cursor: "pointer", background: "#fafafa", display: "flex", flexDirection: "column", gap: 6 },
  projectHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  projectName: { fontSize: 16, fontWeight: 600, color: "#0f172a", lineHeight: 1.3 },
  projectStatus: { flexShrink: 0, padding: "3px 8px", borderRadius: 5, fontSize: 11, fontWeight: 700 },
  projectManager: { fontSize: 12, color: "#64748b" },
  projectBudget: { fontSize: 14, color: "#475569" },
  projectBudgetRow: { display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "space-between", marginBottom: 5 },
  progressTrack: { height: 5, background: "#e2e8f0", borderRadius: 99, overflow: "hidden" },
  progressBar: { height: "100%", borderRadius: 99, transition: "width 0.4s ease" },
  projectDates: { flexWrap: "wrap", marginTop: "auto", fontSize: 12, color: "#94a3b8", display: "flex", gap: 10 },
  newProjectButton: { padding: "8px 16px", background: "#0891b2", color: "#fff", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13, fontWeight: 600 },
};