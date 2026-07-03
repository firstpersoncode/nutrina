import { CustomerInfoForm } from "./components/customer-info-form";

export const metadata = { title: "My info" };

export default function CustomerInfoPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Your information</h1>
      <p className="mt-2 text-gray-600">
        Tell us who you are and where to deliver. We use your WhatsApp number for
        order updates and verification. Your info is saved to this device so you
        can check out faster.
      </p>
      <div className="mt-6">
        <CustomerInfoForm />
      </div>
    </div>
  );
}
