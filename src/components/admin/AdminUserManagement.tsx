import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UsersIcon, SearchIcon, DownloadIcon, ShieldIcon, UserCogIcon } from "@/components/icons";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
  joined: string;
}

const ROLE_OPTIONS = [
  { value: 'user', label: 'Free', color: 'bg-muted' },
  { value: 'premium', label: 'Premium', color: 'bg-primary text-primary-foreground' },
  { value: 'elite', label: 'Elite', color: 'bg-accent text-accent-foreground' },
  { value: 'admin', label: 'Admin', color: 'bg-red-500 text-white' },
];

const AdminUserManagement = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [newRole, setNewRole] = useState<string>("");
  const [changingRole, setChangingRole] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, email, full_name, created_at')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rolesError) throw rolesError;

      // Map best role per user (admin > elite > premium > user)
      const rolesMap = new Map<string, string>();
      (roles || []).forEach(r => {
        const current = rolesMap.get(r.user_id);
        const priority: Record<string, number> = { admin: 4, elite: 3, premium: 2, user: 1 };
        if (!current || priority[r.role] > (priority[current] || 0)) {
          rolesMap.set(r.user_id, r.role);
        }
      });

      const mappedUsers: UserData[] = (profiles || []).map(p => ({
        id: p.id,
        name: p.full_name || 'Usuário',
        email: p.email,
        role: rolesMap.get(p.id) || 'user',
        joined: format(new Date(p.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR }),
      }));

      setUsers(mappedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleChangeRole = async () => {
    if (!selectedUser || !newRole) return;
    
    setChangingRole(true);
    try {
      // Remove existing premium/elite roles
      const { error: deleteError } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', selectedUser.id)
        .in('role', ['premium', 'elite']);

      if (deleteError) throw deleteError;

      // Add new role if not 'user'
      if (newRole !== 'user') {
        const { error: insertError } = await supabase
          .from('user_roles')
          .insert({ 
            user_id: selectedUser.id, 
            role: newRole as 'admin' | 'premium' | 'elite' | 'user' 
          });

        if (insertError) throw insertError;
      }

      toast.success(`Role de ${selectedUser.name} alterado para ${newRole}`);
      setSelectedUser(null);
      setNewRole("");
      fetchUsers();
    } catch (error) {
      console.error('Error changing role:', error);
      toast.error('Erro ao alterar role');
    } finally {
      setChangingRole(false);
    }
  };

  const handleExportUsers = () => {
    const csvContent = [
      ['Nome', 'Email', 'Role', 'Data Entrada'],
      ...users.map(u => [u.name, u.email, u.role, u.joined])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `usuarios-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Lista exportada!');
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role: string) => {
    const option = ROLE_OPTIONS.find(r => r.value === role);
    return <Badge className={option?.color || 'bg-muted'}>{option?.label || role}</Badge>;
  };

  return (
    <Card className="p-6 border-border">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <UserCogIcon className="h-5 w-5 text-primary" />
          Gerenciamento de Usuários
        </h2>
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 md:w-64">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar usuário..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Filtrar role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {ROLE_OPTIONS.map(r => (
                <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={handleExportUsers}>
            <DownloadIcon className="h-4 w-4 mr-2" />
            CSV
          </Button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-3 bg-muted/30 rounded-lg text-center">
          <div className="text-2xl font-bold">{users.length}</div>
          <div className="text-xs text-muted-foreground">Total</div>
        </div>
        <div className="p-3 bg-primary/10 rounded-lg text-center">
          <div className="text-2xl font-bold text-primary">
            {users.filter(u => u.role === 'premium').length}
          </div>
          <div className="text-xs text-muted-foreground">Premium</div>
        </div>
        <div className="p-3 bg-accent/10 rounded-lg text-center">
          <div className="text-2xl font-bold text-accent">
            {users.filter(u => u.role === 'elite').length}
          </div>
          <div className="text-xs text-muted-foreground">Elite</div>
        </div>
        <div className="p-3 bg-red-500/10 rounded-lg text-center">
          <div className="text-2xl font-bold text-red-500">
            {users.filter(u => u.role === 'admin').length}
          </div>
          <div className="text-xs text-muted-foreground">Admin</div>
        </div>
      </div>

      <div className="overflow-x-auto">
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Carregando...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <UsersIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum usuário encontrado.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Entrada</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.slice(0, 50).map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell>{getRoleBadge(u.role)}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{u.joined}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => { setSelectedUser(u); setNewRole(u.role); }}
                    >
                      <ShieldIcon className="h-4 w-4 mr-1" />
                      Alterar Role
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {filteredUsers.length > 50 && (
          <p className="text-center text-sm text-muted-foreground mt-4">
            Mostrando 50 de {filteredUsers.length} usuários
          </p>
        )}
      </div>

      {/* Change Role Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Alterar Role do Usuário</DialogTitle>
            <DialogDescription>
              {selectedUser?.name} ({selectedUser?.email})
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Select value={newRole} onValueChange={setNewRole}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o novo role" />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map(r => (
                  <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedUser(null)}>Cancelar</Button>
            <Button onClick={handleChangeRole} disabled={changingRole || newRole === selectedUser?.role}>
              {changingRole ? 'Alterando...' : 'Confirmar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default AdminUserManagement;