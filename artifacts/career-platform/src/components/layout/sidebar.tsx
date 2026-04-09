import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, BookOpen, Map, Target, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Employees", href: "/employees", icon: Users },
  { name: "Skills Directory", href: "/skills", icon: Layers },
  { name: "Training Catalog", href: "/training", icon: BookOpen },
  { name: "Career Paths", href: "/career-paths", icon: Map },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <div className="flex h-full w-64 flex-col bg-sidebar border-r border-sidebar-border">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-sidebar-border">
        <Target className="h-6 w-6 text-sidebar-primary mr-3" />
        <span className="text-lg font-semibold text-sidebar-foreground tracking-tight">GrowthHub</span>
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto pt-6 px-4 pb-4">
        <nav className="flex-1 space-y-1">
          {navigation.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                    isActive ? "text-sidebar-primary-foreground" : "text-sidebar-foreground/50 group-hover:text-sidebar-accent-foreground"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-foreground font-semibold">
            HR
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-sidebar-foreground">HR Admin</p>
            <p className="text-xs text-sidebar-foreground/50">admin@company.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}
