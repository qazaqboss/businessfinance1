'use client';

import { useEffect, useState } from 'react';
import { clientsApi } from '@/lib/api';
import type { Client, EmploymentType } from '@/types';
import { ClientStatus, RiskGrade } from '@/types';
import Link from 'next/link';
import clsx from 'clsx';

const RISK_BADGE: Record<string, string> = {
  A: 'bg-green-100 text-green-700 border-green-200',
  B: 'bg-blue-100 text-blue-700 border-blue-200',
  C: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  D: 'bg-orange-100 text-orange-700 border-orange-200',
  E: 'bg-red-100 text-red-700 border-red-200',
  UNKNOWN: 'bg-slate-100 text-slate-500 border-slate-200',
};

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'bg-green-50 text-green-700',
  BLACKLISTED: 'bg-red-50 text-red-700',
  ARCHIVED: 'bg-slate-50 text-slate-500',
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Активный',
  BLACKLISTED: 'Черный список',
  ARCHIVED: 'Архив',
};

const EMPLOYMENT_LABELS: Record<string, string> = {
  EMPLOYED: 'Наёмный работник',
  SELF_EMPLOYED: 'Самозанятый',
  UNEMPLOYED: 'Безработный',
  RETIRED: 'Пенсионер',
};

interface CreateClientForm {
  iin: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  employmentType: EmploymentType;
  monthlyIncome: string;
  creditScore: string;
  notes: string;
}

const initialForm: CreateClientForm = {
  iin: '',
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  city: '',
  address: '',
  employmentType: 'EMPLOYED' as EmploymentType,
  monthlyIncome: '',
  creditScore: '',
  notes: '',
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [showPanel, setShowPanel] = useState(false);
  const [form, setForm] = useState<CreateClientForm>(initialForm);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const loadClients = async () => {
    setIsLoading(true);
    try {
      const res = await clientsApi.list({
        page,
        limit: 20,
        search: search || undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
      });
      setClients(res.data);
      setTotal(res.pagination.total);
      setPages(res.pagination.pages);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, [page, search, statusFilter]); // eslint-disable-line

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    try {
      await clientsApi.create({
        iin: form.iin,
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        email: form.email || null,
        city: form.city || null,
        address: form.address || null,
        employmentType: form.employmentType,
        monthlyIncome: parseFloat(form.monthlyIncome),
        creditScore: form.creditScore ? parseInt(form.creditScore) : 0,
        notes: form.notes || null,
      });
      setShowPanel(false);
      setForm(initialForm);
      loadClients();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setFormError(axiosErr.response?.data?.error || 'Ошибка создания клиента');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-64 relative">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Поиск по имени, телефону, ИИН..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {['ALL', 'ACTIVE', 'BLACKLISTED'].map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={clsx(
                'px-3 py-1.5 rounded-md text-xs font-medium transition',
                statusFilter === s ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              )}
            >
              {s === 'ALL' ? 'Все' : STATUS_LABELS[s] || s}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowPanel(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Добавить клиента
        </button>
      </div>

      {/* Stats bar */}
      <p className="text-sm text-slate-500">Найдено: <span className="font-medium text-slate-700">{total}</span> клиентов</p>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ИИН</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ФИО</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Телефон</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Доход, ₸</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Скор</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Рейтинг</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Статус</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Займы</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 9 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-slate-200 rounded w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                    Клиенты не найдены
                  </td>
                </tr>
              ) : (
                clients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 font-mono text-slate-600">{client.iin}</td>
                    <td className="px-4 py-3">
                      <Link href={`/clients/${client.id}`} className="font-medium text-slate-800 hover:text-blue-600">
                        {client.lastName} {client.firstName}
                      </Link>
                      <p className="text-xs text-slate-400">{client.city}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{client.phone}</td>
                    <td className="px-4 py-3 text-right font-medium">{Number(client.monthlyIncome).toLocaleString('ru')}</td>
                    <td className="px-4 py-3 text-center font-medium">{client.creditScore}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={clsx('inline-block px-2 py-0.5 rounded-full text-xs font-bold border', RISK_BADGE[client.riskGrade] || RISK_BADGE.UNKNOWN)}>
                        {client.riskGrade}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={clsx('inline-block px-2 py-0.5 rounded-full text-xs font-medium', STATUS_BADGE[client.status])}>
                        {STATUS_LABELS[client.status] || client.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-slate-500">{client._count?.loans ?? 0}</td>
                    <td className="px-4 py-3">
                      <Link href={`/clients/${client.id}`} className="text-blue-600 hover:text-blue-800 text-xs font-medium">
                        Открыть
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">Страница {page} из {pages}</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-md disabled:opacity-50 hover:bg-slate-50"
              >
                Назад
              </button>
              <button
                onClick={() => setPage(p => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-md disabled:opacity-50 hover:bg-slate-50"
              >
                Вперёд
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Slide-in panel */}
      {showPanel && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setShowPanel(false)} />
          <div className="w-full max-w-lg bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-800">Новый клиент</h2>
              <button onClick={() => setShowPanel(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreate} className="flex-1 overflow-y-auto p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{formError}</div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Имя *</label>
                  <input required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Фамилия *</label>
                  <input required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">ИИН * (12 цифр)</label>
                <input required maxLength={12} value={form.iin} onChange={e => setForm({ ...form, iin: e.target.value.replace(/\D/g, '') })}
                  placeholder="123456789012"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Телефон *</label>
                <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="+77001234567"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Город</label>
                  <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Кредитный скор</label>
                  <input type="number" min="0" max="1000" value={form.creditScore} onChange={e => setForm({ ...form, creditScore: e.target.value })}
                    placeholder="0-1000"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Тип занятости *</label>
                <select value={form.employmentType} onChange={e => setForm({ ...form, employmentType: e.target.value as EmploymentType })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="EMPLOYED">Наёмный работник</option>
                  <option value="SELF_EMPLOYED">Самозанятый</option>
                  <option value="UNEMPLOYED">Безработный</option>
                  <option value="RETIRED">Пенсионер</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ежемесячный доход (₸) *</label>
                <input required type="number" min="1" value={form.monthlyIncome} onChange={e => setForm({ ...form, monthlyIncome: e.target.value })}
                  placeholder="350000"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Адрес</label>
                <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Заметки</label>
                <textarea rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
              </div>
            </form>

            <div className="px-6 py-4 border-t border-slate-200 flex gap-3">
              <button
                type="button"
                onClick={() => setShowPanel(false)}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Отмена
              </button>
              <button
                type="submit"
                form="create-client-form"
                disabled={formLoading}
                onClick={handleCreate}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium transition"
              >
                {formLoading ? 'Создание...' : 'Создать клиента'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
