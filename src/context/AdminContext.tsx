import React, { createContext, useContext, useMemo, useState } from 'react';
import { INITIAL_LOGS, INITIAL_NEWS, INITIAL_USERS } from '../data/mockData';
import {
  LogItem,
  NewsFilter,
  NewsItem,
  SystemEventType,
  UserItem,
  UsersFilter,
  UserStatus,
} from '../types';

interface AdminProfile {
  name: string;
  email: string;
  avatarUrl: string;
}

interface AdminContextValue {
  isAuthenticated: boolean;
  admin: AdminProfile;
  news: NewsItem[];
  filteredNews: NewsItem[];
  users: UserItem[];
  filteredUsers: UserItem[];
  logs: LogItem[];
  newsFilter: NewsFilter;
  usersFilter: UsersFilter;
  setNewsFilter: (filter: NewsFilter) => void;
  setUsersFilter: (filter: UsersFilter) => void;
  login: (email: string) => void;
  logout: () => void;
  addNews: (item: Omit<NewsItem, 'id' | 'createdAt'>) => void;
  updateNews: (id: string, item: Omit<NewsItem, 'id' | 'createdAt'>) => void;
  deleteNews: (id: string) => void;
  toggleUserStatus: (id: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

const formatNow = (): string => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
};

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [admin, setAdmin] = useState<AdminProfile>({
    name: 'Даниіл Жуковський',
    email: 'admin@newsportal.ua',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  });

  const [news, setNews] = useState<NewsItem[]>(INITIAL_NEWS);
  const [users, setUsers] = useState<UserItem[]>(INITIAL_USERS);
  const [logs, setLogs] = useState<LogItem[]>(INITIAL_LOGS);

  const [newsFilter, setNewsFilter] = useState<NewsFilter>({ category: 'Усі', status: 'Усі' });
  const [usersFilter, setUsersFilter] = useState<UsersFilter>({ role: 'Усі', status: 'Усі' });

  // Суворе логування виключно 6 визначених системних подій
  const appendLog = (event: SystemEventType, details: string, actorEmail?: string) => {
    const entry: LogItem = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      event,
      details,
      actor: actorEmail || admin.email,
      timestamp: formatNow(),
    };
    setLogs((prev) => [entry, ...prev]);
  };

  const login = (email: string) => {
    const cleanEmail = email.trim() || 'admin@newsportal.ua';
    setAdmin((prev) => ({ ...prev, email: cleanEmail }));
    setIsAuthenticated(true);
    appendLog('Вхід у систему', `Користувач ${cleanEmail} увійшов до панелі адміністрування`, cleanEmail);
  };

  const logout = () => {
    appendLog('Вихід із системи', `Користувач ${admin.email} завершив сеанс роботи`, admin.email);
    setIsAuthenticated(false);
  };

  const addNews = (data: Omit<NewsItem, 'id' | 'createdAt'>) => {
    const newItem: NewsItem = {
      ...data,
      id: `news-${Date.now()}`,
      createdAt: formatNow(),
    };
    setNews((prev) => [newItem, ...prev]);
    appendLog('Створення новини', `Створено новину: «${newItem.title}» (${newItem.status})`);
  };

  const updateNews = (id: string, data: Omit<NewsItem, 'id' | 'createdAt'>) => {
    setNews((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...data } : item))
    );
    appendLog('Редагування новини', `Оновлено новину ID ${id}: «${data.title}» (${data.status})`);
  };

  const deleteNews = (id: string) => {
    const target = news.find((n) => n.id === id);
    setNews((prev) => prev.filter((item) => item.id !== id));
    appendLog('Видалення новини', `Видалено новину: «${target?.title ?? id}»`);
  };

  const toggleUserStatus = (id: string) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    const nextStatus: UserStatus = target.status === 'Активний' ? 'Заблокований' : 'Активний';
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: nextStatus } : u))
    );
    appendLog(
      'Зміна статусу користувача (Активний / Заблокований)',
      `${target.name} (${target.email}): ${target.status} → ${nextStatus}`
    );
  };

  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      const matchCat = newsFilter.category === 'Усі' || item.category === newsFilter.category;
      const matchStatus = newsFilter.status === 'Усі' || item.status === newsFilter.status;
      return matchCat && matchStatus;
    });
  }, [news, newsFilter]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchRole = usersFilter.role === 'Усі' || user.role === usersFilter.role;
      const matchStatus = usersFilter.status === 'Усі' || user.status === usersFilter.status;
      return matchRole && matchStatus;
    });
  }, [users, usersFilter]);

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        admin,
        news,
        filteredNews,
        users,
        filteredUsers,
        logs,
        newsFilter,
        usersFilter,
        setNewsFilter,
        setUsersFilter,
        login,
        logout,
        addNews,
        updateNews,
        deleteNews,
        toggleUserStatus,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
};