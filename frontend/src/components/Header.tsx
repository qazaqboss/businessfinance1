'use client';

import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Дашборд',
  '/clients': 'Клиенты',
  '/applications': 'Кредитные заявки',
  '/loans': 'Займы',
  '/payments': 'Платежи',
};

const roleColors: Record<string, string> = {
  ADMIN: 'bg-purple-100 text-purple-700',
  CREDIT_MANAGER: 'bg-blue-100 text-blue-700',
  UNDERWRITER: 'bg-green-100 text-green-700',
  COLLECTOR: 'bg-orange-100 text-orange-700',
  ACCOUNTANT: 'bg-yellow-100 text-yellow-700',
  ANALYST: 'bg-slate-100 text-slate-700',
};

const roleLabels: Record<string, string> = {
  ADMIN: 'Администратор',
  CREDIT_MANAGER: 'Кредитный менеджер',
  UNDERWRITER: 'Андеррайтер',
  COLLECTOR: 'Коллектор',
  ACCOUNTANT: 'Бухгалтер',
  ANALYST: 'Аналитик',
};

export default function Header() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const getTitle = () => {
    for (const [path, title] of Object.entries(pageTitles)) {
      if (pathname === path || pathname.startsWith(path + '/')) {
        return title;
      }
    }
    return 'MFO CRM';
  };

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between">
      <div>
        <h1 className="text-lg font-semibold text-slate-800">{getTitle()}</h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Org badge */}
        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-200">
          {user?.organization?.name || 'Организация'}
        </span>

        {/* Notification bell */}
        <button className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>

        {/* User info */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-medium text-slate-700">
              {user?.firstName} {user?.lastName}
            </div>
            <div className={`text-xs px-1.5 py-0.5 rounded font-medium inline-block ${roleColors[user?.role || ''] || 'bg-slate-100 text-slate-600'}`}>
              {roleLabels[user?.role || ''] || user?.role}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
