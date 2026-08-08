"use client"

import { useState } from "react"

interface BrandLogoProps {
  name: string
  domain: string
  className?: string
}

const LOCAL_LOGOS: Record<string, string> = {
  Parker: "/images/brands/parker.svg",
  Cello: "/images/brands/cello.svg",
  Milton: "/images/brands/milton.svg",
  Borosil: "/images/brands/borosil.svg",
  Hamdard: "/images/brands/hamdard.svg",
  "Paper Boat": "/images/brands/paper-boat.png",
  Haldiram: "/images/brands/haldiram.svg",
  Titan: "/images/brands/titan.svg",
  "Forest Essentials": "/images/brands/forest-essentials.svg",
  "Lotus Herbals": "/images/brands/lotus-herbals.svg",
}

export function BrandLogo({ name, domain, className = "h-7 w-7 sm:h-8 sm:w-8" }: BrandLogoProps) {
  const localPath = LOCAL_LOGOS[name]
  const [src, setSrc] = useState(localPath ?? `https://logo.clearbit.com/${domain}`)
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <span className="text-xs font-bold tracking-wide text-white/90 sm:text-sm">
        {name.slice(0, 2).toUpperCase()}
      </span>
    )
  }

  return (
    <img
      src={src}
      alt={`${name} logo`}
      className={className}
      style={{ objectFit: "contain", filter: "brightness(0) invert(1)" }}
      onError={() => {
        if (src.startsWith("/images/brands/")) {
          setSrc(`https://logo.clearbit.com/${domain}`)
        } else {
          setFailed(true)
        }
      }}
    />
  )
}
