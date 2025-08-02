import { useEffect } from 'react'

export const useLockBodyScroll = (shouldLock: boolean) => {
  useEffect(() => {

    if (shouldLock) {
      document.body.style.overflow = "hidden"
      document.documentElement.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
      document.documentElement.style.overflow = ""
    }

    return () => { 
      document.body.style.overflow = ""
      document.documentElement.style.overflow = ""
     }
  }, [shouldLock])
}
