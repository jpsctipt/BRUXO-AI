
import React, { useState } from 'react';
import { User, UserPlan } from '../types';
import { Zap, ShieldCheck, ArrowRight, User as UserIcon, Lock } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return setError('Preencha todos os campos!');

    const stored = localStorage.getItem('BRUXO_USERS_DB');
    let users: User[] = stored ? JSON.parse(stored) : [];

    // Ensure initial admin exists
    if (users.length === 0 || !users.find(u => u.username === 'bruxo')) {
      const admin: User = { 
        username: 'bruxo', 
        password: 'bruxo9012', 
        plan: 'ADMIN_SUPREMO', 
        scriptsCreatedToday: 0, 
        lastScriptDate: new Date().toISOString().split('T')[0],
        registeredAt: new Date().toLocaleString(),
        lastLogin: new Date().toLocaleString(),
        activities: [{ action: 'Nascimento do Bruxo Supremo', timestamp: new Date().toLocaleString() }]
      };
      users.push(admin);
      localStorage.setItem('BRUXO_USERS_DB', JSON.stringify(users));
    }

    if (isRegistering) {
      if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
        return setError('Usuário já existe!');
      }
      const newUser: User = {
        username,
        password,
        plan: 'FREE',
        scriptsCreatedToday: 0,
        lastScriptDate: new Date().toISOString().split('T')[0],
        registeredAt: new Date().toLocaleString(),
        lastLogin: new Date().toLocaleString(),
        activities: [{ action: 'Registro no sistema', timestamp: new Date().toLocaleString() }]
      };
      users.push(newUser);
      localStorage.setItem('BRUXO_USERS_DB', JSON.stringify(users));
      onLogin(newUser);
    } else {
      const user = users.find(u => u.username === username && u.password === password);
      if (!user) return setError('Usuário ou senha inválidos!');
      onLogin(user);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden font-mono">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-600/10 blur-[200px] animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-900/10 blur-[200px] animate-pulse"></div>

      <div className="w-full max-w-md relative z-10 space-y-10">
        <div className="text-center space-y-4">
          <div className="inline-block p-6 bg-purple-600/20 border border-purple-500/30 rounded-[2.5rem] mb-6 animate-bounce shadow-2xl">
            <Zap className="text-purple-500 fill-purple-500" size={56} />
          </div>
          <h1 className="text-6xl font-black italic text-white tracking-tighter uppercase leading-none">BRUXO <span className="text-purple-600">MODZ</span></h1>
          <p className="text-[11px] uppercase font-black tracking-[0.5em] text-purple-500/40">Portal do Reino Omni-Infinite</p>
        </div>

        <div className="bg-[#050505] border border-purple-900/30 p-12 rounded-[3.5rem] shadow-4xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-600 to-transparent"></div>
          
          <form onSubmit={handleAuth} className="space-y-8">
            <div className="space-y-5">
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-purple-900 group-focus-within:text-purple-500 transition-colors">
                  <UserIcon size={24}/>
                </div>
                <input 
                  type="text" 
                  placeholder="Seu Usuário" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black border border-purple-900/30 p-7 pl-16 rounded-3xl outline-none focus:border-purple-600 text-white font-black text-lg transition-all shadow-inner"
                />
              </div>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-purple-900 group-focus-within:text-purple-500 transition-colors">
                  <Lock size={24}/>
                </div>
                <input 
                  type="password" 
                  placeholder="Sua Senha" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black border border-purple-900/30 p-7 pl-16 rounded-3xl outline-none focus:border-purple-600 text-white font-black text-lg transition-all shadow-inner"
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-[11px] font-black uppercase text-center animate-shake tracking-widest">{error}</p>}

            <button type="submit" className="w-full bg-purple-600 text-white font-black py-7 rounded-3xl uppercase text-[13px] tracking-[0.3em] hover:bg-purple-500 transition-all flex items-center justify-center gap-4 shadow-[0_20px_60px_rgba(168,85,247,0.4)] active:scale-95">
              {isRegistering ? 'CRIAR CONTA' : 'ACESSAR NÚCLEO'} <ArrowRight size={22}/>
            </button>
          </form>

          <div className="mt-10 pt-10 border-t border-purple-900/10 text-center">
            <button 
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-[11px] font-black uppercase text-purple-500/40 hover:text-purple-400 transition-all tracking-[0.2em]"
            >
              {isRegistering ? 'Voltar para o Login' : 'Não tem conta? Forje uma agora'}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-8 opacity-20 text-[10px] font-black uppercase tracking-[0.5em]">
           <span className="flex items-center gap-3"><ShieldCheck size={16}/> V9.8 SECURE</span>
           <span className="w-2 h-2 rounded-full bg-purple-900"></span>
           <span>ESTADO_ELITE</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
