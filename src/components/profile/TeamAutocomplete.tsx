import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { HeartIcon, LoaderIcon, SearchIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface Team {
  name: string;
  logo: string | null;
}

interface TeamAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const TeamAutocomplete = ({ value, onChange, placeholder = "Buscar time..." }: TeamAutocompleteProps) => {
  const [query, setQuery] = useState(value);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLogo, setSelectedLogo] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync query with external value
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Fetch logo for initial value
  useEffect(() => {
    const fetchInitialLogo = async () => {
      if (!value) {
        setSelectedLogo(null);
        return;
      }
      
      const { data } = await supabase
        .from("matches")
        .select("home_team, home_team_logo, away_team, away_team_logo")
        .or(`home_team.ilike.%${value}%,away_team.ilike.%${value}%`)
        .limit(1);

      if (data && data.length > 0) {
        const match = data[0];
        if (match.home_team?.toLowerCase().includes(value.toLowerCase())) {
          setSelectedLogo(match.home_team_logo);
        } else if (match.away_team?.toLowerCase().includes(value.toLowerCase())) {
          setSelectedLogo(match.away_team_logo);
        }
      }
    };

    fetchInitialLogo();
  }, [value]);

  // Search teams from matches
  useEffect(() => {
    const searchTeams = async () => {
      if (!query || query.length < 2) {
        setTeams([]);
        return;
      }

      setIsLoading(true);
      try {
        // Search in both home and away teams
        const { data: matches } = await supabase
          .from("matches")
          .select("home_team, home_team_logo, away_team, away_team_logo")
          .or(`home_team.ilike.%${query}%,away_team.ilike.%${query}%`)
          .limit(50);

        if (!matches) {
          setTeams([]);
          return;
        }

        // Extract unique teams
        const teamMap = new Map<string, string | null>();
        
        matches.forEach((match) => {
          if (match.home_team?.toLowerCase().includes(query.toLowerCase())) {
            teamMap.set(match.home_team, match.home_team_logo);
          }
          if (match.away_team?.toLowerCase().includes(query.toLowerCase())) {
            teamMap.set(match.away_team, match.away_team_logo);
          }
        });

        const uniqueTeams: Team[] = Array.from(teamMap.entries())
          .map(([name, logo]) => ({ name, logo }))
          .sort((a, b) => a.name.localeCompare(b.name))
          .slice(0, 10);

        setTeams(uniqueTeams);
      } catch (error) {
        console.error("Error searching teams:", error);
        setTeams([]);
      } finally {
        setIsLoading(false);
      }
    };

    const debounce = setTimeout(searchTeams, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (team: Team) => {
    setQuery(team.name);
    setSelectedLogo(team.logo);
    onChange(team.name);
    setIsOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setQuery(newValue);
    onChange(newValue);
    setIsOpen(true);
    if (!newValue) {
      setSelectedLogo(null);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        {selectedLogo ? (
          <img 
            src={selectedLogo} 
            alt="" 
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 object-contain"
          />
        ) : (
          <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        )}
        <Input
          ref={inputRef}
          value={query}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="pl-9 pr-8"
        />
        {isLoading && (
          <LoaderIcon size={16} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {isOpen && teams.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-60 overflow-y-auto">
          {teams.map((team, index) => (
            <button
              key={`${team.name}-${index}`}
              type="button"
              onClick={() => handleSelect(team)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted/50 transition-colors",
                query === team.name && "bg-muted"
              )}
            >
              {team.logo ? (
                <img 
                  src={team.logo} 
                  alt={team.name} 
                  className="h-6 w-6 object-contain flex-shrink-0"
                />
              ) : (
                <HeartIcon size={20} className="text-muted-foreground flex-shrink-0" />
              )}
              <span className="truncate">{team.name}</span>
            </button>
          ))}
        </div>
      )}

      {isOpen && query.length >= 2 && !isLoading && teams.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg p-3 text-sm text-muted-foreground text-center">
          Nenhum time encontrado
        </div>
      )}
    </div>
  );
};