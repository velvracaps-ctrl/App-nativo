import { useState, useEffect, useRef, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { ImageCropper } from "./ImageCropper";
import { TeamAutocomplete } from "./TeamAutocomplete";
import { cn } from "@/lib/utils";
import { 
  SettingsIcon, 
  ProfileIcon,
  MapPinIcon, 
  HeartIcon, 
  CalendarIcon, 
  LoaderIcon,
  EyeIcon,
  EyeOffIcon,
  CheckIcon,
  CloseIcon,
  AtSignIcon
} from "@/components/icons";

// Local icons for profile editing
const PhoneIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CameraIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth={1.5}/>
  </svg>
);

const UploadIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <polyline points="17,8 12,3 7,8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const TrashIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M3 6H5H21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M19 6V20C19 21.1 18.1 22 17 22H7C5.9 22 5 21.1 5 20V6M8 6V4C8 2.9 8.9 2 10 2H14C15.1 2 16 2.9 16 4V6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SaveIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <polyline points="17,21 17,13 7,13 7,21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <polyline points="7,3 7,8 15,8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface ProfileData {
  full_name: string | null;
  username: string | null;
  bio: string | null;
  location: string | null;
  favorite_team: string | null;
  phone: string | null;
  birth_date: string | null;
  show_email: boolean;
  show_stats: boolean;
  show_real_name: boolean;
  avatar_url: string | null;
}

interface ProfileEditModalProps {
  profile: ProfileData | null;
  onProfileUpdated: () => void;
  children?: React.ReactNode;
}

export const ProfileEditModal = ({ profile, onProfileUpdated, children }: ProfileEditModalProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cropperOpen, setCropperOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [usernameDebounce, setUsernameDebounce] = useState<NodeJS.Timeout | null>(null);
  
  const [formData, setFormData] = useState<ProfileData>({
    full_name: "",
    username: "",
    bio: "",
    location: "",
    favorite_team: "",
    phone: "",
    birth_date: "",
    show_email: false,
    show_stats: true,
    show_real_name: false,
    avatar_url: null
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || "",
        username: profile.username || "",
        bio: profile.bio || "",
        location: profile.location || "",
        favorite_team: profile.favorite_team || "",
        phone: profile.phone || "",
        birth_date: profile.birth_date || "",
        show_email: profile.show_email || false,
        show_stats: profile.show_stats !== false,
        show_real_name: profile.show_real_name || false,
        avatar_url: profile.avatar_url || null
      });
      setUsernameStatus('idle');
    }
  }, [profile, open]);

  const checkUsernameAvailability = useCallback(async (username: string) => {
    if (!username || username.length < 3) {
      setUsernameStatus('idle');
      return;
    }

    setUsernameStatus('checking');

    try {
      const { data: isAvailable } = await supabase
        .rpc('check_username_available', { 
          p_username: username,
          p_user_id: user?.id 
        });

      setUsernameStatus(isAvailable ? 'available' : 'taken');
    } catch (error) {
      console.error("Error checking username:", error);
      setUsernameStatus('idle');
    }
  }, [user?.id]);

  const handleUsernameChange = (value: string) => {
    const sanitized = value.toLowerCase().replace(/[^a-z0-9_]/g, '');
    handleChange("username", sanitized);
    
    if (usernameDebounce) {
      clearTimeout(usernameDebounce);
    }

    if (profile?.username && sanitized === profile.username) {
      setUsernameStatus('available');
      return;
    }

    const timeout = setTimeout(() => {
      checkUsernameAvailability(sanitized);
    }, 500);
    
    setUsernameDebounce(timeout);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      toast.error("Por favor, selecione uma imagem");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Imagem muito grande. Máximo 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
      setCropperOpen(true);
    };
    reader.readAsDataURL(file);
    
    event.target.value = '';
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    if (!user) return;
    
    setCropperOpen(false);
    setSelectedImage(null);

    setUploading(true);
    try {
      const fileExt = 'jpg';
      const fileName = `${user.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, croppedBlob, { 
          upsert: true,
          contentType: 'image/jpeg'
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      const avatarUrl = `${publicUrl}?t=${Date.now()}`;
      
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (updateError) throw updateError;

      setFormData(prev => ({ ...prev, avatar_url: avatarUrl }));
      toast.success("Foto atualizada com sucesso!");
      onProfileUpdated();
    } catch (error: any) {
      console.error("Error uploading avatar:", error);
      toast.error("Erro ao enviar foto");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAvatar = async () => {
    if (!user || !formData.avatar_url) return;

    setUploading(true);
    try {
      const { error: deleteError } = await supabase.storage
        .from('avatars')
        .remove([`${user.id}/avatar.jpg`, `${user.id}/avatar.png`, `${user.id}/avatar.jpeg`, `${user.id}/avatar.webp`]);

      if (deleteError) console.warn("Error deleting files:", deleteError);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          avatar_url: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (updateError) throw updateError;

      setFormData(prev => ({ ...prev, avatar_url: null }));
      toast.success("Foto removida com sucesso!");
      onProfileUpdated();
    } catch (error: any) {
      console.error("Error deleting avatar:", error);
      toast.error("Erro ao remover foto");
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (field: keyof ProfileData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      if (formData.username) {
        const { data: isAvailable } = await supabase
          .rpc('check_username_available', { 
            p_username: formData.username,
            p_user_id: user.id 
          });

        if (!isAvailable) {
          toast.error("Username já está em uso");
          setSaving(false);
          return;
        }
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name || null,
          username: formData.username?.toLowerCase().trim() || null,
          bio: formData.bio || null,
          location: formData.location || null,
          favorite_team: formData.favorite_team || null,
          phone: formData.phone || null,
          birth_date: formData.birth_date || null,
          show_email: formData.show_email,
          show_stats: formData.show_stats,
          show_real_name: formData.show_real_name,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) throw error;

      toast.success("Perfil atualizado com sucesso!");
      onProfileUpdated();
      setOpen(false);
    } catch (error: any) {
      console.error("Error updating profile:", error);
      toast.error("Erro ao atualizar perfil");
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const completionPercentage = () => {
    const fields = [
      formData.full_name,
      formData.username,
      formData.bio,
      formData.location,
      formData.favorite_team
    ];
    const filled = fields.filter(f => f && f.length > 0).length;
    return Math.round((filled / fields.length) * 100);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm" className="w-full">
            <SettingsIcon size={16} className="mr-2" />
            Editar
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ProfileIcon size={20} />
            Editar Perfil
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Avatar Section */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative group">
              <Avatar className="h-24 w-24 border-2 border-primary/20">
                <AvatarImage src={formData.avatar_url || undefined} />
                <AvatarFallback className="text-2xl bg-muted">
                  {getInitials(formData.full_name)}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:cursor-wait"
              >
                {uploading ? (
                  <LoaderIcon size={24} className="text-white animate-spin" />
                ) : (
                  <CameraIcon size={24} className="text-white" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="text-xs text-primary hover:underline disabled:opacity-50 flex items-center gap-1"
              >
                <UploadIcon size={12} />
                {uploading ? "Enviando..." : "Alterar foto"}
              </button>
              {formData.avatar_url && (
                <button
                  type="button"
                  onClick={handleDeleteAvatar}
                  disabled={uploading}
                  className="text-xs text-destructive hover:underline disabled:opacity-50 flex items-center gap-1"
                >
                  <TrashIcon size={12} />
                  Excluir foto
                </button>
              )}
            </div>
          </div>

          {/* Completion Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Perfil completo</span>
              <span className="font-medium">{completionPercentage()}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${completionPercentage()}%` }}
              />
            </div>
          </div>

          <Separator />

          {/* Basic Info */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">Informações Básicas</h4>
            
            <div className="space-y-2">
              <Label htmlFor="full_name" className="flex items-center gap-2">
                <ProfileIcon size={16} />
                Nome Completo
              </Label>
              <Input
                id="full_name"
                value={formData.full_name || ""}
                onChange={(e) => handleChange("full_name", e.target.value)}
                placeholder="Seu nome"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="username" className="flex items-center gap-2">
                <AtSignIcon size={16} />
                Username
                <span className="text-xs text-muted-foreground">(visível para outros usuários)</span>
              </Label>
              <div className="relative">
                <Input
                  id="username"
                  value={formData.username || ""}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  placeholder="seu_username"
                  maxLength={20}
                  className={cn(
                    "pr-10",
                    usernameStatus === 'available' && "border-green-500 focus-visible:ring-green-500",
                    usernameStatus === 'taken' && "border-red-500 focus-visible:ring-red-500"
                  )}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {usernameStatus === 'checking' && (
                    <LoaderIcon size={16} className="animate-spin text-muted-foreground" />
                  )}
                  {usernameStatus === 'available' && (
                    <CheckIcon size={16} className="text-green-500" />
                  )}
                  {usernameStatus === 'taken' && (
                    <CloseIcon size={16} className="text-red-500" />
                  )}
                </div>
              </div>
              <p className={cn(
                "text-xs",
                usernameStatus === 'available' && "text-green-500",
                usernameStatus === 'taken' && "text-red-500",
                usernameStatus !== 'available' && usernameStatus !== 'taken' && "text-muted-foreground"
              )}>
                {usernameStatus === 'taken' 
                  ? "Este username já está em uso. Escolha outro." 
                  : usernameStatus === 'available' 
                  ? "Username disponível! ✓" 
                  : "Apenas letras minúsculas, números e underscore (mín. 3 caracteres)"}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio" className="flex items-center gap-2">
                Bio
              </Label>
              <Textarea
                id="bio"
                value={formData.bio || ""}
                onChange={(e) => handleChange("bio", e.target.value)}
                placeholder="Conte um pouco sobre você..."
                maxLength={200}
                rows={3}
              />
              <p className="text-xs text-muted-foreground text-right">
                {formData.bio?.length || 0}/200
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="flex items-center gap-2">
                <MapPinIcon size={16} />
                Localização
              </Label>
              <Input
                id="location"
                value={formData.location || ""}
                onChange={(e) => handleChange("location", e.target.value)}
                placeholder="Cidade, País"
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <HeartIcon size={16} />
                Time Favorito
              </Label>
              <TeamAutocomplete 
                value={formData.favorite_team || ""}
                onChange={(team) => handleChange("favorite_team", team)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <PhoneIcon size={16} />
                Telefone
              </Label>
              <Input
                id="phone"
                value={formData.phone || ""}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="(99) 99999-9999"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="birth_date" className="flex items-center gap-2">
                <CalendarIcon size={16} />
                Data de Nascimento
              </Label>
              <Input
                id="birth_date"
                type="date"
                value={formData.birth_date || ""}
                onChange={(e) => handleChange("birth_date", e.target.value)}
              />
            </div>
          </div>

          <Separator />

          {/* Privacy Settings */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">Privacidade</h4>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <EyeIcon size={16} />
                <div>
                  <Label>Mostrar email no perfil</Label>
                  <p className="text-xs text-muted-foreground">Outros usuários poderão ver seu email</p>
                </div>
              </div>
              <Switch
                checked={formData.show_email}
                onCheckedChange={(checked) => handleChange("show_email", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <EyeIcon size={16} />
                <div>
                  <Label>Mostrar estatísticas</Label>
                  <p className="text-xs text-muted-foreground">Seus dados de desempenho serão públicos</p>
                </div>
              </div>
              <Switch
                checked={formData.show_stats}
                onCheckedChange={(checked) => handleChange("show_stats", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <EyeOffIcon size={16} />
                <div>
                  <Label>Mostrar nome real</Label>
                  <p className="text-xs text-muted-foreground">Seu nome completo ficará visível</p>
                </div>
              </div>
              <Switch
                checked={formData.show_real_name}
                onCheckedChange={(checked) => handleChange("show_real_name", checked)}
              />
            </div>
          </div>

          <Button 
            onClick={handleSave} 
            disabled={saving || usernameStatus === 'taken'}
            className="w-full"
          >
            {saving ? (
              <>
                <LoaderIcon size={16} className="mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <SaveIcon size={16} className="mr-2" />
                Salvar Alterações
              </>
            )}
          </Button>
        </div>

        <ImageCropper
          open={cropperOpen}
          onClose={() => {
            setCropperOpen(false);
            setSelectedImage(null);
          }}
          imageSrc={selectedImage || ""}
          onCropComplete={handleCropComplete}
        />
      </DialogContent>
    </Dialog>
  );
};
