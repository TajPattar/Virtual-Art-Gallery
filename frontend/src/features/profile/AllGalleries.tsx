import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useParams } from 'react-router-dom'
import { isUser } from "../userImages/imagesTypes"

import { useGetGalleriesByUserIdPaginatedQuery, useGetGalleriesByUserIdQuery } from "../userGalleries/galleriesAPI"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { PaginationBar } from "@/components/PaginationBar"
import { usePaginationParams } from "@/hooks/usePaginationParams"
import { useRef } from "react"

// https://redux-toolkit.js.org/rtk-query/usage/queries

export const AllGalleries = () => {
    const { userId } = useParams<{ userId: string }>();
    const { page, setPage, limit, setLimit } = usePaginationParams()
    const scrollRef = useRef<HTMLDivElement>(null)

    if (!userId) return "userId does not exist"

    const { data, isLoading, error } = useGetGalleriesByUserIdPaginatedQuery({ userId, page, limit });

    if (isLoading) return <Loading margin_top={0} />
    if (error) return <Error error={error} />
    if (!data) return <p>Gallery does not exist</p>

    const thumbnails: Thumbnail[] = data.docs.map(gallery => ({
        posterId: isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId,
        id: gallery._id,
        title: gallery.name,
        imageUrl: gallery.imageUrl,
        description: gallery.description
    }));

    return (
        <>
            <div ref={scrollRef} className="tw:scroll-mt-25">
                <SelectableThumbnailList isGalleryList={true} thumbnails={thumbnails} />
            </div>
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