"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPinIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CITIES } from "@/lib/constants";

export function HeroSearch() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("all");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (city !== "all") params.set("location", city);
    const query = params.toString();
    router.push(query ? `/doctors?${query}` : "/doctors");
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="grid w-full max-w-2xl gap-2 rounded-3xl bg-card p-2.5 shadow-lg shadow-primary/10 sm:grid-cols-[1fr_11rem_auto]"
    >
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-primary" />
        <Input
          aria-label="Specialty, condition or doctor"
          placeholder="Specialty or condition"
          value={search}
          maxLength={80}
          onChange={(event) => setSearch(event.target.value)}
          className="h-12 border-transparent bg-muted pl-10 text-base"
        />
      </div>
      <Select value={city} onValueChange={setCity}>
        <SelectTrigger aria-label="City" className="w-full justify-start border-transparent bg-muted text-base data-[size=default]:h-12">
          <MapPinIcon className="size-4.5 text-primary" />
          <span className="flex-1 text-left">
            <SelectValue />
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All cities</SelectItem>
          {CITIES.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" className="h-12 px-6 text-base font-bold">
        <SearchIcon />
        Search
      </Button>
    </form>
  );
}
