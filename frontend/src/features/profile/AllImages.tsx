import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useParams } from 'react-router-dom'
import { useGetImagesByUserIdPaginatedQuery } from "../userImages/imagesApi"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"
import { PaginationBar } from "@/components/PaginationBar"
import { usePaginationParams } from "@/hooks/usePaginationParams"
import { useRef } from "react"
import { QueryBar } from "../search/QueryBar"
import { InputGroup } from "react-bootstrap"
import { useQueryParams } from "@/hooks/useQueryParams"

export const AllImages = () => {
    const { userId } = useParams<{ userId: string }>();
    const { page, setPage, limit, setLimit } = usePaginationParams()
    const { query } = useQueryParams()
    const scrollRef = useRef<HTMLDivElement>(null)

    if (!userId) return "userId does not exist"

    const { data, error, isLoading } = useGetImagesByUserIdPaginatedQuery({ userId, page, limit, query })

    if (isLoading) return <Loading margin_top={0} />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

    const thumbnails: Thumbnail[] = data.docs.map(image => ({
        posterId: isUser(image.posterId) ? image.posterId._id : image.posterId,
        id: image._id,
        title: image.title,
        imageUrl: image.imageUrl,
        description: image.description,
        ...(image.tags ? { tags: image.tags } : {}),
        inPlatformGallery: image.inPlatformGallery,
        visibility: image.visibility,
        width: image.width,
        height: image.height
    }))
    
    return (
        <>
            <div ref={scrollRef} className="tw:scroll-mt-25" />
            {(thumbnails.length !== 0 || query.trim() !== "") &&
                <div className="col col-12 col-md-8 col-lg-6 mx-auto mb-3">
                    <InputGroup>
                        <QueryBar placeholder="Search user's images" />
                    </InputGroup>
                </div>
            }
            <SelectableThumbnailList isGalleryList={false} thumbnails={thumbnails} />
            <PaginationBar
                page={data.page}
                setPage={setPage}
                limit={data.limit}
                setLimit={setLimit}
                totalPages={data.totalPages}
                hasPrevPage={data.hasPrevPage}
                hasNextPage={data.hasNextPage}
                totalDocs={data.totalDocs}
                scrollRef={scrollRef}
            />
        </>
    )
}