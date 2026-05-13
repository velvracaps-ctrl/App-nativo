import { Card } from "@/components/ui/card";
import { ChartBarsIcon } from "@/components/icons";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface ProfileSkillsRadarProps {
  stats: {
    winRate: number;
    totalBets: number;
    streak: number;
    consistency: number;
    avgOdds: number;
    roi: number;
  };
}

export const ProfileSkillsRadar = ({ stats }: ProfileSkillsRadarProps) => {
  // Normalize values to 0-100 scale
  const normalizeValue = (value: number, max: number, min: number = 0) => {
    return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  };

  const data = [
    {
      skill: "Precisão",
      value: normalizeValue(stats.winRate, 100),
      fullMark: 100,
      description: `${stats.winRate.toFixed(1)}%`,
    },
    {
      skill: "Volume",
      value: normalizeValue(stats.totalBets, 500),
      fullMark: 100,
      description: `${stats.totalBets} apostas`,
    },
    {
      skill: "Sequência",
      value: normalizeValue(stats.streak, 30),
      fullMark: 100,
      description: `${stats.streak} dias`,
    },
    {
      skill: "Consistência",
      value: normalizeValue(stats.consistency, 100),
      fullMark: 100,
      description: `${stats.consistency.toFixed(0)}%`,
    },
    {
      skill: "Odds Médias",
      value: normalizeValue(stats.avgOdds, 5, 1),
      fullMark: 100,
      description: `${stats.avgOdds.toFixed(2)}`,
    },
    {
      skill: "ROI",
      value: normalizeValue(stats.roi + 50, 100),
      fullMark: 100,
      description: `${stats.roi.toFixed(1)}%`,
    },
  ];

  const getOverallRating = () => {
    const avgScore = data.reduce((sum, d) => sum + d.value, 0) / data.length;
    if (avgScore >= 80) return { label: "Elite", color: "text-yellow-500" };
    if (avgScore >= 60) return { label: "Expert", color: "text-purple-500" };
    if (avgScore >= 40) return { label: "Intermediário", color: "text-blue-500" };
    if (avgScore >= 20) return { label: "Aprendiz", color: "text-emerald-500" };
    return { label: "Iniciante", color: "text-muted-foreground" };
  };

  const rating = getOverallRating();

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <ChartBarsIcon className="h-5 w-5 text-primary" />
          Habilidades
        </h3>
        <span className={`text-sm font-medium ${rating.color}`}>
          {rating.label}
        </span>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
            <PolarGrid 
              stroke="hsl(var(--border))" 
              strokeOpacity={0.5}
            />
            <PolarAngleAxis 
              dataKey="skill" 
              tick={{ 
                fill: "hsl(var(--muted-foreground))", 
                fontSize: 11,
                fontWeight: 500
              }}
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 100]} 
              tick={false}
              axisLine={false}
            />
            <Radar
              name="Habilidades"
              dataKey="value"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary))"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload;
                  return (
                    <div className="bg-popover border rounded-lg px-3 py-2 shadow-lg">
                      <p className="font-medium text-sm">{item.skill}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Legend */}
      <div className="grid grid-cols-3 gap-2 mt-2">
        {data.map((item) => (
          <div key={item.skill} className="text-center">
            <p className="text-xs text-muted-foreground">{item.skill}</p>
            <p className="text-sm font-medium">{item.description}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};
