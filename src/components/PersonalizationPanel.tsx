import { useState } from "react";
import { Card } from "./ui/card";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Slider } from "./ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { SettingsIcon, BellIcon, EyeIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

// Local icon for Palette (not in proprietary set)
const PaletteIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("text-current", className)}>
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.82-.13 2.67-.35C15.66 21.17 16.5 20.37 16.5 19.5c0-.59-.24-1.09-.62-1.47-.37-.36-.56-.86-.56-1.53 0-1.1.9-2 2-2H19c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="7.5" cy="11.5" r="1.5" fill="currentColor" opacity={0.8}/>
    <circle cx="10.5" cy="7.5" r="1.5" fill="currentColor" opacity={0.6}/>
    <circle cx="14.5" cy="7.5" r="1.5" fill="currentColor" opacity={0.7}/>
  </svg>
);
import { useToast } from "@/hooks/use-toast";

export const PersonalizationPanel = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    animations: true,
    soundEffects: false,
    compactView: false,
    autoRefresh: true,
    refreshInterval: 5,
    defaultTab: 'live',
    notificationsSound: true
  });

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    localStorage.setItem(`setting_${key}`, JSON.stringify(value));
    
    toast({
      title: "Preferência atualizada",
      description: "Suas configurações foram salvas.",
    });
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <SettingsIcon size={20} className="text-primary" />
        <h3 className="font-bold text-xl">Personalização</h3>
      </div>

      <div className="space-y-6">
        {/* Visual */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <PaletteIcon size={16} />
            <span>Visual</span>
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="animations" className="flex-1">
              <span className="font-medium">Animações</span>
              <p className="text-xs text-muted-foreground">
                Efeitos visuais e transições
              </p>
            </Label>
            <Switch 
              id="animations"
              checked={settings.animations}
              onCheckedChange={(checked) => handleSettingChange('animations', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="compact" className="flex-1">
              <span className="font-medium">Visualização Compacta</span>
              <p className="text-xs text-muted-foreground">
                Mais informações em menos espaço
              </p>
            </Label>
            <Switch 
              id="compact"
              checked={settings.compactView}
              onCheckedChange={(checked) => handleSettingChange('compactView', checked)}
            />
          </div>
        </div>

        {/* Atualizações */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <EyeIcon size={16} />
            <span>Atualizações</span>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="autoRefresh" className="flex-1">
              <span className="font-medium">Atualização Automática</span>
              <p className="text-xs text-muted-foreground">
                Buscar jogos automaticamente
              </p>
            </Label>
            <Switch 
              id="autoRefresh"
              checked={settings.autoRefresh}
              onCheckedChange={(checked) => handleSettingChange('autoRefresh', checked)}
            />
          </div>

          {settings.autoRefresh && (
            <div className="space-y-2">
              <Label>
                Intervalo: {settings.refreshInterval} minutos
              </Label>
              <Slider
                value={[settings.refreshInterval]}
                onValueChange={([value]) => handleSettingChange('refreshInterval', value)}
                min={1}
                max={15}
                step={1}
              />
            </div>
          )}
        </div>

        {/* Notificações */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <BellIcon size={16} />
            <span>Notificações</span>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="soundNotif" className="flex-1">
              <span className="font-medium">Som de Notificações</span>
              <p className="text-xs text-muted-foreground">
                Alertas sonoros para eventos
              </p>
            </Label>
            <Switch 
              id="soundNotif"
              checked={settings.notificationsSound}
              onCheckedChange={(checked) => handleSettingChange('notificationsSound', checked)}
            />
          </div>
        </div>

        {/* Preferências */}
        <div className="space-y-4">
          <Label>Aba Padrão</Label>
          <Select 
            value={settings.defaultTab}
            onValueChange={(value) => handleSettingChange('defaultTab', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="live">Ao Vivo</SelectItem>
              <SelectItem value="upcoming">Próximos</SelectItem>
              <SelectItem value="finished">Finalizados</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  );
};
