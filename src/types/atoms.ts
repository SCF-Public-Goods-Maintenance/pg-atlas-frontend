export interface BreadcrumbItem {
  preserveSearch?: boolean;
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export interface SkeletonProps {
  className?: string;
}
