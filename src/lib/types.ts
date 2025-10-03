export interface Config {
  name: string;
  shortname: string;
  url: string;
  prefix: string;
  description: string;
  sidebarGroups: SidebarGroup[];
  profile: Profile;
  links: Link;
}

export interface SidebarGroup {
  label: string;
  items: SidebarItem[];
}

export interface SidebarItem {
  label: string;
  description: string;
  href: string;
  icon: string;
  variant:
    | "ghost"
    | "link"
    | "default"
    | "secondary"
    | "destructive"
    | "outline"
    | null
    | undefined;
  showSidebar: boolean;
}

export interface Profile {
  avatarUrl: string;
  role: string;
  name: string;
}

export interface Link {
  github: string;
  twitter: string;
  docs: string;
  discord: string;
  sponsor: string;
}
