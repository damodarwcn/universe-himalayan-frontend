import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

export function getImageUrl(path?: string | null): string {
  if (!path) return "";

  const storageBase =
    process.env.NEXT_PUBLIC_STORAGE_URL ||
    "https://project.webcreationnepal.com/universe-himalayan-backend/public/storage";
  const baseUrl =
    process.env.NEXT_PUBLIC_IMAGE_URL ||
    "https://project.webcreationnepal.com/universe-himalayan-backend/public";

  if (path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }

  // Replace any localhost or 127.0.0.1 storage URLs with active storageBase
  if (
    path.startsWith("http://localhost") ||
    path.startsWith("http://127.0.0.1") ||
    path.startsWith("https://localhost")
  ) {
    const storageIndex = path.indexOf("/storage/");
    if (storageIndex !== -1) {
      return `${storageBase}${path.substring(storageIndex + "/storage".length)}`;
    }
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  if (path.startsWith("/storage/")) {
    return `${storageBase}${path.substring("/storage".length)}`;
  }

  if (path.startsWith("storage/")) {
    return `${storageBase}/${path.substring("storage/".length)}`;
  }

  if (path.startsWith("/")) {
    return `${baseUrl}${path}`;
  }

  return `${storageBase}/${path}`;
}
