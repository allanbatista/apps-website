import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-[color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:text-[13px] [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--accent-tint)] text-[var(--accent)] [a&]:hover:bg-[var(--accent-tint)]",
        secondary:
          "border-line bg-surface-2 text-text-mid [a&]:hover:bg-surface-2",
        destructive:
          "border-transparent bg-destructive text-[var(--ink)] [a&]:hover:bg-destructive/90",
        outline:
          "border-line-strong text-text-hi [a&]:hover:bg-surface-2",
        ghost: "[a&]:hover:bg-surface-2 [a&]:hover:text-text-hi",
        link: "border-transparent text-[var(--accent)] underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
