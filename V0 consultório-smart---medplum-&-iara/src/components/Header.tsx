import React from 'react';
import { LucideIcon } from 'lucide-react';

interface HeaderProps {
  title: string;
  icon: LucideIcon;
  subtitle?: string;
  actionButton?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, icon: Icon, subtitle, actionButton }) => (
  <header className="p-5 flex items-center justify-between text-[#6B21A8]">
    <div className="flex items-center gap-3">
      <div className="bg-[#6B21A8] p-2.5 rounded-full text-white shadow-md">
        <Icon size={22} />
      </div>
      <div>
        <h1 className="text-xl font-black uppercase tracking-tighter italic leading-none">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 font-medium mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {actionButton && <div>{actionButton}</div>}
  </header>
);
