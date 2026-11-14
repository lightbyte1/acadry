import Logo from "@/components/shared/Logo";
import clsx from "clsx";

export default function Heading({
  title,
  description,
  hasLogo = false,
  size = "md",
  placement = "start",
  as = "h1",
  titleClassName,
  descriptionClassName,
  className,
}: {
  title: string;
  description?: string;
  hasLogo?: boolean;
  size?: "sm" | "md" | "lg";
  placement?: "start" | "center" | "end";
  as?: "h1" | "h2" | "h3";
  titleClassName?: string;
  descriptionClassName?: string;
  className?: string;
}) {
  const TitleTag = as;

  return (
    <div
      className={clsx(
        "flex flex-col gap-1.5",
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
      <TitleTag
        className={clsx(
          "font-medium tracking-tight text-balance",
          size === "sm" && "text-lg leading-tight md:text-xl",
          size === "md" && "text-xl leading-tight md:text-2xl",
          size === "lg" && "text-3xl leading-[1.1] md:text-4xl",
          placement === "start" && "text-start",
          placement === "center" && "text-center",
          placement === "end" && "text-end",
          titleClassName
        )}
      >
        {title}
      </TitleTag>
      {description && (
        <p
          className={clsx(
            "lead text-pretty",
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
