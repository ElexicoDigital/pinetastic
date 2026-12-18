import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/pitch/lib/utils';

export const buttonVariants = cva('ui-button', {
  variants: {
    variant: { default: 'ui-button-primary', outline: 'ui-button-outline', ghost: 'ui-button-ghost', paper: 'ui-button-paper', secondary: 'ui-button-outline', destructive: 'ui-button-outline', link: 'ui-button-ghost' },
    size: { default: 'ui-button-default', icon: 'ui-button-icon', small: 'ui-button-small', sm: 'ui-button-small', lg: 'ui-button-default' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { asChild?: boolean };
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ asChild, variant, size, className, ...props }, ref) {
  const Component = asChild ? Slot : 'button';
  return <Component ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});