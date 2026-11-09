import { Construction } from "lucide-react";
import { Container, EmptyState, PageHeader } from "@/components/ui/misc";

/** Placeholder for pages scheduled in a later roadmap phase. */
export function ComingSoon({
  title,
  phase,
  children,
}: {
  title: string;
  phase: string;
  children: React.ReactNode;
}) {
  return (
    <Container>
      <PageHeader title={title} />
      <EmptyState
        icon={<Construction className="size-8" aria-hidden />}
        title={`Coming in ${phase}`}
      >
        {children}
      </EmptyState>
    </Container>
  );
}
