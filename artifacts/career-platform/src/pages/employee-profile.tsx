import { useParams, useLocation } from "wouter";
import {
  useGetEmployee,
  useGetEmployeeDashboard,
  useGetSkillGaps,
  useGetEmployeeTraining,
  getGetEmployeeQueryKey,
  getGetEmployeeDashboardQueryKey,
  getGetSkillGapsQueryKey,
  getGetEmployeeTrainingQueryKey,
} from "@workspace/api-client-react";
import { ArrowLeft, Star, BookOpen, Target, TrendingUp, AlertTriangle, Layers, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function statusColor(status: string) {
  switch (status) {
    case "completed": return "bg-emerald-100 text-emerald-700";
    case "in-progress": return "bg-blue-100 text-blue-700";
    case "enrolled": return "bg-amber-100 text-amber-700";
    default: return "bg-gray-100 text-gray-700";
  }
}

export default function EmployeeProfile() {
  const params = useParams<{ id: string }>();
  const employeeId = parseInt(params.id ?? "0", 10);
  const [, navigate] = useLocation();

  const { data: employee, isLoading: loadingEmp } = useGetEmployee(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeQueryKey(employeeId) },
  });
  const { data: dashboard, isLoading: loadingDash } = useGetEmployeeDashboard(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeDashboardQueryKey(employeeId) },
  });
  const { data: skillGaps } = useGetSkillGaps(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetSkillGapsQueryKey(employeeId) },
  });
  const { data: trainings } = useGetEmployeeTraining(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeTrainingQueryKey(employeeId) },
  });

  if (loadingEmp || loadingDash) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  if (!employee) {
    return <div className="text-center py-16 text-muted-foreground">Employee not found</div>;
  }

  const activeTrainings = (trainings ?? []).filter((t) => t.status === "in-progress" || t.status === "enrolled");

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate("/employees")}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Employees
      </button>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-start gap-5">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                {getInitials(employee.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{employee.name}</h1>
              <p className="text-muted-foreground">{employee.currentRole} · {employee.department}</p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="text-sm text-muted-foreground">{employee.email}</span>
                <span className="text-sm text-muted-foreground">·</span>
                <span className="text-sm text-muted-foreground">{employee.yearsExperience} yrs experience</span>
                {employee.performanceScore !== null && (
                  <>
                    <span className="text-sm text-muted-foreground">·</span>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-medium">{employee.performanceScore?.toFixed(1)}</span>
                    </div>
                  </>
                )}
              </div>
              {employee.targetRole && (
                <div className="mt-3 flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  <span className="text-sm">Target role: <span className="font-semibold text-primary">{employee.targetRole}</span></span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Skills Tracked", value: dashboard?.skillCount ?? 0, icon: Layers, color: "text-blue-500" },
          { label: "Avg Skill Level", value: `${dashboard?.averageSkillLevel ?? 0}/5`, icon: TrendingUp, color: "text-primary" },
          { label: "Active Trainings", value: dashboard?.activeTrainings ?? 0, icon: BookOpen, color: "text-amber-500" },
          { label: "Skill Gaps", value: dashboard?.skillGapCount ?? 0, icon: AlertTriangle, color: "text-rose-500" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <stat.icon className={`h-5 w-5 ${stat.color} mb-2`} />
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {dashboard?.readinessScore !== undefined && (
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Career Readiness Score</span>
              <span className="text-sm font-bold text-primary">{dashboard.readinessScore}%</span>
            </div>
            <Progress value={dashboard.readinessScore} className="h-2.5" />
            <p className="text-xs text-muted-foreground mt-2">
              Based on skills, training progress, and performance
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Top Skill Gaps</CardTitle>
              <Button variant="ghost" size="sm" className="text-xs gap-1" onClick={() => navigate(`/employees/${employeeId}/skills`)}>
                View all <ChevronRight className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {(skillGaps ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No skill gaps identified</p>
            ) : (
              <div className="space-y-3">
                {(skillGaps ?? []).slice(0, 4).map((gap) => (
                  <div key={gap.skillId}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{gap.skillName}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs px-1.5">{gap.demandLevel}</Badge>
                        <span className="text-xs text-muted-foreground">{gap.currentLevel}/{gap.requiredLevel}</span>
                      </div>
                    </div>
                    <Progress value={(gap.currentLevel / gap.requiredLevel) * 100} className="h-1.5" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Active Training</CardTitle>
              <Button variant="ghost" size="sm" className="text-xs gap-1" onClick={() => navigate(`/employees/${employeeId}/training`)}>
                View all <ChevronRight className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {activeTrainings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active training enrollments</p>
            ) : (
              <div className="space-y-3">
                {activeTrainings.slice(0, 4).map((t) => (
                  <div key={t.id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium truncate max-w-[200px]">{t.programTitle}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${statusColor(t.status)}`}>
                        {t.status}
                      </span>
                    </div>
                    <Progress value={t.progress} className="h-1.5" />
                    <p className="text-xs text-muted-foreground mt-0.5">{t.progress}% complete</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-3 flex-wrap">
        <Button onClick={() => navigate(`/employees/${employeeId}/recommendations`)} className="gap-2">
          <Target className="h-4 w-4" />
          View Recommendations
        </Button>
        <Button variant="outline" onClick={() => navigate(`/employees/${employeeId}/skills`)} className="gap-2">
          <Layers className="h-4 w-4" />
          Skill Assessment
        </Button>
        <Button variant="outline" onClick={() => navigate(`/employees/${employeeId}/training`)} className="gap-2">
          <BookOpen className="h-4 w-4" />
          Training Progress
        </Button>
      </div>
    </div>
  );
}
