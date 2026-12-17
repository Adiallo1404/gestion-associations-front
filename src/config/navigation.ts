import type { GlobalRole } from "../hooks/useRole";

export interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  path?: string;
  roles?: readonly GlobalRole[];
  children?: readonly NavigationItem[];
}

const ADMIN_ROLES: readonly GlobalRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
];

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  {
    id: "ai",
    label: "Pottal AI",
    icon: "sparkles",
    path: "/ai",
  },
  {
    id: "dashboard",
    label: "Tableau de bord",
    icon: "dashboard",
    path: "/",
  },
  {
    id: "association-management",
    label: "Vie associative",
    icon: "association",
    children: [
      {
        id: "associations",
        label: "Associations",
        icon: "association",
        path: "/associations",
      },
      {
        id: "members",
        label: "Membres",
        icon: "users",
        path: "/members",
      },
      {
        id: "member-history",
        label: "Historique des membres",
        icon: "history",
        path: "/member-histories",
      },
      {
        id: "board",
        label: "Bureau associatif",
        icon: "building",
        path: "/bureaux",
      },
    ],
  },
  {
    id: "finance",
    label: "Finances",
    icon: "wallet",
    children: [
      {
        id: "financial-summary",
        label: "Synthèse financière",
        icon: "chart",
        path: "/finances",
        roles: ADMIN_ROLES,
      },
      {
        id: "exchange-rates",
        label: "Taux de change",
        icon: "coins",
        path: "/finances/taux",
        roles: ADMIN_ROLES,
      },
      {
        id: "contributions",
        label: "Cotisations",
        icon: "coins",
        path: "/cotisations",
      },
      {
        id: "contribution-tracking",
        label: "Suivi des cotisations",
        icon: "chart",
        roles: ADMIN_ROLES,
      },
      {
        id: "payments",
        label: "Paiements",
        icon: "credit-card",
        path: "/paiements",
        roles: ADMIN_ROLES,
      },
      {
        id: "contribution-settings",
        label: "Paramètres de cotisation",
        icon: "settings",
        path: "/cotisation-configs",
        roles: ADMIN_ROLES,
      },
    ],
  },
  {
    id: "projects",
    label: "Projets",
    icon: "folder",
    path: "/projets",
  },
  {
    id: "communication",
    label: "Communication",
    icon: "message",
    children: [
      {
        id: "emails",
        label: "Emails envoyés",
        icon: "mail",
        path: "/emails-envoyes",
      },
      {
        id: "notifications",
        label: "Notifications",
        icon: "bell",
        path: "/notifications",
      },
      {
        id: "email-codes",
        label: "Codes de vérification email",
        icon: "key",
        path: "/email-codes",
      },
    ],
  },
  {
    id: "documents",
    label: "Documents",
    icon: "file",
    roles: ADMIN_ROLES,
    children: [
      {
        id: "document-library",
        label: "Bibliothèque de documents",
        icon: "file",
        path: "/documents",
      },
      {
        id: "sharing-links",
        label: "Liens de partage",
        icon: "link",
        path: "/liens-partage",
      },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    icon: "shield",
    roles: ADMIN_ROLES,
    children: [
      {
        id: "users",
        label: "Utilisateurs",
        icon: "users",
        path: "/users",
      },
      {
        id: "roles",
        label: "Rôles",
        icon: "shield",
        path: "/roles",
      },
      {
        id: "role-assignments",
        label: "Attributions des rôles",
        icon: "user-check",
        path: "/user-association-roles",
      },
    ],
  },
];

export const PERSONAL_NAVIGATION_ITEMS:
  readonly NavigationItem[] = [
    {
      id: "profile",
      label: "Mon profil",
      icon: "user",
      path: "/users/me",
    },
    {
      id: "about",
      label: "À propos",
      icon: "info",
      path: "/about",
    },
  ];

// Resolve routes that depend on the current association.
export function resolveNavigationPath(
  item: NavigationItem,
  role: GlobalRole | null | undefined,
  associationId?: number | null
): string | undefined {
  if (!role || (item.roles && !item.roles.includes(role))) {
    return undefined;
  }

  if (item.id === "contribution-tracking") {
    if (role === "SUPER_ADMIN") {
      return "/cotisations/suivi/select";
    }

    if (
      role === "ADMIN" &&
      typeof associationId === "number" &&
      Number.isSafeInteger(associationId) &&
      associationId > 0
    ) {
      return `/cotisations/suivi/${associationId}`;
    }

    return undefined;
  }

  return item.path;
}

// Filter navigation recursively according to the current role.
export function getVisibleNavigation(
  items: readonly NavigationItem[],
  role: GlobalRole | null | undefined,
  associationId?: number | null
): NavigationItem[] {
  if (!role) {
    return [];
  }

  const visibleItems: NavigationItem[] = [];

  for (const item of items) {
    if (item.roles && !item.roles.includes(role)) {
      continue;
    }

    if (item.children) {
      const children = getVisibleNavigation(
        item.children,
        role,
        associationId
      );

      if (children.length > 0) {
        visibleItems.push({
          ...item,
          children,
        });
      }

      continue;
    }

    const path = resolveNavigationPath(
      item,
      role,
      associationId
    );

    if (path) {
      visibleItems.push({
        ...item,
        path,
      });
    }
  }

  return visibleItems;
}

// Flatten visible links for module search.
export function flattenNavigation(
  items: readonly NavigationItem[]
): NavigationItem[] {
  return items.flatMap((item) =>
    item.children
      ? flattenNavigation(item.children)
      : item.path
        ? [item]
        : []
  );
}

export const APP_VERSION = "v3.0";
export const APP_AUTHOR = "AD,MD";