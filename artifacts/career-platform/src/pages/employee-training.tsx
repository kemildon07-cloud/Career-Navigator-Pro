import { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetEmployee,
  useGetEmployeeTraining,
  useListTrainingPrograms,
  useEnrollEmployeeInTraining,
  useUpdateTrainingStatus,
  getGetEmployeeTrainingQueryKey,
  getGetEmployeeQueryKey,
  getListTrainingProgramsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Plus, CheckCircle, Clock, PlayCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

function statusIcon(status: string) {
  switch (status) {
    case "completed": return <CheckCircle className="h-4 w-4 text-emerald-500" />;
    case "in-progress": return <PlayCircle className="h-4 w-4 text-blue-500" />;
    default: return <Clock className="h-4 w-4 text-amber-500" />;
  }
}

function statusBadge(status: string) {
  switch (status) {
    case "completed": return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "in-progress": return "bg-blue-100 text-blue-700 border-blue-200";
    case "enrolled": return "bg-amber-100 text-amber-700 border-amber-200";
    default: return "bg-gray-100 text-gray-700";
  }
}

export default function EmployeeTraining() {
  const params = useParams<{ id: string }>();
  const employeeId = parseInt(params.id ?? "0", 10);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [selectedProgramId, setSelectedProgramId] = useState<number | null>(null);

  const { data: employee } = useGetEmployee(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeQueryKey(employeeId) },
  });
  const { data: trainings, isLoading } = useGetEmployeeTraining(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeTrainingQueryKey(employeeId) },
  });
  const { data: programs } = useListTrainingPrograms({
    query: { queryKey: getListTrainingProgramsQueryKey() },
  });

  const enroll = useEnrollEmployeeInTraining();
  const updateStatus = useUpdateTrainingStatus();

  const enrolledIds = new Set((trainings ?? []).map((t) => t.programId));
  const availablePrograms = (programs ?? []).filter((p) => !enrolledIds.has(p.id));

  function handleEnroll() {
    if (!selectedProgramId) return;
    enroll.mutate(
      { employeeId, data: { programId: selectedProgramId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetEmployeeTrainingQueryKey(employeeId) });
          toast({ title: "Enrolled successfully" });
          setOpen(false);
          setSelectedProgramId(null);
        },
        onError: () => toast({ title: "Enrollment failed", variant: "destructive" }),
      }
    );
  }

  function handleUpdateStatus(programId: number, status: string) {
    updateStatus.mutate(
      { employeeId, programId, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetEmployeeTrainingQueryKey(employeeId) });
          toast({ title: `Status updated to ${status}` });
        },
      }
    );
  }

  const completed = (trainings ?? []).filter((t) => t.status === "completed");
  const active = (trainings ?? []).filter((t) => t.status !== "completed");

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(`/employees/${employeeId}`)}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {employee?.name ?? "Employee"}
      </button>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Training Progress</h1>
          <p className="text-muted-foreground mt-1">
            {employee?.name} · {completed.length} completed, {active.length} active
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Enroll in Training
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Enroll in Training Program</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <Select onValueChange={(v) => setSelectedProgramId(parseInt(v, 10))}>
                <SelectTrigger data-testid="select-program">
                  <SelectValue placeholder="Select a program..." />
                </SelectTrigger>
                <SelectContent>
                  {availablePrograms.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.title} ({p.level})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={handleEnroll}
                disabled={!selectedProgramId || enroll.isPending}
                className="w-full"
                data-testid="button-enroll"
              >
                {enroll.isPending ? "Enrolling..." : "Enroll"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : (trainings ?? []).length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No training enrollments yet</p>
        </div>
      ) : (
        <div className="space-y-6">
          {active.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Active</h2>
              <div className="space-y-3">
                {active.map((t) => (
                  <Card key={t.id}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {statusIcon(t.status)}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium">{t.programTitle}</h3>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusBadge(t.status)}`}>
                                {t.status}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                Enrolled {new Date(t.enrolledAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="mt-3 space-y-1">
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span>Progress</span>
                                <span>{t.progress}%</span>
                              </div>
                              <Progress value={t.progress} className="h-1.5" />
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {t.status === "enrolled" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUpdateStatus(t.programId, "in-progress")}
                            >
                              Start
                            </Button>
                          )}
                          {t.status === "in-progress" && (
                            <Button
                              size="sm"
                              onClick={() => handleUpdateStatus(t.programId, "completed")}
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {completed.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Completed</h2>
              <div className="space-y-3">
                {completed.map((t) => (
                  <Card key={t.id} className="opacity-80">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                        <div>
                          <h3 className="font-medium">{t.programTitle}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Completed {t.completedAt ? new Date(t.completedAt).toLocaleDateString() : ""}
                          </p>
                        </div>
                        <Badge variant="outline" className="ml-auto bg-emerald-50 text-emerald-700 border-emerald-200">
                          Done
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
