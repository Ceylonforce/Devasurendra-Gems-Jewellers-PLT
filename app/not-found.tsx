import Link from "next/link"
import { CompassIcon, HomeIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-background px-6 text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,hsl(var(--foreground)/0.08),transparent_58%)]" />
      <Empty className="relative z-10 max-w-xl">
        <EmptyHeader>
          <EmptyTitle className="font-anton text-[clamp(7rem,25vw,15rem)] leading-[0.8] tracking-[-0.08em] text-foreground/15">
            404
          </EmptyTitle>
          <EmptyDescription className="mt-2 max-w-md text-balance text-base leading-7 text-muted-foreground sm:text-lg">
            The page you&apos;re looking for might have been moved or doesn&apos;t exist.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/">
                <HomeIcon data-icon="inline-start" />
                Go home
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/gallery">
                <CompassIcon data-icon="inline-start" />
                Explore gallery
              </Link>
            </Button>
          </div>
        </EmptyContent>
      </Empty>
    </main>
  )
}
