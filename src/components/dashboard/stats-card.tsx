'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function StatsCard({ title, value, icon: Icon, trend, className }: StatsCardProps) {
  return (
    <div className={cn('bg-white rounded-xl p-4 shadow-sm border', className)}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="text-xs text-gray-500">{title}</p>
        <div className="w-8 h-8 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-cyan-600" />
        </div>
      </div>
      <p className="text-xl font-bold text-gray-900">{value}</p>
      {trend && (
        <p className={cn(
          'text-xs mt-1',
          trend.isPositive ? 'text-green-600' : 'text-red-600'
        )}>
          {trend.isPositive ? '+' : ''}{trend.value}%
        </p>
      )}
    </div>
  );
}
