import { Check, Globe, LocateFixed } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { timeZoneCity } from '@/lib/format'
import { usePreferences } from '@/preferences/context'

function allTimeZones(): string[] {
  return typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []
}

/** Searchable list of every IANA zone, so the page can show another city's clock. */
export function TimeZonePicker() {
  const { dict, timeZone, deviceTimeZone, setTimeZone } = usePreferences()
  const [open, setOpen] = useState(false)
  const zones = useMemo(() => allTimeZones(), [])
  const choose = (zone: string) => {
    setTimeZone(zone)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="ghost" size="sm" aria-label={dict.picker.timeZone} />}>
        <Globe aria-hidden />
        <span className="max-w-32 truncate">{timeZoneCity(timeZone)}</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0">
        <Command>
          <CommandInput placeholder={dict.picker.search} />
          <CommandList>
            <CommandEmpty>{dict.picker.empty}</CommandEmpty>
            {timeZone !== deviceTimeZone && (
              <>
                <CommandGroup>
                  <CommandItem value={`device ${deviceTimeZone}`} onSelect={() => choose(deviceTimeZone)}>
                    <LocateFixed aria-hidden />
                    {dict.picker.device}
                  </CommandItem>
                </CommandGroup>
                <CommandSeparator />
              </>
            )}
            <CommandGroup>
              {zones.map((zone) => (
                <CommandItem key={zone} value={zone.replaceAll('_', ' ')} onSelect={() => choose(zone)}>
                  <span className="flex-1 truncate">{zone.replaceAll('_', ' ')}</span>
                  {zone === timeZone && <Check aria-hidden />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
