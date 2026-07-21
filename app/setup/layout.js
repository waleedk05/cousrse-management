import { Container } from "@/components/ui";

export default function SetupLayout({ children }) {
  return (
    <div className="min-h-screen bg-background py-8 sm:py-12">
      <Container className="max-w-6xl">{children}</Container>
    </div>
  );
}
