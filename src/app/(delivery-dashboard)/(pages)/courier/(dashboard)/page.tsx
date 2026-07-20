"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CourierIndex() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/courier/delivery");
  }, [router]);
  return null;
}
