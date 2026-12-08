import { z } from "zod";

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "photographer";

const phone = z.string().trim().regex(/^\+?[0-9\s-]{9,16}$/, "Enter a valid phone number");

export const registerSchema = z.object({
  full_name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8, "Use at least 8 characters").max(72),
  phone,
  whatsapp: phone,
  city: z.string().trim().min(2).max(60),
  profile_type: z.enum(["photographer", "studio"]),
});

const title = (x: string) => x.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
const list = z.string().optional().transform((v) => (v ?? "").split(",").map((x) => title(x.trim())).filter(Boolean).slice(0, 20));
const url = z.string().trim().url().max(200).or(z.literal("")).transform((v) => v || null);

export const profileSchema = z.object({
  studio_name: z.string().trim().max(80).transform((v) => v || null),
  bio: z.string().trim().max(3000).transform((v) => v || null),
  city: z.string().trim().min(2).max(60),
  address: z.string().trim().max(200).transform((v) => v || null),
  whatsapp: phone,
  experience: z.string().trim().max(60).transform((v) => v || null),
  languages: list, specialties: list, event_types: list, styles: list, service_areas: list,
  availability_note: z.string().trim().max(200).transform((v) => v || null),
  starting_price: z.coerce.number().int().min(0).max(10_000_000).nullable().or(z.literal("").transform(() => null)),
  price_unit: z.string().trim().max(30).transform((v) => v || null),
  instagram: url, facebook: url, website: url,
});

export const MAX_IMAGE = 8 * 1024 * 1024;
export const MAX_VIDEO = 50 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const VIDEO_TYPES = ["video/mp4", "video/webm"];

export const EVENT_TYPES = ["Wedding", "Mehndi", "Barat", "Walima", "Engagement", "Birthday", "Corporate", "Portrait", "Fashion", "Product", "Travel", "Other"];

export const inquirySchema = z.object({
  slug: z.string().min(1).max(80),
  customer_name: z.string().trim().min(2).max(80),
  customer_email: z.string().trim().toLowerCase().email().max(120),
  customer_phone: phone,
  customer_whatsapp: z.string().trim().max(20).transform((v) => v || null).refine((v) => !v || /^\+?[0-9\s-]{9,16}$/.test(v), "Enter a valid WhatsApp number"),
  event_type: z.string().trim().min(2).max(40),
  event_date: z.string().refine((d) => !isNaN(Date.parse(d)) && new Date(d) >= new Date(new Date().toDateString()), "Choose a date today or later"),
  event_location: z.string().trim().min(2).max(100),
  event_address: z.string().trim().max(200).transform((v) => v || null),
  event_duration: z.string().trim().max(40).transform((v) => v || null),
  budget: z.string().trim().max(40).transform((v) => v || null),
  requirements: z.string().trim().max(3000).transform((v) => v || null),
  preferred_contact_method: z.enum(["email", "phone", "whatsapp"]),
  accepted_disclaimer: z.literal("on", { errorMap: () => ({ message: "Please confirm that you understand this is an inquiry only." }) }),
});
