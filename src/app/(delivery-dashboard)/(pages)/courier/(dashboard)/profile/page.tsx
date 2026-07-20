import { requireCourierPage } from "@/app/(delivery-dashboard)/api/services/server.auth";
import { ProfileForm } from "./components/profile-form";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  await requireCourierPage("/courier/profile");
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-2xl font-semibold">Profile</h1>
      <ProfileForm />
    </div>
  );
}
