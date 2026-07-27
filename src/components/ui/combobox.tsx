'use client';

import * as React from 'react';
import { Check, ChevronsUpDown, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export interface ComboboxOption {
  label: string;
  value: string;
  /** Nhóm (group) — tùy chọn; cùng group sẽ gom lại. */
  group?: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  /** Cho chọn nhiều (multi). */
  multiple?: boolean;
  /** Hiện nút xóa lựa chọn (clear). */
  clearable?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
}

/**
 * Combobox — gộp 4 biến thể: basic, multi, group, clear.
 * Ghép từ Popover + Command (cmdk).
 */
export function Combobox({
  options,
  value,
  onChange,
  multiple = false,
  clearable = false,
  placeholder = 'Chọn...',
  searchPlaceholder = 'Tìm...',
  emptyText = 'Không có kết quả',
  className,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const selectedArr = multiple
    ? Array.isArray(value)
      ? value
      : []
    : value
      ? [value as string]
      : [];

  const isSelected = (v: string) => selectedArr.includes(v);

  const toggle = (v: string) => {
    if (multiple) {
      const next = selectedArr.includes(v)
        ? selectedArr.filter((x) => x !== v)
        : [...selectedArr, v];
      onChange?.(next);
    } else {
      onChange?.(v === value ? '' : v);
      setOpen(false);
    }
  };

  const clear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onChange?.(multiple ? [] : '');
  };

  const groups = React.useMemo(() => {
    const map = new Map<string, ComboboxOption[]>();
    for (const o of options) {
      const g = o.group ?? '';
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(o);
    }
    return Array.from(map.entries());
  }, [options]);

  const hasValue = selectedArr.length > 0;

  const label = React.useMemo(() => {
    if (!hasValue) return placeholder;
    if (multiple) {
      if (selectedArr.length === 1)
        return (
          options.find((o) => o.value === selectedArr[0])?.label ??
          selectedArr[0]
        );
      return `Đã chọn ${selectedArr.length}`;
    }
    return (
      options.find((o) => o.value === selectedArr[0])?.label ?? placeholder
    );
  }, [hasValue, multiple, selectedArr, options, placeholder]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-[240px] justify-between',
            !hasValue && 'text-muted-foreground',
            className,
          )}
        >
          <span className="truncate">{label}</span>
          <span className="ml-2 flex shrink-0 items-center gap-1">
            {clearable && hasValue && (
              <X
                className="h-4 w-4 opacity-50 hover:opacity-100"
                onClick={clear}
                aria-label="Xóa lựa chọn"
              />
            )}
            <ChevronsUpDown className="h-4 w-4 opacity-50" />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[240px] p-0" align="start">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            {groups.map(([g, opts]) => (
              <CommandGroup key={g || 'default'} heading={g || undefined}>
                {opts.map((o) => (
                  <CommandItem
                    key={o.value}
                    value={o.label}
                    onSelect={() => toggle(o.value)}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        isSelected(o.value) ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    {o.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
