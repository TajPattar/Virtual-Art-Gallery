import React, { PropsWithChildren } from "react"
import { TimeLabel } from "./TimeLabel"

interface Props {
  date: Date | string
  className?: string
}

export const TimeWrapper: React.FunctionComponent<PropsWithChildren<Props>> = ({ children, date, className }) => {
  return (
    <div className={`d-flex align-items-center ${className}`}>
      {children}
      <span className="text-muted tw:-mt-1">
        <span className="mx-1">&#8226;</span>
        <TimeLabel date={date} />
      </span>
    </div>
  )
}