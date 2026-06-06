import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  children,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
        className
      )}
    >
      <div>
        <h1 className="text-2xl font-bold text-zinc-100 sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-zinc-500 sm:text-base">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}
