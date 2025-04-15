import type React from 'react';
import { cn } from '@/lib/utils';

interface UserWithBadgeProps {
  name: string;
  badge: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const UserWithBadge: React.FC<UserWithBadgeProps> = ({
  name,
  badge,
  size = 'md',
  className
}) => {
  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <div className={cn(
      'flex items-center justify-center gap-1.5',
      sizeClasses[size],
      className
    )}>
      {badge}
      <span className="font-medium">{name}</span>
    </div>
  );
};
