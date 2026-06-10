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
}: {
  title: string;
  description: string;
  hasLogo?: boolean;
  size?: "sm" | "md" | "lg";
  placement?: "start" | "center" | "end";
  titleClassName?: string;
  descriptionClassName?: string;
}) {
  return (
    <div
      className={clsx(
        "flex flex-col",
        placement === "start" && "items-start",
        placement === "center" && "items-center",
        placement === "end" && "items-end",
        titleClassName
      )}
    >
      {hasLogo && <Logo />}
      <h1
        className={clsx(
          "mt-4 font-medium",
          size === "sm" && "text-xl md:text-2xl",
          size === "md" && "text-3xl md:text-4xl",
          size === "lg" && "text-4xl md:text-5xl",
          placement === "start" && "text-start",
          placement === "center" && "text-center",
          placement === "end" && "text-end",
          titleClassName
        )}
      >
        {title}
      </h1>
      <p
        className={clsx(
          "lead mt-2 leading-6",
          size === "sm" && "text-base",
          size === "md" && "text-lg",
          size === "lg" && "text-xl",
          placement === "start" && "text-start",
          placement === "center" && "text-center",
          placement === "end" && "text-end",
          descriptionClassName
        )}
      >
        {description}
      </p>
    </div>
  );
}
