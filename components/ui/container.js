import { cn } from "@/lib/helpers/cn";

export function Container({ as: Component = "div", className, children }) {
  return (
    <Component
      className={cn("mx-auto w-full max-w-[1536px] px-4 sm:px-6 lg:px-8", className)}
    >
      {children}
    </Component>
  );
}
