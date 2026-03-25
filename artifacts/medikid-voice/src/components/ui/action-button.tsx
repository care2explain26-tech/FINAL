import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface ActionButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'md' | 'lg' | 'xl';
}

export const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(
  ({ children, className, variant = 'primary', size = 'lg', ...props }, ref) => {
    const baseStyle = "font-black rounded-3xl transition-all duration-100 flex items-center justify-center gap-3 border-4 border-white/40 focus:outline-none focus:ring-4 focus:ring-purple-300";
    
    // Using CSS transforms for the 3D effect instead of framer motion's scale, 
    // it feels more solid and game-like for kids.
    const interactionStyle = "shadow-[0_8px_0_0_rgba(0,0,0,0.15)] hover:-translate-y-1 hover:shadow-[0_12px_0_0_rgba(0,0,0,0.15)] active:translate-y-[8px] active:shadow-[0_0px_0_0_rgba(0,0,0,0.15)]";
    
    const variants = {
      primary: "bg-gradient-to-b from-pink-400 to-pink-500 text-white",
      secondary: "bg-gradient-to-b from-teal-400 to-teal-500 text-white",
      danger: "bg-gradient-to-b from-red-400 to-red-500 text-white",
    };
    
    const sizes = {
      md: "px-6 py-3 text-lg",
      lg: "px-8 py-4 text-xl",
      xl: "px-10 py-6 text-2xl",
    };

    return (
      <motion.button 
        ref={ref}
        className={cn(baseStyle, interactionStyle, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

ActionButton.displayName = "ActionButton";
