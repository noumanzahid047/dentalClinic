'use client';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  id?: string;
  required?: boolean;
}

export function PhoneInput({
  value,
  onChange,
  placeholder = '300 1234567',
  className,
  id,
  required,
}: PhoneInputProps) {
  // Remove +92 prefix if present for display
  const displayValue = value?.startsWith('+92') ? value.slice(3) : value;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value.replace(/[^\d\s]/g, ''); // Only digits and spaces
    
    // Ensure we store with +92 prefix
    if (newValue && !newValue.startsWith('+92')) {
      newValue = newValue;
    }
    
    onChange('+92' + newValue);
  };

  return (
    <div className="flex">
      <div className="flex items-center justify-center px-3 bg-gray-100 border border-r-0 rounded-l-md text-sm text-gray-600 font-medium">
        +92
      </div>
      <Input
        id={id}
        type="tel"
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        className={cn('rounded-l-none', className)}
        required={required}
      />
    </div>
  );
}
