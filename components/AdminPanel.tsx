
import React, { useState } from 'react';
import { User, UserPlan, LogEntry, SiteConfig } from '../types';
import { 
  Shield, 
  User as UserIcon, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Star, 
  Activity, 
  Terminal, 
  Settings, 
  Clock, 
  Crown, 
  ShieldAlert,
  Save
} from 'lucide-react';

interface AdminPanelProps {
  currentUser: User;
  users: User[];
  logs: LogEntry[];
  config: SiteConfig;
  onUpdateUser: (updatedUser: User) => void;
  onDeleteUser: (username: string) => void;
  onUpdateConfig: (config: SiteConfig) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  currentUser, 
  users = [], 
  logs = [], 
  config, 
  onUpdateUser, 
  onDeleteUser,
  onUpdateConfig
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'config'>('users');
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [localConfig, setLocalConfig] = useState<SiteConfig>(config);

  const isSupremo = currentUser?.plan === 'ADMIN_SUPREMO';

  const handleRoleChange = (user: User, newPlan: UserPlan) => {
    if (user.username === 'bruxo') return; 
    if (!isSupremo && (newPlan === 'ADMIN_SUPREMO' || newPlan === 'MODERADOR')) {
      alert("Apenas o Bruxo Supremo pode nomear moderadores ou admins.");
      return;
    }
    onUpdateUser({ ...user, plan: newPlan });
  };

  const handleResetPassword = (user: User) => {
    if (!newPassword) return;
    onUpdateUser({ ...user, password: newPassword });
    setEditingUser(null);
    setNewPassword('');
  };

  const saveConfig = () => {
    onUpdateConfig(localConfig);
    alert("Configurações do Reino atualizadas!");
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-32">
      <div className="bg-gradient-to-br from-purple-900/20 to-black p-10 rounded-[3rem] border border-purple-500/20 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-10"><Crown size={120} /></div>
        <div className="relative z-10">
          <h2 className="text-5xl font-black italic text-white flex items-center gap-6">
            <Shield className="text-purple-500" size={48} /> 
            PAINEL {isSupremo ? 'SUPREMO' : 'MODERAÇÃO'}
          </h2>
          <p className="text-[11px] text-purple-400 font-black uppercase tracking-[0.5em] mt-4">Gestão de Elite</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 border-b border-purple-900/20 pb-6">
        <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<UserIcon size={18}/>} label="Cidadãos" />
        <TabButton active={activeTab === 'logs'} onClick={() => setActiveTab('logs')} icon={<Activity size={18}/>} label="Logs" />
        {isSupremo && <TabButton active={activeTab === 'config'} onClick={() => setActiveTab('config')} icon={<Settings size={18}/>} label="Ajustes" />}
      </div>

      {activeTab === 'users' && (
        <div className="grid grid-cols-1 gap-6">
          {(users || []).map((user) => (
            <div key={user.username} className="bg-[#050505] border border-purple-900/20 p-8 rounded-[2.5rem] hover:border-purple-500/40 transition-all flex flex-col xl:flex-row items-center justify-between gap-8 group">
              <div className="flex items-center gap-6 w-full xl:w-auto">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner border border-purple-500/10
                  ${user.plan === 'ADMIN_SUPREMO' ? 'bg-purple-600/20 text-purple-400' : 
                    user.plan === 'MODERADOR' ? 'bg-blue-500/20 text-blue-400' : 
                    user.plan === 'PRO' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/5 text-white/20'}`}>
                  {user.plan === 'ADMIN_SUPREMO' ? <Crown size={32}/> : user.plan === 'MODERADOR' ? <ShieldAlert size={32}/> : <UserIcon size={32}/>}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-black text-white">{user.username}</h3>
                    <span className="text-[9px] font-black px-3 py-1 rounded-full border bg-white/5 border-white/10 text-white/40">
                      {user.plan}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                {editingUser === user.username ? (
                  <div className="flex items-center gap-3 bg-black/60 p-3 rounded-2xl border border-purple-500/30">
                    <input 
                      type="text" 
                      placeholder="Senha" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="bg-transparent border-none outline-none text-sm text-white px-3 w-40 font-bold"
                    />
                    <button onClick={() => handleResetPassword(user)} className="text-green-500 p-2"><Check size={20}/></button>
                    <button onClick={() => setEditingUser(null)} className="text-red-500 p-2"><X size={20}/></button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <ActionBtn onClick={() => setEditingUser(user.username)} label="Senha" icon={<Edit3 size={14}/>} />
                    {user.username !== 'bruxo' && isSupremo && (
                      <button onClick={() => onDeleteUser(user.username)} className="p-4 bg-red-500/10 text-red-500 rounded-2xl hover:bg-red-500/20 transition-all"><Trash2 size={18}/></button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-[#030303] border border-purple-900/30 rounded-[3rem] p-10">
          <div className="space-y-4 max-h-[800px] overflow-y-auto custom-scrollbar">
            {(logs || []).slice().reverse().map((log, i) => (
              <div key={i} className="flex gap-4 p-4 border-b border-purple-900/10 hover:bg-white/5 transition-all">
                <span className="text-[10px] text-purple-900 font-black">{log.timestamp}</span>
                <p className={`text-xs font-bold ${log.type === 'error' ? 'text-red-500' : 'text-purple-400'}`}>
                  {log.user ? `[${log.user.toUpperCase()}] ` : ''}{log.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'config' && isSupremo && (
        <div className="bg-[#030303] border border-purple-900/30 rounded-[3rem] p-12 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <ConfigInput label="Limite Free" value={localConfig.freeDailyLimit} onChange={(v) => setLocalConfig({...localConfig, freeDailyLimit: parseInt(v)})} type="number" />
            <ConfigInput label="Anúncio" value={localConfig.announcement} onChange={(v) => setLocalConfig({...localConfig, announcement: v})} />
            <div className="flex items-center gap-6 bg-black/40 p-6 rounded-3xl border border-purple-900/20">
               <span className="text-xs font-black uppercase text-purple-500">Modo Manutenção</span>
               <button 
                onClick={() => setLocalConfig({...localConfig, maintenanceMode: !localConfig.maintenanceMode})}
                className={`w-16 h-8 rounded-full transition-all relative ${localConfig.maintenanceMode ? 'bg-red-600' : 'bg-green-600'}`}>
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${localConfig.maintenanceMode ? 'right-1' : 'left-1'}`}></div>
               </button>
            </div>
          </div>
          <button onClick={saveConfig} className="w-full bg-purple-600 text-white font-black py-6 rounded-3xl uppercase text-[12px] hover:bg-purple-500 transition-all">
            SALVAR NO REINO
          </button>
        </div>
      )}
    </div>
  );
};

const TabButton: React.FC<{active: boolean, onClick: () => void, icon: React.ReactNode, label: string}> = ({active, onClick, icon, label}) => (
  <button onClick={onClick} className={`px-8 py-5 rounded-2xl flex items-center gap-3 text-[11px] font-black uppercase transition-all ${active ? 'bg-purple-600 text-white shadow-xl' : 'bg-purple-600/5 text-purple-600/50 hover:bg-purple-600/10'}`}>
    {icon} {label}
  </button>
);

const ActionBtn: React.FC<{onClick: () => void, icon: React.ReactNode, label: string}> = ({onClick, icon, label}) => (
  <button onClick={onClick} className="px-6 py-3 rounded-xl text-[10px] font-black uppercase border border-purple-500/20 text-purple-500 hover:bg-purple-500/10 transition-all flex items-center gap-2">
    {icon} {label}
  </button>
);

const ConfigInput: React.FC<{label: string, value: any, onChange: (v: string) => void, type?: string}> = ({label, value, onChange, type = 'text'}) => (
  <div className="space-y-3">
    <label className="text-[10px] font-black uppercase text-purple-500 tracking-widest ml-4">{label}</label>
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-black border border-purple-900/30 p-5 rounded-2xl outline-none focus:border-purple-600 text-white font-bold transition-all" />
  </div>
);

export default AdminPanel;
