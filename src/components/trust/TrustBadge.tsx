import React from 'react';
import { AppIcon, type IconName } from '../common/AppIcon';

export type TrustBadgeType =
  | 'verified_carrier'
  | 'verified_vehicle'
  | 'verified_driver'
  | 'insurance_verified'
  | 'documents_compliant'
  | 'protection_confirmed'
  | 'eligibility_passed'
  | 'eligibility_blocked'
  | 'conditional_approval';

interface TrustBadgeProps {
  type: TrustBadgeType;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export const TrustBadge: React.FC<TrustBadgeProps> = ({
  type,
  label,
  size = 'md',
  showIcon = true,
  className = '',
}) => {
  let badgeConfig: {
    text: string;
    bg: string;
    border: string;
    textCol: string;
    dotCol: string;
    iconName: IconName;
  } = {
    text: label || 'VERIFIED',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800',
    textCol: 'text-emerald-700 dark:text-emerald-300',
    dotCol: 'bg-emerald-500',
    iconName: 'shield',
  };

  switch (type) {
    case 'verified_carrier':
      badgeConfig = {
        text: label || 'VEXIVON VERIFIED CARRIER',
        bg: 'bg-emerald-50 dark:bg-emerald-950/40',
        border: 'border-emerald-200 dark:border-emerald-800',
        textCol: 'text-emerald-700 dark:text-emerald-300',
        dotCol: 'bg-emerald-500',
        iconName: 'shield' as const,
      };
      break;
    case 'verified_vehicle':
      badgeConfig = {
        text: label || 'VERIFIED VEHICLE',
        bg: 'bg-teal-50 dark:bg-teal-950/40',
        border: 'border-teal-200 dark:border-teal-800',
        textCol: 'text-teal-700 dark:text-teal-300',
        dotCol: 'bg-teal-500',
        iconName: 'truck' as const,
      };
      break;
    case 'verified_driver':
      badgeConfig = {
        text: label || 'VERIFIED DRIVER',
        bg: 'bg-sky-50 dark:bg-sky-950/40',
        border: 'border-sky-200 dark:border-sky-800',
        textCol: 'text-sky-700 dark:text-sky-300',
        dotCol: 'bg-sky-500',
        iconName: 'check-circle' as const,
      };
      break;
    case 'insurance_verified':
      badgeConfig = {
        text: label || 'INSURANCE VERIFIED',
        bg: 'bg-indigo-50 dark:bg-indigo-950/40',
        border: 'border-indigo-200 dark:border-indigo-800',
        textCol: 'text-indigo-700 dark:text-indigo-300',
        dotCol: 'bg-indigo-500',
        iconName: 'shield' as const,
      };
      break;
    case 'documents_compliant':
      badgeConfig = {
        text: label || 'DOCUMENTS COMPLIANT',
        bg: 'bg-blue-50 dark:bg-blue-950/40',
        border: 'border-blue-200 dark:border-blue-800',
        textCol: 'text-blue-700 dark:text-blue-300',
        dotCol: 'bg-blue-500',
        iconName: 'file-text' as const,
      };
      break;
    case 'protection_confirmed':
      badgeConfig = {
        text: label || 'SHIPMENT PROTECTION CONFIRMED',
        bg: 'bg-amber-50 dark:bg-amber-950/40',
        border: 'border-amber-200 dark:border-amber-800',
        textCol: 'text-amber-800 dark:text-amber-300',
        dotCol: 'bg-amber-500',
        iconName: 'shield' as const,
      };
      break;
    case 'eligibility_passed':
      badgeConfig = {
        text: label || 'TRUST BEFORE TRANSPORT: ELIGIBLE',
        bg: 'bg-emerald-50 dark:bg-emerald-950/40',
        border: 'border-emerald-300 dark:border-emerald-700',
        textCol: 'text-emerald-800 dark:text-emerald-200',
        dotCol: 'bg-emerald-500',
        iconName: 'check-circle' as const,
      };
      break;
    case 'eligibility_blocked':
      badgeConfig = {
        text: label || 'BLOCKED: TRUST COMPLIANCE REQUIRED',
        bg: 'bg-rose-50 dark:bg-rose-950/40',
        border: 'border-rose-300 dark:border-rose-700',
        textCol: 'text-rose-800 dark:text-rose-200',
        dotCol: 'bg-rose-500',
        iconName: 'alert' as const,
      };
      break;
    case 'conditional_approval':
      badgeConfig = {
        text: label || 'CONDITIONAL APPROVAL',
        bg: 'bg-orange-50 dark:bg-orange-950/40',
        border: 'border-orange-200 dark:border-orange-800',
        textCol: 'text-orange-700 dark:text-orange-300',
        dotCol: 'bg-orange-500',
        iconName: 'info' as const,
      };
      break;
  }

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2',
  }[size];

  const iconSizes = {
    sm: 11,
    md: 13,
    lg: 15,
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full font-bold uppercase tracking-wider border shadow-2xs select-none transition-colors ${badgeConfig.bg} ${badgeConfig.border} ${badgeConfig.textCol} ${sizeClasses} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${badgeConfig.dotCol} animate-pulse shrink-0`}></span>
      {showIcon && (
        <AppIcon name={badgeConfig.iconName} size={iconSizes} className="shrink-0" />
      )}
      <span className="truncate">{badgeConfig.text}</span>
    </span>
  );
};
