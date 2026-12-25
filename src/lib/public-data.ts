import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { publicApiFetch } from "@/lib/public-api";
import type { Clinic, Department, Doctor, Paginated, SiteStats, Testimonial } from "@/lib/types";

async function safeFetch<T>(path: string) {
  try {
    return await publicApiFetch<T>(path);
  } catch (error) {
    unstable_rethrow(error);
    console.error(`Could not load ${path}`, error);
    return null;
  }
}

export const getStats = cache(() => safeFetch<SiteStats>("/api/stats"));

export const getDepartments = cache(async () => {
  const data = await safeFetch<{ departments: Department[] }>("/api/departments");
  return data?.departments ?? null;
});

export const getClinics = cache(async () => {
  const data = await safeFetch<{ clinics: Clinic[] }>("/api/clinics");
  return data?.clinics ?? null;
});

export const getTestimonials = cache(async () => {
  const data = await safeFetch<{ reviews: Testimonial[] }>("/api/reviews/latest");
  return data?.reviews ?? [];
});

export const getDoctors = cache(async (query: string) => {
  const data = await safeFetch<Paginated<Doctor>>(`/api/doctors?${query}`);
  return data?.items ?? null;
});
