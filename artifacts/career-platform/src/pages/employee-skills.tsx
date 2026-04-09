import { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetEmployee,
  useGetEmployeeSkills,
  useListSkills,
  useUpsertEmployeeSkill,
  getGetEmployeeSkillsQueryKey,
  getGetEmployeeQueryKey,
  getListSkillsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const levelLabels = ["", "Beginner", "Basic", "Intermediate", "Advanced", "Expert"];

function demandColor(level: string) {
  switch (level) {
    case "high": return "text-emerald-700 bg-emerald-50 border-emerald-200";
    case "medium": return "text-amber-700 bg-amber-50 border-amber-200";
    default: return "text-gray-600 bg-gray-50 border-gray-200";
  }
}

export default function EmployeeSkills() {
  const params = useParams<{ id: string }>();
  const employeeId = parseInt(params.id ?? "0", 10);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [selectedSkillId, setSelectedSkillId] = useState<number | null>(null);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [targetLevel, setTargetLevel] = useState<number>(3);

  const { data: employee } = useGetEmployee(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeQueryKey(employeeId) },
  });
  const { data: empSkills, isLoading } = useGetEmployeeSkills(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeSkillsQueryKey(employeeId) },
  });
  const { data: allSkills } = useListSkills({
    query: { queryKey: getListSkillsQueryKey() },
  });

  const upsertSkill = useUpsertEmployeeSkill();

  const existingSkillIds = new Set((empSkills ?? []).map((s) => s.skillId));
  const availableSkills = (allSkills ?? []).filter((s) => !existingSkillIds.has(s.id));

  const groupedSkills: Record<string, typeof empSkills[0][]> = {};
  for (const skill of empSkills ?? []) {
    if (!groupedSkills[skill.category]) groupedSkills[skill.category] = [];
    groupedSkills[skill.category].push(skill);
  }

  function handleAddSkill() {
    if (!selectedSkillId) return;
    upsertSkill.mutate(
      { employeeId, data: { skillId: selectedSkillId, currentLevel, targetLevel } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetEmployeeSkillsQueryKey(employeeId) });
          toast({ title: "Skill added successfully" });
          setOpen(false);
          setSelectedSkillId(null);
          setCurrentLevel(1);
          setTargetLevel(3);
        },
        onError: () => toast({ title: "Failed to add skill", variant: "destructive" }),
      }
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

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Skill Assessment</h1>
          <p className="text-muted-foreground mt-1">{employee?.name} · {(empSkills ?? []).length} skills tracked</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Skill
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Skill Assessment</DialogTitle>
            </DialogHeader>
            <div className="space-y-5 mt-2">
              <div className="space-y-2">
                <Label>Skill</Label>
                <Select onValueChange={(v) => setSelectedSkillId(parseInt(v, 10))}>
                  <SelectTrigger data-testid="select-skill">
                    <SelectValue placeholder="Choose a skill..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSkills.map((skill) => (
                      <SelectItem key={skill.id} value={String(skill.id)}>
                        {skill.name} — {skill.category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <Label>Current Level: {levelLabels[currentLevel]} ({currentLevel}/5)</Label>
                <Slider
                  min={1} max={5} step={1}
                  value={[currentLevel]}
                  onValueChange={([v]) => setCurrentLevel(v)}
                />
              </div>
              <div className="space-y-3">
                <Label>Target Level: {levelLabels[targetLevel]} ({targetLevel}/5)</Label>
                <Slider
                  min={1} max={5} step={1}
                  value={[targetLevel]}
                  onValueChange={([v]) => setTargetLevel(v)}
                />
              </div>
              <Button
                onClick={handleAddSkill}
                disabled={!selectedSkillId || upsertSkill.isPending}
                className="w-full"
                data-testid="button-submit"
              >
                {upsertSkill.isPending ? "Adding..." : "Add Skill"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : Object.keys(groupedSkills).length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground">No skills tracked yet. Add the first skill assessment.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedSkills).sort().map(([category, skills]) => (
            <Card key={category}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{category}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-4">
                {skills.map((skill) => {
                  const hasGap = skill.targetLevel !== null && skill.targetLevel > skill.currentLevel;
                  const gap = hasGap ? (skill.targetLevel! - skill.currentLevel) : 0;
                  return (
                    <div key={skill.skillId} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{skill.skillName}</span>
                          {hasGap && (
                            <Badge variant="outline" className="text-xs text-rose-600 border-rose-200 bg-rose-50">
                              Gap: {gap}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>Current: <strong>{levelLabels[skill.currentLevel]}</strong></span>
                          {skill.targetLevel && (
                            <span className="text-primary">Target: <strong>{levelLabels[skill.targetLevel]}</strong></span>
                          )}
                        </div>
                      </div>
                      <div className="relative">
                        <Progress
                          value={(skill.currentLevel / 5) * 100}
                          className="h-2"
                        />
                        {skill.targetLevel && (
                          <div
                            className="absolute top-0 h-2 border-r-2 border-primary/60"
                            style={{ left: `${(skill.targetLevel / 5) * 100}%` }}
                          />
                        )}
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground px-0.5">
                        {[1,2,3,4,5].map((l) => (
                          <span key={l} className={skill.currentLevel >= l ? "text-primary font-medium" : ""}>
                            {levelLabels[l]}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
