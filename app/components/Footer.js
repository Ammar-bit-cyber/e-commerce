const footerLinks = [
  { title: "Shop", items: ["New arrivals", "Best sellers", "Gift cards"] },
  { title: "About", items: ["Our story", "Journal", "Careers"] },
  { title: "Support", items: ["Shipping", "Returns", "Contact"] },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-10">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <p className="text-lg font-semibold tracking-[0.2em] text-slate-900 uppercase">
              LUMA
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Thoughtful furniture and timeless details for spaces that feel calm,
              refined, and personal.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerLinks.map((section) => (
              <div key={section.title}>
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-900">
                  {section.title}
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-sm text-slate-500">
          © 2026 Luma. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
