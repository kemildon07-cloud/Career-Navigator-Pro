import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/layout/app-shell";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Employees from "@/pages/employees";
import EmployeeProfile from "@/pages/employee-profile";
import EmployeeSkills from "@/pages/employee-skills";
import EmployeeTraining from "@/pages/employee-training";
import Recommendations from "@/pages/recommendations";
import Training from "@/pages/training";
import CareerPaths from "@/pages/career-paths";
import Skills from "@/pages/skills";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <AppShell>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/employees" component={Employees} />
        <Route path="/employees/:id/skills" component={EmployeeSkills} />
        <Route path="/employees/:id/training" component={EmployeeTraining} />
        <Route path="/employees/:id/recommendations" component={Recommendations} />
        <Route path="/employees/:id" component={EmployeeProfile} />
        <Route path="/training" component={Training} />
        <Route path="/career-paths" component={CareerPaths} />
        <Route path="/skills" component={Skills} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
