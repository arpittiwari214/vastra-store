import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex items-center space-x-2 text-sm text-Primary-600">
        <li>
          <Link href="/" className="hover:text-Secondary-500 transition-colors">
            Home
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center space-x-2">
            <ChevronRight className="w-4 h-4 text-Primary-300" />
            {item.href ? (
              <Link href={item.href} className="hover:text-Secondary-500 transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-Primary-950 font-medium" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
