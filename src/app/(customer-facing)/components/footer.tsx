import Link from 'next/link';

export function Footer() {
  return (
    <footer className='mt-16 border-t bg-gray-50'>
      <div className='mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 md:grid-cols-4'>
        <div>
          <div className='text-lg font-semibold text-brand-dark'>Nutrina</div>
          <p className='mt-2 text-sm text-gray-500'>
            Healthy meals, delivered fresh to your door.
          </p>
        </div>
        <FooterCol
          title='Explore'
          links={[
            { label: 'Products', href: '/products' },
            { label: 'Promo', href: '/promo' },
          ]}
        />
        <FooterCol
          title='Company'
          links={[
            { label: 'About', href: '/about' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
        <FooterCol
          title='Articles'
          links={[{ label: 'Blog', href: '/blog' }]}
        />
      </div>
      <div className='border-t py-4 text-center text-xs text-gray-400'>
        © {new Date().getFullYear()} Nutrina. All rights reserved.
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <div className='mb-2 text-sm font-semibold'>{title}</div>
      <ul className='space-y-1'>
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className='text-sm text-gray-500 hover:text-brand-dark'
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
