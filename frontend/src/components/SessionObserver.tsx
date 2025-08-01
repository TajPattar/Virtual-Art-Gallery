import { clearSessionExpired, selectSessionExpired } from "@/features/auth/authslice"
import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"

// https://medium.com/@jeffersonscjunior/react-js-observer-pattern-066a5679f2c9
export const SessionObserver = () => {
  const expired = useSelector(selectSessionExpired)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  useEffect(() => {
    if (expired) {
      toast("Your session has expired. Please login again.", { type: "error" });
      dispatch(clearSessionExpired())
      navigate("/login")
    }
  }, [expired])

  return null
}