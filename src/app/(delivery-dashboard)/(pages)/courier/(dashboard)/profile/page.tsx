"use client";

import { useRequireCourierPage } from "@/app/(delivery-dashboard)/api/courier/couriers/(routes)/auth/client";
import { ProfileForm } from "./components/profile-form";

export default function ProfilePage() {
  const { courier, isLoading } = useRequireCourierPage("/courier/profile");

  if (isLoading || !courier) return null;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-2xl font-semibold">Profile</h1>
      <ProfileForm />
    </div>
  );
}
