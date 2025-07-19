import { type Thumbnail } from "../../components/ImageThumbnail"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"
import { useGetPlatformGalleryImagesByUserIdPaginatedQuery, useGetPlatformGalleryImagesByUserIdQuery } from "../userImages/imagesApi"
import { PaginationBar } from "@/components/PaginationBar"
import { usePaginationParams } from "@/hooks/usePaginationParams"
import { useRef } from "react"
import { InputGroup } from "react-bootstrap"
import { QueryBar } from "../search/QueryBar"
import { useQueryParams } from "@/hooks/useQueryParams"

export const PlatformGalleryImages = () => {
    const { userId } = useParams<{ userId: string }>();
    const { page, setPage, limit, setLimit } = usePaginationParams()
    const { query } = useQueryParams()
    const scrollRef = useRef<HTMLDivElement>(null)

    if (!userId) return "userId not provided"

    const { data, error, isLoading } = useGetPlatformGalleryImagesByUserIdPaginatedQuery({ userId, page, limit, query });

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
        width: image.width,
        height: image.height
    }))

    return (
        <>
            <div ref={scrollRef} className="tw:scroll-mt-25" />
            {(thumbnails.length === 0 && query.trim() === "") ?
                <div className="text-center mt-4">
                    <p className="text-muted">No items to display.</p>
                </div>
                :
                <>
                    <div className="col col-12 col-md-8 col-lg-6 mx-auto mb-3">
                        <InputGroup>
                            <QueryBar placeholder="Search user's images in platform gallery" />
                        </InputGroup>
                    </div>
                    {thumbnails.length !== 0 ?
                        <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={false} />
                        :
                        <div className="text-center mt-4">
                            <p className="text-muted">No items to display.</p>
                        </div>
                    }
                </>
            }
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