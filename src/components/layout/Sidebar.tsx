import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { APP_AUTHOR, APP_VERSION, NAVIGATION_ITEMS, PERSONAL_NAVIGATION_ITEMS, getVisibleNavigation, flattenNavigation, type NavigationItem } from '../../config/navigation';
import './Sidebar.css';

const paths: Record<string, string> = {
  sparkles: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',
  dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  association: 'M3 9l9-6 9 6H3M5 10v9m7-9v9m7-9v9M3 21h18',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8-8a4 4 0 0 1 0 8m5 10v-2a4 4 0 0 0-3-4',
  user: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  history: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-16v6l4 2',
  building: 'M5 22V3h14v19M9 7h1m4 0h1m-6 5h1m4 0h1m-6 5h1m4 0h1',
  wallet: 'M3 5h18v14H3zM16 10h5v5h-5z', coins: 'M12 2v20m5-16H9a4 4 0 0 0 0 8h6a4 4 0 0 1 0 8H7',
  chart: 'M3 3v18h18M7 16l5-6 4 3 5-7', 'credit-card': 'M3 5h18v14H3zM3 10h18m-14 5h4',
  settings: 'M12 3v3m0 12v3M3 12h3m12 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10',
  folder: 'M3 5h7l3 3h8v12H3Z', message: 'M3 4h18v13H9l-6 4z', mail: 'M3 5h18v14H3zM3 5l9 8 9-8',
  bell: 'M5 17h14l-2-4V8a5 5 0 0 0-10 0v5Zm5 3h4', key: 'M8 14a6 6 0 1 1 6-6l8 8-4 4-2-2-2 2-3-3Z',
  file: 'M5 2h9l5 5v15H5Zm9 0v6h5M8 13h8m-8 4h8', link: 'M10 13l4-4m-6 7-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 1 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0',
  shield: 'M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6Zm-4 10 3 3 5-6', 'user-check': 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 21v-2a6 6 0 0 1 6-6h3m3 5 3 3 5-6',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-12v7m0-11v1', logout: 'M10 3H3v18h7m4-15 6 6-6 6m-7-6h13', chevron: 'm9 6 6 6-6 6', menu: 'M4 6h16M4 12h16M4 18h16', close: 'm6 6 12 12M18 6 6 18', collapse: 'M3 3h18v18H3zM9 3v18m7-13-4 4 4 4',
};
export function NavigationIcon({ name }: { name: string }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] ?? paths.file}/></svg>;
}

interface SidebarProps { associationId?: number | null; isMobile: boolean; isTablet: boolean; }

export default function Sidebar({ associationId, isMobile, isTablet }: SidebarProps) {
  const { role, logout } = useAuth();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = useMemo(() => getVisibleNavigation(NAVIGATION_ITEMS, role, associationId), [role, associationId]);
  const personal = useMemo(() => getVisibleNavigation(PERSONAL_NAVIGATION_ITEMS, role), [role]);
  const active = [...flattenNavigation(items), ...personal].filter(item => item.path && (pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path + '/')) || (item.id === 'contribution-tracking' && pathname.startsWith('/cotisations/suivi/')))).sort((a,b) => (b.path?.length ?? 0) - (a.path?.length ?? 0))[0]?.id;
  const parent = items.find(item => item.children?.some(child => child.id === active))?.id;
  const [expanded, setExpanded] = useState<string | undefined>(parent);
  useEffect(() => { setExpanded(parent); setMobileOpen(false); }, [pathname, parent]);
  useEffect(() => {
    if (!mobileOpen) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setMobileOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [mobileOpen]);
  const compact = collapsed && !isMobile;
  const roleLabel = role === 'SUPER_ADMIN' ? 'Super Admin' : role === 'ADMIN' ? 'Admin' : 'Utilisateur';
  const renderLink = (item: NavigationItem, child = false) => item.path && (
    <Link key={item.id} to={item.path} title={compact ? item.label : undefined} aria-label={item.label} aria-current={active === item.id ? 'page' : undefined} onClick={() => setMobileOpen(false)} className={`pottal-nav-link ${child ? 'pottal-nav-child' : ''} ${active === item.id ? 'is-active' : ''} ${item.id === 'ai' ? 'is-ai' : ''}`}>
      <NavigationIcon name={item.icon}/>{!compact && <span>{item.label}</span>}
    </Link>
  );
  return <>
    {isMobile && <header className="pottal-nav-mobile"><Link to="/"><img src="/favicon.svg" alt=""/>POTTAL_AI</Link><button type="button" aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={mobileOpen} aria-controls="pottal-sidebar" onClick={() => setMobileOpen(!mobileOpen)}><NavigationIcon name={mobileOpen ? 'close' : 'menu'}/></button></header>}
    {isMobile && mobileOpen && <button type="button" className="pottal-nav-overlay" aria-label="Fermer le menu" onClick={() => setMobileOpen(false)}/>}
    {(!isMobile || mobileOpen) && <aside id="pottal-sidebar" className={`pottal-sidebar ${compact ? 'is-compact' : ''} ${isMobile ? 'is-mobile' : ''} ${isTablet ? 'is-tablet' : ''}`}>
      <div className="pottal-nav-brand"><div className="pottal-nav-brand-row">{!compact && <Link to="/"><img src="/favicon.svg" alt=""/><strong>POTTAL_AI</strong></Link>}{!isMobile && <button type="button" title={compact ? 'Développer le menu' : 'Réduire le menu'} aria-label={compact ? 'Développer le menu' : 'Réduire le menu'} aria-expanded={!compact} onClick={() => setCollapsed(!collapsed)}><NavigationIcon name="collapse"/></button>}</div>{!compact && role && <span className={`pottal-nav-role role-${role}`}>{roleLabel}</span>}</div>
      <nav className="pottal-nav-scroll" aria-label="Navigation principale">
        {items.map(item => item.children ? <section key={item.id} className="pottal-nav-group"><button type="button" className={`pottal-nav-link ${parent === item.id ? 'is-parent-active' : ''}`} aria-label={item.label} title={compact ? item.label : undefined} aria-expanded={!compact && expanded === item.id} aria-controls={`nav-${item.id}`} onClick={() => { if (compact) { setCollapsed(false); setExpanded(item.id); } else setExpanded(expanded === item.id ? undefined : item.id); }}><NavigationIcon name={item.icon}/>{!compact && <><span>{item.label}</span><span className={`pottal-nav-chevron ${expanded === item.id ? 'is-open' : ''}`}><NavigationIcon name="chevron"/></span></>}</button><div id={`nav-${item.id}`} hidden={compact || expanded !== item.id} className="pottal-nav-children">{item.children.map(child => renderLink(child, true))}</div></section> : renderLink(item))}
      </nav>
      <footer className="pottal-nav-footer">{personal.map(item => renderLink(item))}<button type="button" className="pottal-nav-link is-logout" title="Déconnexion" aria-label="Déconnexion" onClick={logout}><NavigationIcon name="logout"/>{!compact && <span>Déconnexion</span>}</button><div className="pottal-nav-version">{!compact && <span>POTTAL_AI</span>}<span>{APP_VERSION} · <strong>{APP_AUTHOR}</strong></span></div></footer>
    </aside>}
  </>;
}
