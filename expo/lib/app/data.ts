import type { RankIndex } from "./levels";
import type { Candidate } from "./matching";

export type Category = { id: string; title: string; icon: string; android: string };
export type Skill = { id: string; title: string; category: string; icon: string; android: string; learners: number; trend: number; steps: string[] };
export type Review = { by: string; stars: number; text: string; daysAgo: number };
export type Coach = Candidate & {
  name: string;
  city: string;
  headline: string;
  trust: number; // 0..100
  sessions: number;
  hours: number;
  price: number; // toman for 30 minutes
  style: string;
  badges: string[];
  reviews: Review[];
};

export const CITIES = ["تهران", "مشهد", "اصفهان", "شیراز", "تبریز", "کرج", "اهواز", "رشت"] as const;

export const CATEGORIES: Category[] = [
  { id: "lang", title: "زبان", icon: "character.bubble", android: "translate" },
  { id: "code", title: "برنامه‌نویسی", icon: "keyboard", android: "code" },
  { id: "konkur", title: "کنکور", icon: "graduationcap", android: "school" },
  { id: "digital", title: "مهارت دیجیتال", icon: "iphone", android: "devices" },
  { id: "beauty", title: "زیبایی", icon: "paintbrush", android: "brush" },
  { id: "biz", title: "کسب‌وکار", icon: "briefcase", android: "work" },
  { id: "art", title: "هنر و موسیقی", icon: "music.note", android: "music_note" },
];

const steps = (a: string, b: string, c: string, d: string, e: string) => [a, b, c, d, e];

export const SKILLS: Skill[] = [
  { id: "en", title: "مکالمهٔ انگلیسی", category: "lang", icon: "character.bubble", android: "translate", learners: 18400, trend: 24, steps: steps("معرفی خود و جمله‌های روزمره", "گفت‌وگوی روان دربارهٔ کار و سفر", "بحث و استدلال بدون مکث", "ارائه و مذاکرهٔ حرفه‌ای", "تسلط در حد بومی") },
  { id: "ielts", title: "آیلتس", category: "lang", icon: "doc.text", android: "description", learners: 9600, trend: 12, steps: steps("آشنایی با ساختار آزمون", "نمرهٔ ۵٫۵ تا ۶", "نمرهٔ ۶٫۵ تا ۷", "نمرهٔ ۷٫۵ و بالاتر", "نمرهٔ ۸٫۵ و مربی‌گری") },
  { id: "py", title: "پایتون", category: "code", icon: "keyboard", android: "code", learners: 15200, trend: 31, steps: steps("متغیر، شرط و حلقه", "تابع، فایل و کتابخانه‌ها", "شی‌گرایی و پروژهٔ واقعی", "معماری و بهینه‌سازی", "طراحی سیستم‌های بزرگ") },
  { id: "web", title: "طراحی وب", category: "code", icon: "globe", android: "public", learners: 11800, trend: 18, steps: steps("HTML و CSS پایه", "جاوااسکریپت و صفحهٔ واکنش‌گرا", "ری‌اکت و اتصال به سرور", "عملکرد و دسترس‌پذیری", "راهبری تیم فرانت‌اند") },
  { id: "math", title: "ریاضی کنکور", category: "konkur", icon: "chart.line.uptrend.xyaxis", android: "functions", learners: 21300, trend: 9, steps: steps("مرور پایهٔ دهم", "تابع و مثلثات", "حد و مشتق", "تست‌زنی زمان‌دار", "درصد بالای ۸۰") },
  { id: "physics", title: "فیزیک کنکور", category: "konkur", icon: "bolt", android: "bolt", learners: 13900, trend: 6, steps: steps("حرکت و نیرو", "کار و انرژی", "الکتریسیته و مغناطیس", "تست‌های ترکیبی", "درصد بالای ۸۰") },
  { id: "insta", title: "تولید محتوای اینستاگرام", category: "digital", icon: "camera", android: "photo_camera", learners: 12700, trend: 27, steps: steps("تقویم محتوا و عکاسی با موبایل", "ریلز و تدوین", "رشد صفحه و تحلیل آمار", "همکاری و فروش", "برندسازی شخصی") },
  { id: "excel", title: "اکسل", category: "digital", icon: "chart.bar", android: "bar_chart", learners: 8700, trend: 8, steps: steps("فرمول‌های پایه", "جدول محوری و نمودار", "داشبورد مدیریتی", "ماکرو و خودکارسازی", "مدل‌سازی مالی") },
  { id: "makeup", title: "میکاپ", category: "beauty", icon: "paintbrush", android: "brush", learners: 7400, trend: 15, steps: steps("شناخت پوست و ابزار", "میکاپ روزانه", "میکاپ مجلسی", "میکاپ عروس", "مربی و سالن‌دار") },
  { id: "sales", title: "فروش و مذاکره", category: "biz", icon: "briefcase", android: "work", learners: 6900, trend: 11, steps: steps("شناخت مشتری", "ارائهٔ محصول", "پاسخ به مخالفت", "مذاکرهٔ قرارداد بزرگ", "ساخت تیم فروش") },
  { id: "setar", title: "سه‌تار", category: "art", icon: "music.note", android: "music_note", learners: 3200, trend: 5, steps: steps("نت‌خوانی و مضراب", "قطعه‌های ساده", "ردیف و گوشه‌ها", "بداهه‌نوازی", "اجرای صحنه") },
  { id: "calligraphy", title: "خوشنویسی نستعلیق", category: "art", icon: "pencil", android: "edit", learners: 2800, trend: 7, steps: steps("مفردات", "ترکیب حروف", "سطرنویسی", "چلیپا", "سیاه‌مشق و استادی") },
];

const r = (by: string, stars: number, text: string, daysAgo: number): Review => ({ by, stars, text, daysAgo });

export const COACHES: Coach[] = [
  { id: "c1", name: "نگار احمدی", city: "تهران", headline: "مدرس مکالمه و آیلتس، ۸ سال تجربه", skills: { en: 4, ielts: 3 }, rating: 4.9, successRate: 0.96, languages: ["fa", "en"], online: true, trust: 97, sessions: 1240, hours: 860, price: 180000, style: "با مثال‌های روزمره شروع می‌کند، اشتباه‌ها را همان لحظه و آرام اصلاح می‌کند و در پایان هر جلسه یک تمرین کوتاه می‌دهد.", badges: ["پاسخ‌گویی سریع", "۱۰۰۰ جلسه", "محبوب تهران"], reviews: [r("سارا م.", 5, "در ده جلسه ترسم از صحبت کردن ریخت.", 2), r("امیر ک.", 5, "دقیق و منظم؛ برنامهٔ هر جلسه مشخص بود.", 9), r("هانیه ر.", 4, "عالی بود، فقط کاش جلسه‌ها طولانی‌تر بود.", 21)] },
  { id: "c2", name: "آرش کریمی", city: "اصفهان", headline: "برنامه‌نویس ارشد پایتون", skills: { py: 4, web: 2 }, rating: 4.8, successRate: 0.93, languages: ["fa", "en"], online: true, trust: 94, sessions: 780, hours: 610, price: 220000, style: "کد را زنده و قدم‌به‌قدم می‌نویسد، از شما می‌خواهد خط بعد را حدس بزنید و روی خطاها مکث می‌کند.", badges: ["حل مسئلهٔ زنده", "۵۰۰ جلسه"], reviews: [r("پویا ن.", 5, "اولین بار بود که حلقه‌ها را واقعاً فهمیدم.", 1), r("مینا ش.", 5, "پروژهٔ دانشگاهم را با هم ساختیم.", 6)] },
  { id: "c3", name: "مریم حسینی", city: "مشهد", headline: "دبیر ریاضی، رتبهٔ دو رقمی کنکور", skills: { math: 4, physics: 2 }, rating: 4.9, successRate: 0.95, languages: ["fa"], online: true, trust: 96, sessions: 1510, hours: 1120, price: 160000, style: "هر مبحث را با یک تست شروع می‌کند، راه کوتاه را بعد از راه اصلی نشان می‌دهد و زمان می‌گیرد.", badges: ["۱۰۰۰ جلسه", "برترین مشهد"], reviews: [r("علی ب.", 5, "درصد ریاضی‌ام از ۳۰ به ۶۵ رسید.", 4), r("زهرا ف.", 5, "صبور و دقیق.", 12)] },
  { id: "c4", name: "سینا رضایی", city: "تهران", headline: "طراح وب و مدرس ری‌اکت", skills: { web: 3, py: 2 }, rating: 4.7, successRate: 0.9, languages: ["fa", "en"], online: false, trust: 91, sessions: 430, hours: 350, price: 200000, style: "از روی صفحهٔ خودش طراحی می‌کند و هر تغییر را با دلیل توضیح می‌دهد.", badges: ["بازخورد دقیق"], reviews: [r("نیما ج.", 5, "اولین سایتم را در سه جلسه بالا آوردم.", 3)] },
  { id: "c5", name: "الهام مرادی", city: "شیراز", headline: "میکاپ آرتیست و مدرس سالن", skills: { makeup: 4 }, rating: 4.8, successRate: 0.92, languages: ["fa"], online: true, trust: 93, sessions: 620, hours: 410, price: 190000, style: "با دوربین نزدیک نشان می‌دهد، بعد از شما می‌خواهد همان حرکت را تکرار کنید.", badges: ["محبوب شیراز", "۵۰۰ جلسه"], reviews: [r("نرگس ط.", 5, "خط چشمم بالاخره قرینه شد!", 5)] },
  { id: "c6", name: "حامد نوری", city: "تبریز", headline: "مشاور فروش و مذاکره", skills: { sales: 3, excel: 2 }, rating: 4.6, successRate: 0.88, languages: ["fa", "tr"], online: true, trust: 89, sessions: 310, hours: 260, price: 240000, style: "با نقش‌آفرینی تمرین می‌دهد و مکالمه را بعد از تمرین جمله‌به‌جمله مرور می‌کند.", badges: ["تمرین عملی"], reviews: [r("کاوه د.", 4, "تمرین‌های مذاکره خیلی واقعی بود.", 8)] },
  { id: "c7", name: "ترانه صادقی", city: "تهران", headline: "تولیدکنندهٔ محتوا، ۲۰۰ هزار دنبال‌کننده", skills: { insta: 4 }, rating: 4.8, successRate: 0.91, languages: ["fa"], online: true, trust: 92, sessions: 540, hours: 330, price: 210000, style: "صفحهٔ شما را زنده بررسی می‌کند و برای هفتهٔ بعد سه ایدهٔ مشخص می‌دهد.", badges: ["بررسی زندهٔ صفحه"], reviews: [r("شیما ع.", 5, "ریلزهایم سه برابر دیده شد.", 2)] },
  { id: "c8", name: "بهروز کاظمی", city: "کرج", headline: "دبیر فیزیک کنکور", skills: { physics: 4, math: 3 }, rating: 4.7, successRate: 0.9, languages: ["fa"], online: false, trust: 90, sessions: 890, hours: 700, price: 150000, style: "اول شکل می‌کشد، بعد فرمول می‌نویسد و هر مسئله را با یک آزمایش ذهنی توضیح می‌دهد.", badges: ["۵۰۰ جلسه"], reviews: [r("مهدی ق.", 5, "الکتریسیته دیگر کابوس نیست.", 10)] },
  { id: "c9", name: "پریسا یزدانی", city: "اصفهان", headline: "خوشنویس و نوازندهٔ سه‌تار", skills: { calligraphy: 4, setar: 3 }, rating: 5.0, successRate: 0.97, languages: ["fa"], online: true, trust: 98, sessions: 360, hours: 420, price: 170000, style: "آرام و با حوصله؛ دست شما را از روی دوربین می‌بیند و زاویهٔ قلم را اصلاح می‌کند.", badges: ["امتیاز کامل", "برترین اصفهان"], reviews: [r("لیلا س.", 5, "کلاس‌هایش مثل مراقبه است.", 7)] },
  { id: "c10", name: "کیان شریفی", city: "تهران", headline: "تحلیلگر داده و مدرس اکسل", skills: { excel: 4, py: 2 }, rating: 4.7, successRate: 0.89, languages: ["fa", "en"], online: true, trust: 90, sessions: 470, hours: 300, price: 175000, style: "روی فایل واقعی شما کار می‌کند و میان‌برها را در عمل نشان می‌دهد.", badges: ["کار روی فایل شما"], reviews: [r("رضا ح.", 5, "گزارش ماهانه‌ام از دو ساعت به ده دقیقه رسید.", 3)] },
];

export const LEARNERS = [
  { id: "l1", name: "سارا محمدی", city: "تهران" },
  { id: "l2", name: "امیرحسین کاوه", city: "کرج" },
  { id: "l3", name: "نازنین فتحی", city: "رشت" },
];

export type Challenge = { id: string; title: string; goal: number; unit: string; xp: number; period: "daily" | "weekly"; city?: boolean };
export const CHALLENGES: Challenge[] = [
  { id: "d1", title: "یک جلسهٔ زنده امروز", goal: 1, unit: "جلسه", xp: 40, period: "daily" },
  { id: "d2", title: "۲۰ دقیقه تمرین", goal: 20, unit: "دقیقه", xp: 25, period: "daily" },
  { id: "w1", title: "سه جلسه در این هفته", goal: 3, unit: "جلسه", xp: 150, period: "weekly" },
  { id: "w2", title: "چالش شهر: ۵۰۰ ساعت یادگیری", goal: 500, unit: "ساعت", xp: 300, period: "weekly", city: true },
];

export type Leader = { name: string; xp: number; city: string };
const names = ["نگار احمدی", "آرش کریمی", "مریم حسینی", "پریسا یزدانی", "کیان شریفی", "ترانه صادقی", "حامد نوری", "الهام مرادی", "سینا رضایی", "بهروز کاظمی", "یاسمن توکلی", "فرهاد ملکی", "دنیا رستمی", "مانی اسدی"];
export const LEADERS: Leader[] = names.map((name, i) => ({ name, xp: 5200 - i * 310 - (i % 3) * 45, city: CITIES[i % 4] }));

export const TIPS = [20000, 50000, 100000];
export const TOPUPS = [200000, 500000, 1000000];

export const skill = (id: string) => SKILLS.find((s) => s.id === id);
export const coach = (id: string) => COACHES.find((c) => c.id === id);
export const partnerName = (id: string) => coach(id)?.name ?? LEARNERS.find((l) => l.id === id)?.name ?? "کاربر";
export const coachesFor = (skillId: string) => COACHES.filter((c) => c.skills[skillId] !== undefined).sort((a, b) => b.rating - a.rating);
export const topRank = (c: Coach): RankIndex => Math.max(...Object.values(c.skills)) as RankIndex;
