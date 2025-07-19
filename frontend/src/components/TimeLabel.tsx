
const format = (date: Date): string => {
  const now = Date.now()
  const ms = now - date.getTime()
  const sec = Math.floor(ms / 1000)
  const min = Math.floor(sec / 60)
  const hr = Math.floor(min / 60)
  const day = Math.floor(hr / 24)
  const month = Math.floor(day / 30)
  const year = Math.floor(day / 365)

  if (min < 1) return "now"
  if (min < 60) return `${min} min. ago`
  if (hr < 24) return `${hr} hr. ago`
  if (day < 2) return `1 day ago`
  if (day < 30) return `${day} days ago`
  if (month < 12) return `${month} mo. ago`
  return `${year} yr. ago`
}

export const TimeLabel = ({ date }: { date: Date | string }) => {
  let dateObj: Date
  if (typeof date === "string") {
    dateObj = new Date(date)
  } else {
    dateObj = date
  }

  if (isNaN(dateObj.getTime())) {
    return <span>Invalid date</span>
  }

  // https://tryhoverify.com/blog/intldatetimeformat-for-localization/
  const formatter = new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeStyle: "long"
  })

  const formattedTime = formatter.format(dateObj)

  return (
    <time dateTime={dateObj.toISOString()} title={formattedTime} className="tw:text-sm">
      {format(dateObj)}
    </time>
  )
}