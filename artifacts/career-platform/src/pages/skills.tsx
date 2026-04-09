import { useListSkills } from "@workspace/api-client-react";
import { Layers, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

function demandColor(level: string) {
  switch (level) {
    case "high": return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "medium": return "bg-amber-100 text-amber-700 border-amber-200";
    default: return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

export default function Skills() {
  const { data: skills, isLoading } = useListSkills();
  const [search, setSearch] = useState("");

  const filtered = (skills ?? []).filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.category.toLowerCase().includes(search.toLowerCase())
  );

  const grouped: Record<string, typeof filtered> = {};
  for (const skill of filtered) {
    if (!grouped[skill.category]) grouped[skill.category] = [];
    grouped[skill.category].push(skill);
  }

  const highDemandCount = (skills ?? []).filter((s) => s.demandLevel === "high").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Skills Directory</h1>
        <p className="text-muted-foreground mt-1">
          {skills?.length ?? 0} skills cataloged · {highDemandCount} high demand
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-testid="input-search"
        />
      </div>

      {isLoading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="text-center py-16">
          <Layers className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No skills found</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).sort().map(([category, categorySkills]) => (
            <Card key={category}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center justify-between">
                  {category}
                  <span className="font-normal normal-case text-xs">{categorySkills.length} skills</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {categorySkills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex items-start gap-3 p-3 rounded-lg border bg-card/50 hover:border-primary/30 transition-colors"
                      data-testid={`card-skill-${skill.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{skill.name}</p>
                        {skill.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{skill.description}</p>
                        )}
                        <Badge
                          variant="outline"
                          className={`text-xs mt-1.5 border ${demandColor(skill.demandLevel)}`}
                        >
                          {skill.demandLevel} demand
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
