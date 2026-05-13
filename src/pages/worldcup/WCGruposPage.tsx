import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupGroupTable } from "@/components/worldcup";
import { useWorldCupTeamsByGroup } from "@/hooks/useWorldCup";

const GROUPS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];

const GroupBlock = ({ letter }: { letter: string }) => {
  const { data: teams } = useWorldCupTeamsByGroup(letter);
  const standings = (teams || []).map((team, i) => ({
    position: i + 1,
    team: { name: team.name, flag: team.flag_emoji, code: team.code },
    played: 0, won: 0, drawn: 0, lost: 0,
    goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0,
  }));
  if (standings.length === 0) return null;
  return <WorldCupGroupTable groupLetter={letter} standings={standings} />;
};

const WCGruposPage = () => (
  <WorldCupPageShell title="Tabela de Grupos" subtitle="12 grupos · classificação ao vivo">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
      {GROUPS.map((g) => <GroupBlock key={g} letter={g} />)}
    </div>
  </WorldCupPageShell>
);

export default WCGruposPage;
