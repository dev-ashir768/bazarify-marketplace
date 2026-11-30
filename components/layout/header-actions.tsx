"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartIcon, ShoppingCartIcon } from "lucide-react";

import { routes } from "@/config/routes";
import { selectCartCount, useCartStore } from "@/features/cart/cart-store";
import { useWishlistStore } from "@/features/wishlist/wishlist-store";
import { cn } from "@/lib/utils";

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute -top-2 -right-2.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-brand-accent px-1 text-[10px] leading-none font-semibold text-white ring-2 ring-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

/**
 * `usePathname()` is request-specific on dynamic routes, so it lives inside Suspense.
 * The fallback renders the same links without the active state, keeping the shared
 * layout instant to navigate (Next 16 instant-navigation validation).
 */
export function HeaderActions() {
  return (
    <Suspense fallback={<HeaderLinks pathname={null} />}>
      <HeaderLinksWithPathname />
    </Suspense>
  );
}

function HeaderLinksWithPathname() {
  return <HeaderLinks pathname={usePathname()} />;
}

function HeaderLinks({ pathname }: { pathname: string | null }) {
  const cartCount = useCartStore(selectCartCount);
  const wishlistCount = useWishlistStore((state) => state.ids.length);

  const links = [
    { href: routes.wishlist, label: "Wishlist", Icon: HeartIcon, count: wishlistCount },
    { href: routes.cart, label: "My Cart", Icon: ShoppingCartIcon, count: cartCount },
  ];

  return (
    <nav aria-label="Account" className="flex items-center gap-1 lg:gap-2">
      {links.map(({ href, label, Icon, count }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex h-11 items-center gap-4 whitespace-nowrap rounded-full px-3 text-sm text-ink transition-colors hover:bg-surface lg:h-16.25 lg:px-7 lg:text-lg",
              active && "bg-surface text-brand",
            )}
          >
            <span className="relative">
              <Icon className="size-5 lg:size-6" strokeWidth={1.75} />
              <CountBadge count={count} />
            </span>
            <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
