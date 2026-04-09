import { ReactNode } from "react";
import { AppSidebar } from "./sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar />
      <div className="flex w-0 flex-1 flex-col overflow-hidden">
        <main className="relative z-0 flex-1 overflow-y-auto focus:outline-none">
          <div className="p-8 max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
