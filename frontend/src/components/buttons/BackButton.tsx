import { normalizePathWithSearch } from "@/features/routes/RouteObserver";
import { selectRouteMap } from "@/features/routes/routesslice";
import { Button } from "react-bootstrap";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

function BackButton({ onClick }: { onClick?: () => void }) {
  const navigate = useNavigate()
  const location = useLocation()
  const routeMap = useSelector(selectRouteMap)

  const key = normalizePathWithSearch(location)
  const from = routeMap[key] ?? "/"

  const handleBack = () => {
    navigate(from)

    // Deprecated:
    // const hasPreviousPage = window.history.state?.idx
    // // console.log("hasPreviousPage: ", hasPreviousPage);

    // if (!hasPreviousPage) return navigate("/")

    // if (location.state?.from) {
    //   // console.log("location.state.from: ", location.state.from);
    //   navigate(location.state.from)
    // } else {
    //   // console.log("location.state.from: null");
    //   navigate(-1);
    // }
  }

  const clickHandler = onClick ? onClick : handleBack;

  return (
    <Button variant="link" className="my-2" onClick={clickHandler}>
      <span className="me-1">
        <svg xmlns="http://www.w3.org/2000/svg" width="23" height="23" fill="currentColor" className="bi bi-arrow-left" viewBox="0 0 16 16">
          <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8" />
        </svg>
      </span>
      <span>Back</span>
    </Button>
  )
}

export default BackButton