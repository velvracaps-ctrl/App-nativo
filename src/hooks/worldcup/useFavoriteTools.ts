import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const LOCAL_KEY = "wc:favorite-tools";

const readLocal = (): string[] => {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
};

const writeLocal = (slugs: string[]) => {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(slugs));
  } catch {
    /* noop */
  }
};

export function useFavoriteTools() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<string[]>(() => readLocal());
  const [loading, setLoading] = useState<boolean>(false);

  // Load from cloud when logged in
  useEffect(() => {
    if (!user) {
      setFavorites(readLocal());
      return;
    }
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from("worldcup_favorite_tools")
        .select("tool_slug")
        .eq("user_id", user.id);
      if (cancelled) return;
      if (!error && data) {
        const slugs = data.map((d) => d.tool_slug);
        setFavorites(slugs);
        writeLocal(slugs);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Realtime sync across devices
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`favorite-tools-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "worldcup_favorite_tools",
          filter: `user_id=eq.${user.id}`,
        },
        async () => {
          const { data } = await supabase
            .from("worldcup_favorite_tools")
            .select("tool_slug")
            .eq("user_id", user.id);
          if (data) {
            const slugs = data.map((d) => d.tool_slug);
            setFavorites(slugs);
            writeLocal(slugs);
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const isFavorite = useCallback(
    (slug: string) => favorites.includes(slug),
    [favorites],
  );

  const toggleFavorite = useCallback(
    async (slug: string) => {
      if (!user) {
        toast.error("Faça login para sincronizar seus favoritos");
        return;
      }
      const already = favorites.includes(slug);
      // Optimistic update
      const next = already
        ? favorites.filter((s) => s !== slug)
        : [...favorites, slug];
      setFavorites(next);
      writeLocal(next);

      if (already) {
        const { error } = await supabase
          .from("worldcup_favorite_tools")
          .delete()
          .eq("user_id", user.id)
          .eq("tool_slug", slug);
        if (error) {
          toast.error("Não foi possível remover dos favoritos");
          setFavorites(favorites);
          writeLocal(favorites);
        }
      } else {
        const { error } = await supabase
          .from("worldcup_favorite_tools")
          .insert({ user_id: user.id, tool_slug: slug });
        if (error) {
          toast.error("Não foi possível favoritar");
          setFavorites(favorites);
          writeLocal(favorites);
        } else {
          toast.success("Adicionado aos favoritos");
        }
      }
    },
    [favorites, user],
  );

  return { favorites, isFavorite, toggleFavorite, loading };
}