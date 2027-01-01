const DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Latin digits to Persian digits, for everything the app shows. */
export function fa(value: number | string): string {
  return String(value).replace(/\d/g, (d) => DIGITS[Number(d)]);
}

/** Persian or Arabic digits typed by the person back to Latin, for storing. */
export function latin(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

/** 1250000 → "۱٬۲۵۰٬۰۰۰" */
export function grouped(value: number): string {
  const sign = value < 0 ? "−" : "";
  return sign + fa(Math.abs(Math.round(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "٬"));
}

export function toman(value: number): string {
  return `${grouped(value)} تومان`;
}

/** A phone number as typed (spaces, dashes, +98, Persian digits) to 09xxxxxxxxx, or null when it is not an Iranian mobile. */
export function normalizePhone(input: string): string | null {
  let d = latin(input).replace(/[^\d+]/g, "");
  if (d.startsWith("+98")) d = "0" + d.slice(3);
  else if (d.startsWith("0098")) d = "0" + d.slice(4);
  else if (d.startsWith("98") && d.length === 12) d = "0" + d.slice(2);
  else if (d.startsWith("9") && d.length === 10) d = "0" + d;
  return /^09\d{9}$/.test(d) ? d : null;
}

/** An email as typed (spaces, capitals) to its stored form, or null when it is not an email address. */
export function normalizeEmail(input: string): string | null {
  const e = input.trim().toLowerCase();
  return e.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(e) ? e : null;
}

/** 09121234567 → "۰۹۱۲ ۱۲۳ ۴۵۶۷" */
export function prettyPhone(phone: string): string {
  return fa(`${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`);
}

const DAY = 86_400_000;

export function relativeDay(at: number, now = Date.now()): string {
  const start = (t: number) => new Date(new Date(t).setHours(0, 0, 0, 0)).getTime();
  const diff = Math.round((start(at) - start(now)) / DAY);
  if (diff === 0) return "امروز";
  if (diff === 1) return "فردا";
  if (diff === -1) return "دیروز";
  if (diff > 1) return `${fa(diff)} روز دیگر`;
  return `${fa(-diff)} روز پیش`;
}

export function clock(at: number): string {
  const d = new Date(at);
  return fa(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
}

const WEEKDAYS = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];

/** "سه‌شنبه ۲۷ آذر": the weekday with the Solar Hijri date where the phone can format it, the weekday alone otherwise. */
export function jalaliDay(at: number): string {
  const d = new Date(at);
  try {
    const text = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "long" }).format(d);
    if (/[۰-۹]/.test(text)) return `${WEEKDAYS[d.getDay()]} ${text}`;
  } catch {
    // Falls through to the weekday.
  }
  return WEEKDAYS[d.getDay()];
}
