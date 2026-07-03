import { requireCourierPage } from "@/app/(delivery-dashboard)/api/courier/auth/services/server";
import { ProfileForm } from "./components/profile-form";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const courier = await requireCourierPage("/courier/profile");
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-2xl font-semibold">Profile</h1>
      <ProfileForm initial={courier} />
    </div>
  );
}
