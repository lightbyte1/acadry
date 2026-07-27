import Logo from "@/components/shared/Logo";
import clsx from "clsx";

export default function Heading({
  title,
  description,
  hasLogo = false,
  size = "md",
  placement = "start",
  titleClassName,
  descriptionClassName,
  className,
}: {
  title: string;
  description?: string;
  hasLogo?: boolean;
  size?: "sm" | "md" | "lg";
  placement?: "start" | "center" | "end";
  titleClassName?: string;
  descriptionClassName?: string;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "flex flex-col gap-1",
        placement === "start" && "items-start",
        placement === "center" && "items-center",
        placement === "end" && "items-end",
        className
      )}
    >
      {hasLogo && (
        <div className="mb-2">
          <Logo />
        </div>
      )}
      <h1
        className={clsx(
          "font-medium",
          size === "sm" && "text-lg md:text-xl",
          size === "md" && "text-xl md:text-2xl",
          size === "lg" && "text-3xl md:text-4xl",
          placement === "start" && "text-start",
          placement === "center" && "text-center",
          placement === "end" && "text-end",
          titleClassName
        )}
      >
        {title}
      </h1>
      {description && (
        <p
          className={clsx(
            "lead",
            size === "sm" && "text-sm",
            size === "md" && "text-base",
            size === "lg" && "text-lg",
            placement === "start" && "text-start",
            placement === "center" && "text-center",
            placement === "end" && "text-end",
            descriptionClassName
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
