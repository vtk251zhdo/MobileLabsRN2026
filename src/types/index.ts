export type NewsCategory =
  | 'Політика'
  | 'Економіка'
  | 'Технології'
  | 'Спорт'
  | 'Культура'
  | 'Наука';

export type NewsStatus = 'Опубліковано' | 'Чернетка' | 'На перевірці';

export interface NewsItem {
  id: string;
  title: string;
  category: NewsCategory;
  status: NewsStatus;
  imageUrl: string;
  content: string;
  createdAt: string;
}

export type UserRole = 'Адміністратор' | 'Редактор' | 'Автор' | 'Модератор';
export type UserStatus = 'Активний' | 'Заблокований';

export interface UserItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  registeredAt: string;
}

export type SystemEventType =
  | 'Вхід у систему'
  | 'Вихід із системи'
  | 'Створення новини'
  | 'Редагування новини'
  | 'Видалення новини'
  | 'Зміна статусу користувача (Активний / Заблокований)';

export interface LogItem {
  id: string;
  event: SystemEventType;
  details: string;
  actor: string;
  timestamp: string;
}

export interface NewsFilter {
  category: NewsCategory | 'Усі';
  status: NewsStatus | 'Усі';
}

export interface UsersFilter {
  role: UserRole | 'Усі';
  status: UserStatus | 'Усі';
}