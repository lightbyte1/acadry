import Logo from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const navigationLinks = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Features",
    href: "/features",
  },
  {
    label: "Pricing",
    href: "/pricing",
  },
  {
    label: "About",
    href: "/about",
  },
  {
    label: "Contact",
    href: "/contact",
  },
];

export default function HomeHeader() {
  return (
    <header className="container-7xl flex max-h-16 min-h-16 w-full items-center justify-between">
      <div className="flex items-center">
        <Logo />
      </div>
      <div className="flex items-center gap-8">
        {navigationLinks.map((link) => (
          <Link key={link.href} href={link.href} className="nav-link">
            {link.label}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <Button>Get Started</Button>
      </div>
    </header>
  );
}
