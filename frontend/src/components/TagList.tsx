import { Badge } from "react-bootstrap";
import { createSearchParams, Link } from "react-router-dom";

function TagList({ tags }: { tags: string[] }) {

  return (
    <div>
      <p className="">Tags:</p>
      {tags.map((tag, index) => (
        <Link to={{
          pathname: "/search",
          search: createSearchParams({ query: tag, category: "Images" }).toString()
        }} key={`${tag}+${index}`}>
          <Badge key={index} bg="dark m-1">
            {tag}
          </Badge>
        </Link>
      ))}
    </div>
  )
}

export default TagList