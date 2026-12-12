import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// Nút theo MediFlow Design System: nút đặc dùng màu action (#0b6b6e của Teal Ocean, chữ trắng 6.3:1),
// dạng viên thuốc, co nhẹ khi bấm.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,scale] duration-(--dur-fast) ease-(--ease-out) outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 active:not-aria-[haspopup]:scale-96 motion-reduce:active:not-aria-[haspopup]:scale-100 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "border-transparent bg-action text-white shadow-card hover:bg-action-hover",
        outline:
          "border-line-strong bg-card text-foreground shadow-card hover:border-brand/40 hover:bg-brand-soft/50 hover:text-brand-deep aria-expanded:bg-brand-soft aria-expanded:text-brand-deep",
        secondary:
          "border-transparent bg-brand-soft text-brand-deep hover:bg-[color-mix(in_oklab,var(--color-brand-soft),var(--color-brand)_10%)] aria-expanded:bg-brand-soft",
        ghost:
          "border-transparent text-foreground hover:bg-muted aria-expanded:bg-muted",
        destructive:
          "border-transparent bg-destructive text-white shadow-card hover:bg-[color-mix(in_oklab,var(--color-destructive),black_12%)] focus-visible:ring-destructive/30",
        link: "border-transparent text-action underline-offset-4 hover:text-action-hover hover:underline",
      },
      size: {
        default:
          "h-11 gap-2 rounded-full px-5 text-base has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-7 gap-1 rounded-full px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-10 gap-1.5 rounded-full px-3.5 text-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 gap-2 rounded-full px-6 text-base has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-11 rounded-full text-base",
        "icon-xs":
          "size-7 rounded-full [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm":
          "size-9 rounded-full",
        "icon-lg": "size-12 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
