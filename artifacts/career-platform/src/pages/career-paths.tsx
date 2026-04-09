import { useListCareerPaths } from "@workspace/api-client-react";
import { Map, Clock, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CareerPaths() {
  const { data: paths, isLoading } = useListCareerPaths();
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");

  const departments = Array.from(new Set((paths ?? []).map((p) => p.department))).sort();

  const filtered = (paths ?? []).filter((p) => {
    const matchesSearch =
      p.fromRole.toLowerCase().includes(search.toLowerCase()) ||
      p.toRole.toLowerCase().includes(search.toLowerCase()) ||
      p.department.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === "all" || p.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const grouped: Record<string, typeof filtered> = {};
  for (const path of filtered) {
    if (!grouped[path.department]) grouped[path.department] = [];
    grouped[path.department].push(path);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Career Paths</h1>
        <p className="text-muted-foreground mt-1">{paths?.length ?? 0} defined career progressions</p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search roles or departments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="text-center py-16">
          <Map className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No career paths found</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).sort().map(([department, deptPaths]) => (
            <div key={department}>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">{department}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {deptPaths.map((path) => (
                  <Card key={path.id} className="hover:shadow-md transition-shadow" data-testid={`card-path-${path.id}`}>
                    <CardContent className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="font-semibold text-sm">{path.fromRole}</span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="font-semibold text-sm text-primary">{path.toRole}</span>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{path.typicalTimelineMonths} months typical timeline</span>
                      </div>

                      {path.description && (
                        <p className="text-xs text-muted-foreground mb-3">{path.description}</p>
                      )}

                      {path.requiredSkills.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1.5">Required Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {path.requiredSkills.map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
