import { Directory, File, Paths } from 'expo-file-system';

export interface FSItem {
  name: string;
  uri: string;
  isDirectory: boolean;
  size: number;
  modificationTime: number | null;
  extension: string;
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || bytes < 0 || Number.isNaN(bytes)) {
    return '0 Б';
  }
  if (bytes === 0) return '0 Б';
  const k = 1024;
  const sizes = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(i === 0 ? 0 : 2)} ${sizes[i]}`;
}

export function formatTimestamp(ts: number | null | undefined): string {
  if (!ts) return 'Невідомо';
  const ms = ts < 1e12 ? ts * 1000 : ts;
  const date = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function getFileTypeLabel(name: string, isDirectory: boolean): string {
  if (isDirectory) return 'Директорія (Папка)';
  const parts = name.split('.');
  if (parts.length < 2) return 'Файл без розширення';
  const ext = parts[parts.length - 1].toLowerCase();
  const map: Record<string, string> = {
    txt: 'Текстовий документ (.txt)',
    md: 'Markdown документ (.md)',
    json: 'Дані JSON (.json)',
    log: 'Файл журналу (.log)',
    csv: 'Табличні дані (.csv)',
  };
  return map[ext] || `Файл формату .${ext.toUpperCase()}`;
}

export function getExtension(name: string, isDirectory: boolean): string {
  if (isDirectory) return 'DIR';
  const parts = name.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : 'FILE';
}

export function ensureWorkspaceInitialized(): Directory {
  const workspace = new Directory(Paths.document, 'FileManagerLab5');
  if (!workspace.exists) {
    workspace.create({ intermediates: true });

    const docsFolder = new Directory(workspace, 'Документи');
    docsFolder.create({ intermediates: true });

    const notesFolder = new Directory(workspace, 'Нотатки');
    notesFolder.create({ intermediates: true });

    const welcomeFile = new File(workspace, 'readme_lab5.txt');
    welcomeFile.create();
    welcomeFile.write(
      'Лабораторна робота №5.\nЦей файл створено за допомогою нового обʼєктного API expo-file-system (класи File, Directory, Paths).'
    );

    const todoFile = new File(docsFolder, 'zvit_plan.txt');
    todoFile.create();
    todoFile.write(
      '1. Перевірити статистику памʼяті пристрою\n2. Створити нову папку та .txt файл\n3. Відредагувати вміст і зберегти зміни'
    );
  }
  return workspace;
}