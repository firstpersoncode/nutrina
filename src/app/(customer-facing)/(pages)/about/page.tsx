export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold">About Nutrina</h1>
      <div className="prose mt-6 max-w-none text-gray-600">
        <p>
          Nutrina exists to make healthy eating effortless. We believe good food
          is the foundation of a good life — so we craft balanced, nutritionist-
          designed meals and deliver them fresh, on a schedule that fits you.
        </p>
        <h2>Our goals</h2>
        <ul>
          <li>Make nutritious meals accessible and convenient.</li>
          <li>Source quality, wholesome ingredients.</li>
          <li>Support your wellness journey with flexible subscriptions.</li>
        </ul>
        <h2>Our services</h2>
        <p>
          Weekly to yearly meal plans, curated promos, and reliable delivery —
          all managed by a team that cares about what you eat.
        </p>
      </div>
    </div>
  );
}
