import { format, parseISO } from 'date-fns'
import { enUS, es } from 'date-fns/locale'

interface DateProps {
  dateString: string
  className?: string
  /** Default Spanish (site). Use `en` for English hub posts on /posts/… */
  locale?: 'es' | 'en'
}

export default function Date({ dateString, className, locale = 'es' }: DateProps) {
  const date = parseISO(dateString)
  if (locale === 'en') {
    return (
      <time className={className} dateTime={dateString}>
        {format(date, 'MMMM d, yyyy', { locale: enUS })}
      </time>
    )
  }
  return (
    <time className={className} dateTime={dateString}>
      {format(date, "d 'de' LLLL yyyy", { locale: es })}
    </time>
  )
}
