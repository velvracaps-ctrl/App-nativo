import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useWorldCupMode } from "@/contexts/WorldCupModeContext";
import { cn } from "@/lib/utils";
import { WorldCupModeIcon } from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const WorldCupModeToggle = () => {
  const { isWorldCupMode, toggleWorldCupMode } = useWorldCupMode();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleWorldCupMode}
            className={cn(
              "relative rounded-full transition-all duration-300",
              isWorldCupMode 
                ? "bg-primary/20 hover:bg-primary/30" 
                : "hover:bg-muted"
            )}
          >
            <AnimatePresence mode="wait">
              {isWorldCupMode ? (
                <motion.div
                  key="active"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
                >
                  <WorldCupModeIcon size={22} className="text-primary" />
                </motion.div>
              ) : (
                <motion.div
                  key="inactive"
                  initial={{ scale: 0, rotate: 180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: -180 }}
                  transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
                >
                  <WorldCupModeIcon size={22} className="text-muted-foreground" />
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Glow effect when active */}
            {isWorldCupMode && (
              <motion.div
                className="absolute inset-0 rounded-full bg-primary/20 blur-md"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{isWorldCupMode ? "Desativar Modo Copa 2026" : "Ativar Modo Copa 2026"}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
