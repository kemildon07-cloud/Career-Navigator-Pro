import { useParams, useLocation } from "wouter";
import {
  useGetRecommendations,
  useGetEmployee,
  getGetRecommendationsQueryKey,
  getGetEmployeeQueryKey,
} from "@workspace/api-client-react";
import { ArrowLeft, TrendingUp, BookOpen, AlertTriangle, Lightbulb, Clock, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

const levelLabels = ["", "Beginner", "Basic", "Intermediate", "Advanced", "Expert"];

function demandBadge(level: string) {
  switch (level) {
    case "high": return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "medium": return "bg-amber-100 text-amber-700 border-amber-200";
    default: return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

export default function Recommendations() {
  const params = useParams<{ id: string }>();
  const employeeId = parseInt(params.id ?? "0", 10);
  const [, navigate] = useLocation();

  const { data: employee } = useGetEmployee(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeQueryKey(employeeId) },
  });
  const { data: recs, isLoading } = useGetRecommendations(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetRecommendationsQueryKey(employeeId) },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(`/employees/${employeeId}`)}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {employee?.name ?? "Employee"}
      </button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Personalized Recommendations</h1>
        <p className="text-muted-foreground mt-1">
          {recs?.employeeName} · {recs?.currentRole}
          {recs?.targetRole && <> &rarr; <span className="text-primary font-medium">{recs.targetRole}</span></>}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Career Paths */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              Career Path Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(recs?.careerPaths ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No career paths found for the current role</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recs?.careerPaths.map((path) => (
                  <div key={path.id} className="border rounded-lg p-4 hover:border-primary/30 transition-colors">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold">{path.fromRole}</span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold text-primary">{path.toRole}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">{path.department}</Badge>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {path.typicalTimelineMonths} months
                      </span>
                    </div>
                    {path.description && (
                      <p className="text-xs text-muted-foreground mb-3">{path.description}</p>
                    )}
                    {path.requiredSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {path.requiredSkills.map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Skill Gaps */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-rose-500" />
              Priority Skill Gaps
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(recs?.skillGaps ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No skill gaps identified — great work!</p>
            ) : (
              <div className="space-y-4">
                {recs?.skillGaps.map((gap) => (
                  <div key={gap.skillId}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{gap.skillName}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-xs border ${demandBadge(gap.demandLevel)}`}>
                          {gap.demandLevel} demand
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {levelLabels[gap.currentLevel]} → {levelLabels[gap.requiredLevel]}
                        </span>
                      </div>
                    </div>
                    <Progress value={(gap.currentLevel / gap.requiredLevel) * 100} className="h-1.5" />
                    <p className="text-xs text-muted-foreground mt-0.5">{gap.category} · Gap: {gap.gap} level{gap.gap !== 1 ? "s" : ""}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Growth Opportunities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Growth Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {(recs?.growthOpportunities ?? []).map((opp, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-primary">{i + 1}</span>
                  </div>
                  <span className="text-sm">{opp}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Recommended Training */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="h-4 w-4 text-blue-500" />
              Recommended Training Programs
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(recs?.recommendedTraining ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No specific training recommendations at this time</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recs?.recommendedTraining.map((program) => (
                  <div
                    key={program.id}
                    className="border rounded-lg p-4 hover:border-primary/30 transition-colors cursor-pointer"
                    onClick={() => navigate("/training")}
                  >
                    <h3 className="font-medium text-sm mb-1">{program.title}</h3>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{program.description}</p>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="secondary" className="text-xs">{program.level}</Badge>
                      <Badge variant="outline" className="text-xs">{program.format}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center">{program.durationHours}h</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate(`/employees/${employeeId}/training`)} className="gap-2">
          <BookOpen className="h-4 w-4" />
          Manage Training
        </Button>
        <Button variant="outline" onClick={() => navigate(`/employees/${employeeId}/skills`)} className="gap-2">
          <AlertTriangle className="h-4 w-4" />
          Update Skills
        </Button>
      </div>
    </div>
  );
}
