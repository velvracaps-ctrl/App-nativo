import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { CloseIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { type Mascot, type MascotCategory, CATEGORY_LABELS } from '@/hooks/useMascotSelector';


interface MascotGalleryProps {
  open: boolean;
  onClose: () => void;
  mascots: Mascot[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const CATEGORIES: MascotCategory[] = ['geral', 'americas', 'europa', 'africa', 'asiaoceania'];

export const MascotGallery = ({ open, onClose, mascots, selectedId, onSelect }: MascotGalleryProps) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center"
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

          {/* Sheet */}
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-card border border-border/50 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[85vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border/30">
              <div>
                <h3 className="font-bold text-foreground text-base">Escolha seu Mascote</h3>
                <p className="text-xs text-muted-foreground">Seu companheiro no assistente IA</p>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-xl">
                <CloseIcon size={18} />
              </Button>
            </div>

            {/* Grid by category */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="p-4 space-y-5">
                {CATEGORIES.map(category => {
                  const categoryMascots = mascots.filter(m => m.category === category);
                  if (categoryMascots.length === 0) return null;
                  return (
                    <div key={category}>
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        {CATEGORY_LABELS[category]}
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {categoryMascots.map((mascot) => {
                          const isSelected = mascot.id === selectedId;
                          return (
                            <motion.button
                              key={mascot.id}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => {
                                onSelect(mascot.id);
                                onClose();
                              }}
                              className={cn(
                                "flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all duration-200",
                                isSelected
                                  ? "border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/10"
                                  : "border-border/30 bg-card hover:border-border hover:bg-muted/30"
                              )}
                            >
                              <div className={cn(
                                "w-11 h-11 rounded-full overflow-hidden flex items-center justify-center transition-all",
                                isSelected && "ring-2 ring-amber-500 ring-offset-1 ring-offset-card"
                              )}>
                                <img src={mascot.image} alt={mascot.name} className="w-11 h-11 object-cover rounded-full" />
                              </div>
                              <div className="text-center">
                                <p className={cn("text-[10px] font-semibold leading-tight", isSelected ? "text-amber-500" : "text-foreground")}>
                                  {mascot.name}
                                </p>
                                <p className="text-[8px] text-muted-foreground leading-tight">{mascot.description}</p>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
