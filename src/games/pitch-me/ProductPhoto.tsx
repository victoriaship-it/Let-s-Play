import Image from "next/image";
import { PHOTOS } from "./photos";

/**
 * Decoration: the words next to it already say what the product is. A product that somebody made up
 * has no photo, so it stays in the bag.
 */
export function ProductPhoto({ product, className = "" }: { product: string; className?: string }) {
  const photo = PHOTOS[product];
  return (
    <div
      data-testid="product-photo"
      className={`relative aspect-[4/3] overflow-hidden rounded-2xl bg-white ${className}`}
    >
      {photo ? (
        // Already the right size, and the plain file is what is saved for playing offline.
        <Image src={photo.src} alt="" fill unoptimized priority className="object-cover" />
      ) : (
        <MysteryBag />
      )}
    </div>
  );
}

function MysteryBag() {
  return (
    <svg viewBox="0 0 240 180" aria-hidden className="size-full bg-lilac">
      <path d="M84 56q0-44 36-44t36 44" fill="none" stroke="#2c2a4a" strokeWidth="9" />
      <path d="M42 50h156l8 124H34Z" fill="#fff" />
      <path d="M66 50h16l-4 124H58ZM112 50h16v124h-16ZM158 50h16l8 124h-20Z" fill="#ff9470" />
      <path d="M40 82h160l1 14H39ZM37 132h166l1 14H36Z" fill="#6a4fcf" />
      <circle cx="120" cy="112" r="34" fill="#2c2a4a" />
      <text x="120" y="129" textAnchor="middle" fill="#fff" fontSize="46" fontWeight="900">
        ?
      </text>
    </svg>
  );
}
