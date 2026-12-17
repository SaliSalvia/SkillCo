export type AppTab = { name: string; title: string; md: string; mdSelected?: string };

// One list for the phone's bottom bar and the preview's.
export const tabs: AppTab[] = [
  { name: "index", title: "کشف", md: "explore" },
  { name: "sessions", title: "جلسه‌ها", md: "videocam" },
  { name: "progress", title: "پیشرفت", md: "stairs" },
  { name: "profile", title: "من", md: "person" },
];

