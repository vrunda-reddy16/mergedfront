import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { usePageDescription } from "@/components/admin/PageMeta";

export function PageShell({
  title: _title,
  description,
  className,
  children,
}: {
  title?: string;
  description?: string;
  className?: string;
  children?: ReactNode;
}) {
  usePageDescription(description);

  return (
    <div
      className={cn(
        "animate-in fade-in duration-500 flex flex-col gap-6 p-4 md:p-8 h-full min-h-0",
        className,
      )}
    >
      {children ?? (
        <Card className="rounded-[18px] border-border">
          <CardContent className="p-8 text-sm text-muted-foreground">
            This section is ready for future functionality.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
