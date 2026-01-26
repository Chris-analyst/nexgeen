'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { forwardRef, useEffect } from 'react';

interface DatePickerProps {
  id?: string;
  label?: string;
  value?: string;
  onChange?: (value: string) => void;
  defaultValue?: string;
  minDate?: string;
  maxDate?: string;
  required?: boolean;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * DatePicker Component
 *
 * A date input component that defaults to today's date or a sensible future date.
 * Validates that past dates cannot be selected (unless explicitly allowed).
 *
 * Features:
 * - Defaults to today's date if no value provided
 * - Prevents selecting past dates (via minDate)
 * - Supports custom min/max dates
 * - Formats dates as YYYY-MM-DD for HTML5 date input
 */
export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      id,
      label,
      value,
      onChange,
      defaultValue,
      minDate,
      maxDate,
      required = false,
      className = '',
      placeholder = 'Select a date',
      disabled = false,
    },
    ref
  ) => {
    // Calculate sensible defaults
    useEffect(() => {
      // If no value or defaultValue, and component is controlled, set to today
      if (onChange && !value && !defaultValue) {
        const today = new Date();
        const formatted = formatDateForInput(today);
        onChange(formatted);
      }
    }, [onChange, value, defaultValue]);

    // Format Date object as YYYY-MM-DD for HTML5 date input
    const formatDateForInput = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    // Default to today's date for minDate if not provided
    const calculatedMinDate = minDate || formatDateForInput(new Date());

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      if (onChange) {
        onChange(newValue);
      }
    };

    return (
      <div className={`space-y-2 ${className}`}>
        {label && (
          <Label htmlFor={id} className="block text-sm font-medium text-gray-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </Label>
        )}
        <Input
          ref={ref}
          id={id}
          type="date"
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          min={calculatedMinDate}
          max={maxDate}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          className="w-full"
        />
        {minDate === undefined && (
          <p className="text-xs text-gray-500">
            Past dates are not allowed
          </p>
        )}
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';

/**
 * DatePickerRange Component
 *
 * For date range selections (e.g., start_date and end_date)
 */
interface DatePickerRangeProps {
  id?: string;
  label?: string;
  value?: string;
  onChange?: (value: string) => void;
  startDate?: string;
  endDate?: string;
  required?: boolean;
  className?: string;
  disabled?: boolean;
}

export const DatePickerRange = forwardRef<HTMLInputElement, DatePickerRangeProps>(
  (
    {
      id,
      label,
      value,
      onChange,
      startDate,
      endDate,
      required = false,
      className = '',
      disabled = false,
    },
    ref
  ) => {
    // Calculate min date based on startDate or today
    const calculateMinDate = (): string => {
      if (startDate) {
        return startDate;
      }
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const minDate = calculateMinDate();

    return (
      <div className={`space-y-2 ${className}`}>
        {label && (
          <Label htmlFor={id} className="block text-sm font-medium text-gray-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </Label>
        )}
        <Input
          ref={ref}
          id={id}
          type="date"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          min={minDate}
          max={endDate}
          required={required}
          disabled={disabled}
          className="w-full"
        />
        <p className="text-xs text-gray-500">
          {startDate && `Must be after ${startDate}`}
          {!startDate && 'Must be today or in the future'}
        </p>
      </div>
    );
  }
);

DatePickerRange.displayName = 'DatePickerRange';
