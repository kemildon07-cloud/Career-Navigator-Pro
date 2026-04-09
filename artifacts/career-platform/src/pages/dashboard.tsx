import { useGetDashboardSummary } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Users, BookOpen, Map, Layers, TrendingUp, Award, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

const COLORS = ["hsl(160,84%,39%)", "hsl(221,83%,53%)", "hsl(43,74%,66%)", "hsl(27,87%,67%)", "hsl(283,39%,53%)", "hsl(354,70%,54%)"];

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();
  const [, navigate] = useLocation();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      </div>
    );
  }

  const stats = [
    { label: "Total Employees", value: summary?.totalEmployees ?? 0, icon: Users, color: "text-primary", href: "/employees" },
    { label: "Skills in Catalog", value: summary?.totalSkills ?? 0, icon: Layers, color: "text-blue-500", href: "/skills" },
    { label: "Training Programs", value: summary?.totalTrainingPrograms ?? 0, icon: BookOpen, color: "text-amber-500", href: "/training" },
    { label: "Career Paths", value: summary?.totalCareerPaths ?? 0, icon: Map, color: "text-purple-500", href: "/career-paths" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Organization-wide career development at a glance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(stat.href)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="text-3xl font-bold">{stat.value}</div>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Department Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={summary?.departmentBreakdown ?? []}>
                <XAxis dataKey="department" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(160,84%,39%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Skills by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={summary?.topSkillCategories ?? []}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  dataKey="count"
                  nameKey="category"
                >
                  {(summary?.topSkillCategories ?? []).map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1 mt-2">
              {(summary?.topSkillCategories ?? []).slice(0, 4).map((cat, i) => (
                <div key={cat.category} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-muted-foreground">{cat.category}</span>
                  </div>
                  <span className="font-medium">{cat.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-500" />
              Average Performance Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 mb-3">
              <span className="text-4xl font-bold">
                {summary?.averagePerformanceScore?.toFixed(1) ?? "—"}
              </span>
              <span className="text-muted-foreground text-sm mb-1">/ 5.0</span>
            </div>
            <Progress value={((summary?.averagePerformanceScore ?? 0) / 5) * 100} className="h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Training Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 mb-3">
              <span className="text-4xl font-bold">
                {summary?.trainingCompletionRate?.toFixed(0) ?? "0"}%
              </span>
            </div>
            <Progress value={summary?.trainingCompletionRate ?? 0} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {summary?.trainingCompletionRate?.toFixed(0) ?? 0}% of training enrollments completed
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button variant="outline" className="justify-start gap-2" onClick={() => navigate("/employees")}>
              <Users className="h-4 w-4 text-primary" />
              View Employees
            </Button>
            <Button variant="outline" className="justify-start gap-2" onClick={() => navigate("/training")}>
              <BookOpen className="h-4 w-4 text-amber-500" />
              Training Catalog
            </Button>
            <Button variant="outline" className="justify-start gap-2" onClick={() => navigate("/career-paths")}>
              <Map className="h-4 w-4 text-purple-500" />
              Career Paths
            </Button>
            <Button variant="outline" className="justify-start gap-2" onClick={() => navigate("/skills")}>
              <Layers className="h-4 w-4 text-blue-500" />
              Skills Directory
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
