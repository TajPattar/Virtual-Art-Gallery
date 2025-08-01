import { Badge } from "react-bootstrap";
import { createSearchParams, Link } from "react-router-dom";

function TagList({ tags, onTagClick }: { tags: string[], onTagClick?: (tag: string) => void }) {

  return (
    <div>
      <p className="">Tags:</p>
      {tags.map((tag, index) => {
        if (onTagClick) {
          return (
            <Badge
              key={index}
              bg="dark m-1"
              className="tw:cursor-pointer"
              onClick={() => onTagClick(tag)}
            >
              {tag}
            </Badge>
          )
        } else {
          return (
            <Link to={{
              pathname: "/search",
              search: createSearchParams({ query: tag, category: "Tags" }).toString()
            }} key={`${tag}+${index}`}>
              <Badge key={index} bg="dark m-1">
                {tag}
              </Badge>
            </Link>
          )
        }
      })}
    </div>
  )
}

export default TagList