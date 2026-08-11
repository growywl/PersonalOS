"use client";

import { useEffect, useRef, useState } from "react";

import { seedData, type PersonalData } from "@/lib/personal-os-v11";
import { LocalPersonalOSRepository, type PersonalOSRepository } from "@/lib/personal-os-repository";

export function usePersonalOS() {
  const repository = useRef<PersonalOSRepository | null>(null);
  const [data, setData] = useState<PersonalData>(() => seedData());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      repository.current = new LocalPersonalOSRepository(window.localStorage);
      setData(repository.current.load());
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => { if (hydrated) repository.current?.save(data); }, [data, hydrated]);
  return { data, setData, hydrated };
}
