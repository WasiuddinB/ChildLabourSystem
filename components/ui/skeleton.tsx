import { cn } from 'cn'

// A grey block that stands where content will be. It only pulses for people who have not asked
// their device to reduce motion.
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn('rounded-md bg-foreground/[0.07] motion-safe:animate-pulse', className)}
      {...props}
    />
  )
}

export { Skeleton }
