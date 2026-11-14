import {
  LogItem,
  NewsCategory,
  NewsItem,
  NewsStatus,
  SystemEventType,
  UserItem,
  UserRole,
  UserStatus,
} from '../types';

const CATEGORIES: NewsCategory[] = ['Політика', 'Економіка', 'Технології', 'Спорт', 'Культура', 'Наука'];
const NEWS_STATUSES: NewsStatus[] = ['Опубліковано', 'Чернетка', 'На перевірці'];
const ROLES: UserRole[] = ['Адміністратор', 'Редактор', 'Автор', 'Модератор'];

const CATEGORY_IMAGES: Record<NewsCategory, string[]> = {
  Політика: [
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80',
  ],
  Економіка: [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  ],
  Технології: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
  ],
  Спорт: [
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=800&q=80',
  ],
  Культура: [
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?auto=format&fit=crop&w=800&q=80',
  ],
  Наука: [
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
  ],
};

const FIRST_NAMES = ['Олександр', 'Ірина', 'Дмитро', 'Наталія', 'Максим', 'Олена', 'Артем', 'Вікторія', 'Богдан', 'Софія'];
const LAST_NAMES = ['Коваленко', 'Шевченко', 'Бондаренко', 'Ткаченко', 'Мельник', 'Кравчук', 'Савченко', 'Олійник', 'Поліщук', 'Лисенко'];

export const INITIAL_NEWS: NewsItem[] = Array.from({ length: 55 }, (_, i) => {
  const index = i + 1;
  const category = CATEGORIES[i % CATEGORIES.length];
  const status = NEWS_STATUSES[i % NEWS_STATUSES.length];
  const imagesPool = CATEGORY_IMAGES[category];
  const imageUrl = imagesPool[i % imagesPool.length];
  const day = String((i % 28) + 1).padStart(2, '0');
  const month = String((i % 11) + 1).padStart(2, '0');

  return {
    id: `news-${index}`,
    title: `Новина №${index}: Ключові події у сфері "${category}"`,
    category,
    status,
    imageUrl,
    content:
      `Детальний аналітичний матеріал №${index} у категорії «${category}». ` +
      `У публікації розглянуто актуальні тенденції, експертні оцінки та подальші перспективи розвитку галузі у 2026 році. ` +
      `Матеріал підготовлено редакцією порталу новин для оперативного інформування читачів.`,
    createdAt: `${day}.${month}.2026 14:${String(i % 60).padStart(2, '0')}`,
  };
});

export const INITIAL_USERS: UserItem[] = Array.from({ length: 55 }, (_, i) => {
  const index = i + 1;
  const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
  const lastName = LAST_NAMES[(i * 3) % LAST_NAMES.length];
  const role = ROLES[i % ROLES.length];
  const status: UserStatus = i % 5 === 0 ? 'Заблокований' : 'Активний';

  return {
    id: `user-${index}`,
    name: `${firstName} ${lastName}`,
    email: `user${index}@newsportal.ua`,
    role,
    status,
    registeredAt: `${String((i % 28) + 1).padStart(2, '0')}.09.2026`,
  };
});

const SEED_EVENTS: { event: SystemEventType; details: string }[] = [
  { event: 'Вхід у систему', details: 'Успішна авторизація адміністратора' },
  { event: 'Створення новини', details: 'Додано чернетку матеріалу в каталог' },
  { event: 'Редагування новини', details: 'Оновлено заголовок та категорію публікації' },
  { event: 'Зміна статусу користувача (Активний / Заблокований)', details: 'Оновлено права доступу облікового запису' },
  { event: 'Видалення новини', details: 'Видалено застарілий запис із бази новин' },
  { event: 'Вихід із системи', details: 'Завершення робочої сесії оператора' },
];

export const INITIAL_LOGS: LogItem[] = Array.from({ length: 55 }, (_, i) => {
  const index = 55 - i;
  const template = SEED_EVENTS[i % SEED_EVENTS.length];

  return {
    id: `log-${index}`,
    event: template.event,
    details: `${template.details} (запис #${index})`,
    actor: 'admin@newsportal.ua',
    timestamp: `14.11.2026 ${String(10 + (i % 12)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`,
  };
});