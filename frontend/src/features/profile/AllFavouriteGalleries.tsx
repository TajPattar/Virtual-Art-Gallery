import { type Thumbnail } from "../../components/ImageThumbnail"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"
import { useGetFavoriteGalleriesByUserIdPaginatedQuery, useGetFavoriteGalleriesByUserIdQuery } from "../userGalleries/galleriesAPI"
import { PaginationBar } from "@/components/PaginationBar"
import { usePaginationParams } from "@/hooks/usePaginationParams"
import { useRef } from "react"

export const AllFavouriteGalleries = () => {
    const { userId } = useParams<{ userId: string }>();
    const { page, setPage, limit, setLimit } = usePaginationParams()
    const scrollRef = useRef<HTMLDivElement>(null)

    if (!userId) return "userId not provided"

    const { data, error, isLoading } = useGetFavoriteGalleriesByUserIdPaginatedQuery({ userId, page, limit });

    if (isLoading) return <Loading margin_top={0} />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

    const thumbnails: Thumbnail[] = data.docs.map(gallery => {
        const thumbnail: Thumbnail = {
            posterId: isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId,
            id: gallery._id,
            title: gallery.name,
            imageUrl: gallery.imageUrl,
            description: gallery.description,
        }
        return thumbnail
    })

    return (
        <>
            {thumbnails.length === 0 ?
                <div className="text-center mt-4">
                    <p className="text-muted">No items to display.</p>
                </div>
                :
                <div ref={scrollRef} className="tw:scroll-mt-25">
                    <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={true} />
                </div>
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