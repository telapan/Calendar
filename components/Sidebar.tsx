'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Home,
  Calendar,
  Image,
  CheckSquare,
  UtensilsCrossed,
  ShoppingCart,
  Sun,
  Moon,
  Monitor,
  Menu,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useThemeStore } from '@/stores/themeStore';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', icon: Home, label: 'Dashboard', gradient: 'from-[#FF8BD9] to-[#FF92A5]' },
  { href: '/calendar', icon: Calendar, label: 'Calendar', gradient: 'from-[#8CE6FF] to-[#6F9CFF]' },
  { href: '/photos', icon: Image, label: 'Photos', gradient: 'from-[#FFD66C] to-[#FF9B6A]' },
  { href: '/todos', icon: CheckSquare, label: 'To-Do', gradient: 'from-[#7CFFB3] to-[#4DD6FF]' },
  { href: '/meals', icon: UtensilsCrossed, label: 'Meals', gradient: 'from-[#FF8DA1] to-[#FFB36C]' },
  { href: '/grocery', icon: ShoppingCart, label: 'Grocery', gradient: 'from-[#C39BFF] to-[#779BFF]' },
];

const themeOptions = [
  { value: 'light' as const, icon: Sun, label: 'Light' },
  { value: 'dark' as const, icon: Moon, label: 'Dark' },
  { value: 'system' as const, icon: Monitor, label: 'System' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { theme, setTheme } = useThemeStore();
  const [isOpen, setIsOpen] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    setIsDesktop(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 left-4 z-50 p-2 rounded-xl bg-surface-primary border border-[var(--border-color)] lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Backdrop */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen || isDesktop ? 0 : '-100%' }}
        className={cn(
          'fixed lg:relative inset-y-0 left-0 z-50',
          'w-80 lg:w-72',
          'bg-gradient-to-b from-[#fff4ff] via-[#f6edff] to-[#f0f4ff] dark:from-[#140b2d]/90 dark:via-[#1a123d]/90 dark:to-[#101226]/90',
          'border-r border-[var(--border-color)]/40',
          'flex flex-col px-4 pb-6',
          'transition-transform duration-300 ease-out shadow-lg shadow-[var(--glow-one)]/15'
        )}
      >
        {/* Close button (mobile) */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-[var(--surface-secondary)] lg:hidden"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Logo */}
        <div className="p-6 lg:p-4 xl:p-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center">
              <span className="text-white font-bold text-lg">F</span>
            </div>
            <span className="font-display font-semibold text-xl lg:hidden xl:inline">
              Family Hub
            </span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-1 py-4 overflow-y-auto">
          <ul className="space-y-3">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      'group relative flex items-center gap-3 px-4 py-4 rounded-2xl transition-all duration-200 overflow-hidden',
                      'lg:justify-center xl:justify-start backdrop-blur-sm',
                      'border border-transparent hover:border-white/40 shadow-[0_15px_25px_-20px_rgba(0,0,0,0.45)]',
                      'hover:-translate-y-0.5',
                      'bg-white/95 dark:bg-white/5 text-[#0c021a] dark:text-white'
                    )}
                    style={
                      isActive
                        ? {
                            backgroundImage: `linear-gradient(120deg, ${item.gradient
                              .replace('from', '')
                              .replace('to', '')
                              .trim()
                              .replace(/\s+/g, ', ')})`,
                          }
                        : undefined
                    }
                  >
                    <div
                      className={cn(
                        'relative flex items-center justify-center rounded-2xl w-12 h-12 flex-shrink-0 shadow-lg',
                        isActive
                          ? `bg-white/15`
                          : 'bg-gradient-to-br from-white to-white/80 dark:from-white/20 dark:to-white/10'
                      )}
                    >
                      <div
                        className={cn(
                          'absolute inset-[2px] rounded-2xl',
                          `bg-gradient-to-br ${item.gradient}`
                        )}
                      />
                      <Icon className="relative w-6 h-6 text-white drop-shadow" />
                    </div>
                    <span
                      className={cn(
                        'relative hidden lg:inline font-semibold text-lg pl-1 transition-colors nav-label',
                        isActive && 'nav-label-active'
                      )}
                    >
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Theme Switcher */}
        <div className="p-4 border-t border-[var(--border-color)]/40">
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className={cn(
                'flex items-center gap-3 w-full px-4 py-3 rounded-2xl',
                'bg-white/70 dark:bg-white/10 backdrop-blur',
                'hover:shadow-lg hover:-translate-y-0.5 transition-all',
                'lg:justify-center xl:justify-start'
              )}
            >
              {theme === 'dark' ? (
                <Moon className="w-5 h-5 text-[#FF8BD9]" />
              ) : theme === 'light' ? (
                <Sun className="w-5 h-5 text-[#FFD66C]" />
              ) : (
                <Monitor className="w-5 h-5 text-[#6FD6FF]" />
              )}
              <span className="lg:hidden xl:inline font-semibold text-[var(--text-secondary)]">
                Theme
              </span>
            </button>

            {showThemeMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-full left-0 right-0 mb-3 p-3 rounded-2xl shadow-2xl bg-white/90 dark:bg-[#1c1d37]/95 border border-white/40 backdrop-blur-xl"
              >
                {themeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setTheme(option.value);
                      setShowThemeMenu(false);
                    }}
                    className={cn(
                      'flex items-center gap-3 w-full px-3 py-2 rounded-xl transition-colors',
                      theme === option.value
                        ? 'bg-gradient-to-r from-[#FF8BD9] to-[#6FD6FF] text-white shadow-lg'
                        : 'hover:bg-[var(--surface-secondary)] text-[var(--text-secondary)]'
                    )}
                  >
                    <option.icon className="w-4 h-4" />
                    <span className="text-sm font-semibold">{option.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  );
}

