'use client'

import * as React from 'react'
import { CheckIcon, ChevronDownIcon } from '@radix-ui/react-icons'
import { useDebouncedCallback } from 'use-debounce'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem
} from '@/components/ui/command'

import Icon from './icon'

import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'
import { ScrollArea } from './scroll-area'

export type ComboBoxItemType = {
  value: string
  label: string
}

type ComboboxProps = {
  value?: string
  onSelect: (value: string | undefined) => void
  items: ComboBoxItemType[]
  icon?: String;
  searchPlaceholder?: string
  noResultsMsg?: string
  selectItemMsg?: string
  className?: string
  unselect?: boolean
  unselectMsg?: string
  disabled?: boolean
  onSearchChange?: (e: string) => void
}

const popOverStyles = {
  width: 'var(--radix-popover-trigger-width)'
}

export function Combobox({
  value,
  onSelect,
  items,
  icon,
  searchPlaceholder = 'Pesquisar um item..',
  noResultsMsg = 'Nenhum item encontrado',
  selectItemMsg = 'Selecione um item',
  className,
  unselect = false,
  unselectMsg = 'Nenhum',
  disabled = false,
  onSearchChange
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)

  const handleOnSearchChange = useDebouncedCallback((e: string) => {
    if (e === '') {
      return
    }

    if (onSearchChange) {
      onSearchChange(e)
    }
  }, 300)

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <div className="relative">
          <div className="flex items-center">
            {icon ? (
              <div className="flex-shrink-0">
                <Icon className="text-primary/60 dark:text-white p-2 text-[15px]">{icon}</Icon>
              </div>
            ) : ""}

            <Button
              variant='outline'
              role='combobox'
              type='button'
              aria-expanded={open}
              disabled={disabled}
              className={cn('justify-between bg-transparent font-normal w-11/12', className)}
            >
              <span className="max-w-full truncate">
                {value
                  ? items.find(item => item.value === value)?.label
                  : selectItemMsg}
              </span>
              <ChevronDownIcon className='ml-2 h-4 w-4 shrink-0 opacity-50' />
            </Button>
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent
        style={popOverStyles}
        className={cn('p-0 popover-content-width-same-as-its-trigger border-none rounded-3xl', disabled ? 'hidden' : '')}

      >
        <Command className="rounded-3xl">
          <CommandInput
            placeholder={searchPlaceholder}
            onValueChange={handleOnSearchChange}
          />
          <ScrollArea className='max-h-[220px] overflow-auto'>
            <CommandEmpty>{noResultsMsg}</CommandEmpty>
            <CommandGroup>
              {unselect && (
                <CommandItem
                  key='unselect'
                  value=''
                  onSelect={() => {
                    onSelect('')
                    setOpen(false)
                  }}
                >
                  <CheckIcon
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === '' ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {unselectMsg}
                </CommandItem>
              )}
              {items.map(item => (
                <CommandItem
                  key={item.value}
                  value={item.label}
                  onSelect={currentValue => {
                    onSelect(
                      currentValue === item.label.toLowerCase()
                        ? item.value
                        : ''
                    )
                    setOpen(false)
                  }}
                >
                  <CheckIcon
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === item.value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </ScrollArea>
        </Command>
      </PopoverContent>
    </Popover>
  )
}