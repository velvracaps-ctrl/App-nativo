import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FlagBadge } from "@/components/worldcup/FlagBadge";

interface TeamStanding {
  position: number;
  team: {
    name: string;
    flag: string;
    code: string;
  };
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

interface WorldCupGroupTableProps {
  groupLetter: string;
  standings: TeamStanding[];
}

export const WorldCupGroupTable = ({ 
  groupLetter = "A", 
  standings = []
}: Partial<WorldCupGroupTableProps>) => {
  if (standings.length === 0) {
    return (
      <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-primary/[0.03] via-background to-background">
        <div className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-primary/50" />
        <div className="p-4 pl-[14px] border-b border-border/40">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/80">Fase de Grupos</p>
          <h3 className="mt-0.5 text-base font-bold text-foreground">Grupo {groupLetter}</h3>
        </div>
        <div className="p-6 text-center text-muted-foreground">
          <p className="text-sm">Classificação ainda não disponível</p>
          <p className="text-xs mt-1 text-muted-foreground/60">Dados serão preenchidos quando os jogos começarem</p>
        </div>
      </Card>
    );
  }
  return (
    <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-primary/[0.03] via-background to-background">
      <div className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-primary/50" />
      <div className="p-4 pl-[14px] border-b border-border/40">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/80">Fase de Grupos</p>
        <h3 className="mt-0.5 text-base font-bold text-foreground">Grupo {groupLetter}</h3>
      </div>
      
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-border/40">
            <TableHead className="w-8 text-[10px] uppercase tracking-wider">#</TableHead>
            <TableHead className="text-[10px] uppercase tracking-wider">Seleção</TableHead>
            <TableHead className="text-center w-10 text-[10px] uppercase tracking-wider">J</TableHead>
            <TableHead className="text-center w-10 text-[10px] uppercase tracking-wider">V</TableHead>
            <TableHead className="text-center w-10 text-[10px] uppercase tracking-wider">E</TableHead>
            <TableHead className="text-center w-10 text-[10px] uppercase tracking-wider">D</TableHead>
            <TableHead className="text-center w-12 text-[10px] uppercase tracking-wider">SG</TableHead>
            <TableHead className="text-center w-10 text-[10px] uppercase tracking-wider font-bold text-primary/80">P</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {standings.map((standing) => (
            <TableRow 
              key={standing.team.code}
              className={`border-border/30 ${standing.position <= 2 ? "bg-primary/[0.04]" : ""}`}
            >
              <TableCell className="font-medium">
                <div className={`
                  w-6 h-6 rounded-md flex items-center justify-center font-mono text-[11px] font-semibold
                  ${standing.position <= 2 ? "bg-primary/15 text-primary border border-primary/30" : "bg-muted/40 text-muted-foreground border border-border/30"}
                `}>
                  {standing.position}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <FlagBadge code={standing.team.code} emoji={standing.team.flag} size="sm" />
                  <span className="font-semibold text-foreground text-[13px] hidden sm:inline">{standing.team.name}</span>
                </div>
              </TableCell>
              <TableCell className="text-center text-muted-foreground tabular-nums">{standing.played}</TableCell>
              <TableCell className="text-center text-muted-foreground tabular-nums">{standing.won}</TableCell>
              <TableCell className="text-center text-muted-foreground tabular-nums">{standing.drawn}</TableCell>
              <TableCell className="text-center text-muted-foreground tabular-nums">{standing.lost}</TableCell>
              <TableCell className="text-center">
                <span className={`
                  font-medium tabular-nums
                  ${standing.goalDifference > 0 ? "text-primary" : standing.goalDifference < 0 ? "text-destructive/80" : "text-muted-foreground"}
                `}>
                  {standing.goalDifference > 0 ? "+" : ""}{standing.goalDifference}
                </span>
              </TableCell>
              <TableCell className="text-center font-bold text-foreground tabular-nums">{standing.points}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
};
