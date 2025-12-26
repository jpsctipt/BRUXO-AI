
import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface TerminalProps {
  logs: LogEntry[];
}

const Terminal: React.FC<TerminalProps> = ({ logs = [] }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-black/80 border border-purple-500/30 rounded-xl p-4 h-64 overflow-y-auto font-mono text-xs shadow-[0_0_15px_rgba(168,85,247,0.05)] custom-scrollbar">
      <div className="flex items-center gap-2 mb-2 border-b border-purple-500/20 pb-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
        <span className="text-[9px] text-purple-500/50 ml-2 uppercase tracking-widest">Bruxo Terminal v11.0</span>
      </div>
      {(logs || []).map((log, i) => (
        <div key={i} className="mb-1.5 animate-in fade-in slide-in-from-left duration-300">
          <span className="text-purple-500/30">[{log.timestamp}]</span>{' '}
          <span className={`
            ${log.type === 'error' ? 'text-red-500' : ''}
            ${log.type === 'success' ? 'text-green-400 font-bold' : ''}
            ${log.type === 'warning' ? 'text-yellow-400' : ''}
            ${log.type === 'info' ? 'text-purple-400' : ''}
          `}>
            {log.message}
          </span>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

export default Terminal;
