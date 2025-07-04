import { SerializedError } from "@reduxjs/toolkit"
import { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { Button } from "react-bootstrap"
import { useNavigate } from "react-router-dom"

// you can add a svg if you want

function isFetchError(error: unknown): error is FetchBaseQueryError {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    "data" in error
  )
}

function Error({ error }: { error: FetchBaseQueryError | SerializedError }) {
  const navigate = useNavigate()

  const getStatus = (): string => {
    if (isFetchError(error)) {
      if (typeof error.data === "object" &&
        error.data !== null &&
        "status" in error.data) {
        return (error.data as { status: string }).status
      } else if (error.status) {
        return String(error.status)
      }
      return "Error"
    }

    const serializedErr = error as SerializedError
    if (serializedErr.code) {
      return serializedErr.code
    }
    return "Error"
  }

  const getMessage = (): string => {
    if (isFetchError(error)) {
      if (typeof error.data === "object" &&
        error.data !== null &&
        "message" in error.data) {
        return (error.data as { message: string }).message
      }
      return ""
    }

    const serializedErr = error as SerializedError
    if (serializedErr.message) {
      return serializedErr.message
    }
    return ""
  }

  return (
    <div className="tw:flex tw:flex-col tw:items-center tw:mt-50 tw:space-y-4">
      <div>
        <h1>{getStatus()}</h1>
      </div>
      <div>
        <h3>{getMessage()}</h3>
      </div>
      <div>
        <Button variant="primary" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </div>
    </div>
  )
}

export default Error