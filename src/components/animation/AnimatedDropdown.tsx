import React, { useState, useRef, useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface AnimatedDropdownProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  id?: string;
  role?: 'menu' | 'dialog' | 'listbox';
}

export const AnimatedDropdown: React.FC<AnimatedDropdownProps> = ({
  trigger,
  children,
  align = 'right',
  className = '',
  isOpen: controlledIsOpen,
  onOpenChange,
  id,
  role = 'menu',
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;
  const isReducedMotion = useReducedMotion();
  
  const autoId = useId();
  const dropdownId = id || autoId;
  const triggerId = `dropdown-trigger-${dropdownId}`;
  const menuId = `dropdown-menu-${dropdownId}`;

  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | HTMLElement | null>(null);

  const toggle = () => {
    const next = !isOpen;
    if (!isControlled) setInternalIsOpen(next);
    onOpenChange?.(next);
  };

  const close = () => {
    if (!isControlled) setInternalIsOpen(false);
    onOpenChange?.(false);
    // Return focus to trigger upon dismissal
    setTimeout(() => {
      triggerRef.current?.focus?.();
    }, 0);
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        if (isOpen) {
          if (!isControlled) setInternalIsOpen(false);
          onOpenChange?.(false);
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const alignmentClass = align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left';

  // Render trigger with accessible attributes
  const renderTrigger = () => {
    const sharedProps = {
      ref: triggerRef as any,
      id: triggerId,
      'aria-haspopup': (role === 'dialog' ? 'dialog' : 'menu') as 'dialog' | 'menu',
      'aria-expanded': isOpen,
      'aria-controls': menuId,
    };

    if (React.isValidElement(trigger)) {
      const existingOnClick = (trigger.props as any).onClick;
      const existingOnKeyDown = (trigger.props as any).onKeyDown;

      return React.cloneElement(trigger as React.ReactElement<any>, {
        ...sharedProps,
        onClick: (e: React.MouseEvent) => {
          existingOnClick?.(e);
          toggle();
        },
        onKeyDown: (e: React.KeyboardEvent) => {
          existingOnKeyDown?.(e);
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            if (!isOpen) {
              e.preventDefault();
              toggle();
            }
          }
        },
      });
    }

    return (
      <button
        {...sharedProps}
        type="button"
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            if (!isOpen) {
              e.preventDefault();
              toggle();
            }
          }
        }}
        className="cursor-pointer"
      >
        {trigger}
      </button>
    );
  };

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`}>
      {renderTrigger()}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={menuId}
            role={role}
            aria-labelledby={triggerId}
            tabIndex={-1}
            initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -4 }}
            animate={isReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent
            className={`
              absolute top-full mt-2 z-50 rounded-xl bg-[#111116] border border-[#262632] shadow-2xl overflow-hidden focus:outline-none
              ${alignmentClass}
            `}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AnimatedDropdown;

