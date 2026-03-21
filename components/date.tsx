import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
interface DateProps{
  dateString: string,
  className?: string
}
export default function Date({ dateString, className }: DateProps) {
  const date = parseISO(dateString)
  return <time className={className} dateTime={dateString}>{ format(date, 'LLLL	d, yyyy', {locale: es})}</time>
}
