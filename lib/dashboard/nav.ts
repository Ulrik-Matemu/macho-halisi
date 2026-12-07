import { Compass, Map, MapPin, Hotel, Users, Inbox, BarChart3, Activity, type LucideIcon } from "lucide-react";
import { UserRole } from "@/lib/auth/types";
import type { TourTarget } from "@/lib/dashboard/help/targets";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Matches this item as active for any nested route (e.g. /itineraries/:id). */
  matchPrefix?: boolean;
  /** Only shown to these roles; omit to show to everyone. */
  roles?: UserRole[];
  /** Key into the Sidebar's badge counts (e.g. new enquiries). */
  badge?: "newEnquiries";
  /** Anchor used by the in-dashboard tours (see lib/dashboard/help/targets.ts). */
  tour: TourTarget;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: Compass, tour: "nav-overview" },
  { href: "/dashboard/itineraries", label: "Itineraries", icon: Map, matchPrefix: true, tour: "nav-itineraries" },
  { href: "/dashboard/destinations", label: "Destinations", icon: MapPin, matchPrefix: true, tour: "nav-destinations" },
  { href: "/dashboard/accommodations", label: "Accommodations", icon: Hotel, matchPrefix: true, tour: "nav-accommodations" },
  { href: "/dashboard/enquiries", label: "Enquiries", icon: Inbox, matchPrefix: true, roles: ["ADMIN"], badge: "newEnquiries", tour: "nav-enquiries" },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, matchPrefix: true, roles: ["ADMIN"], tour: "nav-analytics" },
  { href: "/dashboard/monitoring", label: "Monitoring", icon: Activity, matchPrefix: true, roles: ["ADMIN"], tour: "nav-monitoring" },
  { href: "/dashboard/users", label: "Users", icon: Users, matchPrefix: true, roles: ["ADMIN"], tour: "nav-users" },
];

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.matchPrefix) return pathname.startsWith(item.href);
  return pathname === item.href;
}
