
import React, { useState, useCallback, useEffect } from 'react';
import { 
  Code2, 
  Database, 
  Trash2, 
  Box,
  Sparkles,
  RefreshCcw,
  Copy,
  Check,
  ShieldCheck,
  Menu,
  Download,
  Cpu,
  Zap,
  Send,
  MessageSquare,
  Bot,
  LogOut,
  Star,
  Settings,
  Lock,
  Wrench,
  Loader2
} from 'lucide-react';
import { LogEntry, GeneratedScript, GameTarget, AppView, User, SiteConfig } from './types';
import Terminal from './components/Terminal';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import { processOmniCommandStream, OmniResponse } from './services/geminiService';

const SCRIPT_STORAGE_KEY = 'BRUXO_MODZ_V9_SCRIPTS';
const USER_DB_KEY = 'BRUXO_USERS_DB';
const CONFIG_KEY = 'BRUXO_SITE_CONFIG';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => {
    try {
      const saved = localStorage.getItem(CONFIG_KEY);
      return saved ? JSON.parse(saved) : {
        freeDailyLimit: 10,
        maintenanceMode: false,
        proPrice: 20.00,
        announcement: "Bem-vindo ao Bruxo Modz v11 - Velocidade Máxima Ativada!"
      };
    } catch {
      return { freeDailyLimit: 10, maintenanceMode: false, proPrice: 20.0, announcement: "" };
    }
  });
  
  const [savedScripts, setSavedScripts] = useState<GeneratedScript[]>(() => {
    try {
      const saved = localStorage.getItem(SCRIPT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [prompt, setPrompt] = useState('');
  const [target, setTarget] = useState<GameTarget>(GameTarget.ROBLOX);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentScript, setCurrentScript] = useState<GeneratedScript | null>(null);
  const [lastResponse, setLastResponse] = useState<string | null>(null);
  const [view, setView] = useState<AppView>('generator');
  const [copied, setCopied] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const storedUsers = localStorage.getItem(USER_DB_KEY);
    const dbUsers = storedUsers ? JSON.parse(storedUsers) : [];
    setUsers(Array.isArray(dbUsers) ? dbUsers : []);
    
    const session = sessionStorage.getItem('BRUXO_SESSION');
    if (session) {
      const u = JSON.parse(session);
      const updatedUser = (Array.isArray(dbUsers) ? dbUsers : []).find((x: User) => x.username === u.username);
      if (updatedUser) setCurrentUser(updatedUser);
    }
  }, []);

  useEffect(() => {
    if (users.length > 0) localStorage.setItem(USER_DB_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(siteConfig));
  }, [siteConfig]);

  useEffect(() => {
    localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(savedScripts));
  }, [savedScripts]);

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info', username?: string) => {
    const newLog: LogEntry = {
      timestamp: new Date().toLocaleTimeString([], { hour12: false }),
      type,
      message,
      user: username
    };
    setLogs(prev => [...(prev || []).slice(-100), newLog]);
  }, []);

  const handleLogin = (user: User) => {
    const now = new Date().toLocaleString();
    const updatedUser = { ...user, lastLogin: now };
    if (!updatedUser.activities) updatedUser.activities = [];
    updatedUser.activities.push({ action: 'Login efetuado', timestamp: now });
    updateUserInfo(updatedUser);
    setCurrentUser(updatedUser);
    sessionStorage.setItem('BRUXO_SESSION', JSON.stringify(updatedUser));
    addLog(`Bruxo conectado.`, 'success', updatedUser.username);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('BRUXO_SESSION');
    setView('generator');
  };

  const updateUserInfo = (updatedUser: User) => {
    setUsers(prev => (prev || []).map(u => u.username === updatedUser.username ? updatedUser : u));
    if (currentUser?.username === updatedUser.username) {
      setCurrentUser(updatedUser);
      sessionStorage.setItem('BRUXO_SESSION', JSON.stringify(updatedUser));
    }
  };

  const handleSendCommand = async () => {
    if (!prompt.trim() || !currentUser || isGenerating) return;

    const today = new Date().toISOString().split('T')[0];
    let userCopy = { ...currentUser };

    if (userCopy.lastScriptDate !== today) {
      userCopy.scriptsCreatedToday = 0;
      userCopy.lastScriptDate = today;
    }

    if (userCopy.plan === 'FREE' && userCopy.scriptsCreatedToday >= siteConfig.freeDailyLimit) {
      addLog('Limite excedido.', 'error', currentUser.username);
      setLastResponse(`Mestre, seu limite diário (${siteConfig.freeDailyLimit}) foi atingido.`);
      return;
    }

    setIsGenerating(true);
    setLastResponse("Iniciando conexão neural..."); 
    addLog(`Forjando comando...`, 'info', currentUser.username);

    try {
      const finalResponse = await processOmniCommandStream(prompt, target, (partial) => {
        setLastResponse(partial);
      });
      
      setLastResponse(finalResponse.message);
      
      if (finalResponse.responseType === 'SCRIPT' && finalResponse.script) {
        setCurrentScript(finalResponse.script);
        setSavedScripts(prev => [finalResponse.script!, ...(prev || []).filter(s => s.id !== finalResponse.script!.id)].slice(0, 100));
        
        userCopy.scriptsCreatedToday += 1;
        if (!userCopy.activities) userCopy.activities = [];
        userCopy.activities.push({ action: `Forjou: ${finalResponse.script.title}`, timestamp: new Date().toLocaleString() });
        updateUserInfo(userCopy);
        addLog(`Script finalizado.`, 'success', currentUser.username);
      }
      setPrompt('');
    } catch (error) {
      addLog('Falha na conexão.', 'error', currentUser.username);
      setLastResponse("Ocorreu um erro no núcleo. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const downloadScript = (script: GeneratedScript) => {
    const blob = new Blob([script.code], {type: 'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${script.title.replace(/\s+/g, '_')}_BruxoV11.lua`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // TELA DE MANUTENÇÃO ABSOLUTA
  if (siteConfig.maintenanceMode && currentUser && currentUser.plan !== 'ADMIN_SUPREMO' && currentUser.plan !== 'MODERADOR') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 font-mono text-center">
        <div className="relative p-12 bg-red-950/20 border-2 border-red-500/30 rounded-[4rem] shadow-2xl mb-12">
          <Wrench className="text-red-500 animate-spin-slow" size={120} />
          <Lock className="absolute -top-4 -right-4 text-red-600 bg-black rounded-full p-2 border border-red-500" size={50} />
        </div>
        <h1 className="text-6xl md:text-8xl font-black text-white italic uppercase tracking-tighter mb-4">
          TEM <span className="text-red-600">MANUTENÇÃO</span>
        </h1>
        <h2 className="text-4xl md:text-6xl font-black text-white italic uppercase tracking-tighter mb-8">
          ESPERE. <span className="text-red-600">ATUALIZAR</span>
        </h2>
        <div className="h-1 w-48 bg-red-600 rounded-full mb-8"></div>
        <p className="text-red-500/50 text-sm font-bold uppercase tracking-[0.4em] max-w-lg">
          O BRUXO ESTÁ RECALIBRANDO AS ENGRENAGENS PARA MAIOR PODER E VELOCIDADE.
        </p>
        <button onClick={() => window.location.reload()} className="mt-12 px-10 py-5 bg-red-600 text-white rounded-2xl font-black uppercase text-xs hover:bg-red-500 transition-all">Recarregar</button>
      </div>
    );
  }

  if (!currentUser) return <Login onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-[#000000] text-[#c084fc] font-mono flex flex-col lg:flex-row">
      
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-80 bg-[#020202] border-r border-purple-900/20 z-[70] transition-transform duration-500 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="h-full flex flex-col">
          <div className="p-10 border-b border-purple-900/10">
            <div className="flex items-center gap-4">
              <Zap className="text-purple-500 fill-purple-500" size={32} />
              <div>
                <h1 className="text-xl font-black text-white italic uppercase leading-none">BRUXO <span className="text-purple-600">V11</span></h1>
                <p className="text-[9px] opacity-40 font-bold uppercase tracking-widest">Ultra Flash Technology</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-6 space-y-4 overflow-y-auto">
            <NavButton active={view === 'generator'} onClick={() => {setView('generator'); setIsSidebarOpen(false);}} icon={<MessageSquare size={20}/>} label="CONVERSA" />
            <NavButton active={view === 'vault'} onClick={() => {setView('vault'); setIsSidebarOpen(false);}} icon={<Database size={20}/>} label="MEU VAULT" />
            {(currentUser.plan === 'ADMIN_SUPREMO' || currentUser.plan === 'MODERADOR') && (
              <NavButton active={view === 'admin'} onClick={() => {setView('admin'); setIsSidebarOpen(false);}} icon={<Settings size={20}/>} label="ADMIN" />
            )}
            <NavButton active={false} onClick={handleLogout} icon={<LogOut size={20}/>} label="SAIR" />
          </nav>

          <div className="p-8 border-t border-purple-900/10 bg-purple-950/5">
            <div className="text-[10px] font-black uppercase text-white/50 mb-2">{currentUser.username} - {currentUser.plan}</div>
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-purple-600" style={{ width: `${((currentUser.scriptsCreatedToday || 0)/siteConfig.freeDailyLimit)*100}%` }}></div>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen">
        <header className="h-20 bg-black/80 backdrop-blur-2xl border-b border-purple-900/10 flex items-center justify-between px-8 sticky top-0 z-50">
           <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-3 text-purple-500 bg-purple-500/10 rounded-xl"><Menu/></button>
           <div className="text-[10px] font-black tracking-[0.4em] text-purple-600 uppercase flex items-center gap-3">
              <ShieldCheck size={16}/> V11.0 ULTRA-FLASH CORE
           </div>
           <div className="w-10 h-10 rounded-xl bg-purple-600/20 flex items-center justify-center border border-purple-500/20 shadow-2xl">
              {isGenerating ? <Loader2 size={22} className="text-purple-400 animate-spin" /> : <Bot size={22} className="text-purple-400" />}
           </div>
        </header>

        <main className="flex-1 p-6 md:p-12 space-y-12 max-w-screen-2xl mx-auto w-full">
          {view === 'admin' ? (
            <AdminPanel currentUser={currentUser} users={users} logs={logs} config={siteConfig} onUpdateUser={updateUserInfo} onDeleteUser={(n) => setUsers(prev => prev.filter(u => u.username !== n))} onUpdateConfig={setSiteConfig} />
          ) : view === 'generator' ? (
            <div className="space-y-10">
              {lastResponse && (
                <div className="bg-[#050505] border border-purple-500/20 p-10 rounded-[3rem] shadow-3xl animate-in fade-in">
                  <div className="flex items-center gap-3 text-purple-400 text-[10px] font-black uppercase mb-6"><Sparkles size={16}/> Sincronia Neural</div>
                  <p className="text-white text-base whitespace-pre-wrap italic font-medium">{lastResponse}</p>
                </div>
              )}

              <div className="bg-black border border-purple-500/20 p-3 rounded-[3.5rem] flex flex-col md:flex-row items-center gap-3 group focus-within:border-purple-500/60 transition-all">
                <select value={target} onChange={(e) => setTarget(e.target.value as GameTarget)} className="bg-transparent border-none outline-none text-[11px] font-black uppercase text-purple-500 cursor-pointer px-6">
                  {Object.values(GameTarget).map(t => <option key={t} value={t} className="bg-black">{t}</option>)}
                </select>
                <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendCommand()} placeholder="Comande o Bruxo..." className="flex-1 bg-transparent border-none outline-none p-6 text-white text-lg font-medium" disabled={isGenerating} />
                <button onClick={handleSendCommand} disabled={isGenerating || !prompt} className="w-full md:w-auto bg-purple-600 text-white px-12 py-6 rounded-[3rem] font-black text-[12px] uppercase tracking-widest hover:bg-purple-500 transition-all flex items-center justify-center gap-4 disabled:opacity-20 shadow-2xl">
                  {isGenerating ? <RefreshCcw className="animate-spin" size={20}/> : <Send size={20}/>}
                  {isGenerating ? 'PROCESSANDO' : 'FORJAR'}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8">
                  <Terminal logs={logs.filter(l => l.user === currentUser.username || !l.user)} />
                </div>
                <div className="lg:col-span-4 bg-[#050505] border border-purple-900/10 rounded-[3rem] p-10 flex flex-col justify-center text-center space-y-6">
                  <h4 className="text-[11px] font-black uppercase text-purple-600">Bio-Link v11</h4>
                  <div className="flex items-center justify-around">
                    <div>
                      <p className="text-3xl font-black text-white">{currentUser.plan}</p>
                      <p className="text-[10px] uppercase opacity-40 font-bold tracking-widest">Patente</p>
                    </div>
                    <div className="w-px h-12 bg-purple-900/30"></div>
                    <div>
                      <p className="text-3xl font-black text-white">{currentUser.scriptsCreatedToday}/{siteConfig.freeDailyLimit}</p>
                      <p className="text-[10px] uppercase opacity-40 font-bold tracking-widest">Cargas</p>
                    </div>
                  </div>
                </div>
              </div>

              {currentScript && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-16 animate-in fade-in pb-40">
                  <div className="xl:col-span-4 space-y-8">
                    <div className="bg-[#030303] border border-purple-500/20 p-12 rounded-[4rem] shadow-2xl">
                      <h2 className="text-4xl font-black italic text-white tracking-tighter mb-6">{currentScript.title}</h2>
                      <p className="text-sm opacity-50 mb-12 italic border-l-4 border-purple-600/20 pl-4">"{currentScript.description}"</p>
                      <div className="space-y-6">
                        <InstructionBox title="Lógica Bruxa" content={currentScript.functionality} />
                        <InstructionBox title="Bio-Requisitos" content={currentScript.requirements} icon={<Cpu size={14}/>} />
                        <InstructionBox title="Deploy PC" content={currentScript.pcUsage} />
                        <InstructionBox title="Deploy Mobile" content={currentScript.mobileUsage} />
                      </div>
                    </div>
                  </div>
                  <div className="xl:col-span-8">
                    <div className="bg-[#010101] border border-purple-500/30 rounded-[4rem] overflow-hidden shadow-4xl flex flex-col h-full min-h-[700px]">
                      <div className="bg-purple-950/20 border-b border-purple-900/10 px-12 py-10 flex flex-col sm:flex-row justify-between items-center gap-8">
                        <div className="flex items-center gap-6">
                          <Code2 size={28} className="text-purple-400" />
                          <span className="text-[12px] font-black uppercase text-purple-400">{currentScript.language} v11</span>
                        </div>
                        <div className="flex gap-4">
                          <button onClick={() => copyToClipboard(currentScript.code)} className="px-10 py-5 bg-purple-600/10 border border-purple-500/30 text-purple-400 rounded-3xl transition-all text-[12px] font-black hover:bg-purple-600 hover:text-white">
                            {copied ? <Check size={20} className="animate-success-pop" /> : <Copy size={20}/>} 
                            {copied ? 'COPIADO' : 'COPIAR'}
                          </button>
                          <button onClick={() => downloadScript(currentScript)} className="px-10 py-5 bg-purple-600 text-white rounded-3xl transition-all text-[12px] font-black">
                            BAIXAR
                          </button>
                        </div>
                      </div>
                      <div className="p-12 overflow-auto max-h-[850px] bg-black/60 flex-1 custom-scrollbar">
                        <pre className="text-base text-purple-200/90 whitespace-pre font-mono"><code>{currentScript.code}</code></pre>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="pb-40 animate-in fade-in">
              <div className="flex justify-between items-end border-b border-purple-900/10 pb-20 mb-12">
                <h2 className="text-8xl font-black italic uppercase text-white tracking-tighter">Vault <span className="text-purple-600">V11</span></h2>
                <button onClick={() => { if(confirm('Purgar cofre?')) setSavedScripts([]); }} className="px-12 py-6 border border-red-900/20 text-red-500 hover:bg-red-500/10 rounded-3xl text-[13px] font-black uppercase">LIMPAR VAULT</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
                {(savedScripts || []).map((s) => (
                  <div key={s.id} onClick={() => { setCurrentScript(s); setView('generator'); window.scrollTo(0,0); }} className="bg-[#020202] border border-purple-900/10 p-12 rounded-[4rem] hover:border-purple-600/40 transition-all cursor-pointer flex flex-col shadow-xl">
                    <Box size={32} className="text-purple-400 mb-10" />
                    <h3 className="font-black text-3xl text-white mb-6 line-clamp-2">{s.title}</h3>
                    <p className="text-[11px] opacity-30 mb-10 italic">"{s.description}"</p>
                    <div className="mt-auto text-[11px] font-black text-purple-500 uppercase flex justify-between">
                      <span>{new Date(s.createdAt).toLocaleDateString()}</span>
                      <span>VER ↗</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      <style>{`
        html, body, #root { background: #000; min-height: 100%; }
        @keyframes fade-in { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-in { animation: fade-in 0.8s ease-out forwards; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 12s linear infinite; }
        @keyframes success-pop { 0% { transform: scale(0.5); } 100% { transform: scale(1); } }
        .animate-success-pop { animation: success-pop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #581c87; border-radius: 10px; }
      `}</style>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-6 px-10 py-7 rounded-[2.5rem] transition-all ${active ? 'bg-purple-600 text-white shadow-2xl' : 'hover:bg-purple-600/10 text-purple-500/50'}`}>
    {icon} <span className="text-[14px] font-black uppercase tracking-[0.2em]">{label}</span>
  </button>
);

const InstructionBox: React.FC<{ title: string; content: string, icon?: React.ReactNode }> = ({ title, content, icon }) => (
  <div className="bg-purple-950/10 border border-purple-900/20 p-8 rounded-[2rem]">
    <h4 className="text-[11px] font-black uppercase text-purple-400 mb-3 flex items-center gap-3">{icon || <Zap size={14}/>} {title}</h4>
    <p className="text-[12px] opacity-60 italic font-semibold">{content || "Processando..."}</p>
  </div>
);

export default App;
