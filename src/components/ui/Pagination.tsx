import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | string[] | undefined>;
}

function buildPageUrl(basePath: string, page: number, searchParams?: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (key === 'page') continue;
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, v));
      } else if (value !== undefined) {
        params.set(key, value);
      }
    }
  }

  if (page > 1) {
    params.set('page', String(page));
  }

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [1];

  if (current > 3) {
    pages.push('ellipsis');
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) {
    pages.push('ellipsis');
  }

  pages.push(total);

  return pages;
}

export function Pagination({ currentPage, totalPages, basePath, searchParams }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1 pt-12 pb-4">
      {/* Previous */}
      {currentPage > 1 ? (
        <Link
          href={buildPageUrl(basePath, currentPage - 1, searchParams)}
          className="inline-flex items-center justify-center w-10 h-10 text-primary-700 hover:text-primary-950 hover:bg-primary-50 transition-colors"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </Link>
      ) : (
        <span className="inline-flex items-center justify-center w-10 h-10 text-neutral-300 cursor-not-allowed">
          <ChevronLeft className="w-4 h-4" />
        </span>
      )}

      {/* Page numbers */}
      {pages.map((page, index) =>
        page === 'ellipsis' ? (
          <span key={`ellipsis-${index}`} className="inline-flex items-center justify-center w-10 h-10 text-neutral-400 text-sm">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={buildPageUrl(basePath, page, searchParams)}
            className={`inline-flex items-center justify-center w-10 h-10 text-sm font-medium transition-colors ${
              page === currentPage
                ? 'bg-primary-950 text-white'
                : 'text-primary-700 hover:bg-primary-50 hover:text-primary-950'
            }`}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </Link>
        )
      )}

      {/* Next */}
      {currentPage < totalPages ? (
        <Link
          href={buildPageUrl(basePath, currentPage + 1, searchParams)}
          className="inline-flex items-center justify-center w-10 h-10 text-primary-700 hover:text-primary-950 hover:bg-primary-50 transition-colors"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <span className="inline-flex items-center justify-center w-10 h-10 text-neutral-300 cursor-not-allowed">
          <ChevronRight className="w-4 h-4" />
        </span>
      )}
    </nav>
  );
}
