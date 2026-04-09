import { useState } from "react";
import { useListTrainingPrograms } from "@workspace/api-client-react";
import { BookOpen, Search, Clock, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function levelColor(level: string) {
  switch (level) {
    case "advanced": return "bg-purple-100 text-purple-700 border-purple-200";
    case "intermediate": return "bg-blue-100 text-blue-700 border-blue-200";
    default: return "bg-emerald-100 text-emerald-700 border-emerald-200";
  }
}

function formatColor(format: string) {
  switch (format) {
    case "in-person": return "bg-amber-100 text-amber-700";
    case "hybrid": return "bg-cyan-100 text-cyan-700";
    default: return "bg-gray-100 text-gray-700";
  }
}

export default function Training() {
  const { data: programs, isLoading } = useListTrainingPrograms();
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [formatFilter, setFormatFilter] = useState("all");

  const filtered = (programs ?? []).filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      p.provider.toLowerCase().includes(search.toLowerCase());
    const matchesLevel = levelFilter === "all" || p.level === levelFilter;
    const matchesFormat = formatFilter === "all" || p.format === formatFilter;
    return matchesSearch && matchesLevel && matchesFormat;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Training Catalog</h1>
        <p className="text-muted-foreground mt-1">{programs?.length ?? 0} programs available</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search programs, providers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={levelFilter} onValueChange={setLevelFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="beginner">Beginner</SelectItem>
            <SelectItem value="intermediate">Intermediate</SelectItem>
            <SelectItem value="advanced">Advanced</SelectItem>
          </SelectContent>
        </Select>
        <Select value={formatFilter} onValueChange={setFormatFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Formats</SelectItem>
            <SelectItem value="online">Online</SelectItem>
            <SelectItem value="in-person">In-Person</SelectItem>
            <SelectItem value="hybrid">Hybrid</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No programs found matching your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((program) => (
            <Card key={program.id} className="hover:shadow-md transition-shadow" data-testid={`card-program-${program.id}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold leading-snug">{program.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{program.description}</p>
                <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{program.durationHours}h</span>
                  <span className="text-border">·</span>
                  <Users className="h-3.5 w-3.5" />
                  <span>{program.provider}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="outline" className={`text-xs border ${levelColor(program.level)}`}>
                    {program.level}
                  </Badge>
                  <Badge variant="secondary" className={`text-xs ${formatColor(program.format)}`}>
                    {program.format}
                  </Badge>
                  {program.skillName && (
                    <Badge variant="outline" className="text-xs">
                      {program.skillName}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
