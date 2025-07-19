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
import { InputGroup } from "react-bootstrap"
import { QueryBar } from "../search/QueryBar"
import { useQueryParams } from "@/hooks/useQueryParams"

// https://redux-toolkit.js.org/rtk-query/usage/queries

export const AllGalleries = () => {
    const { userId } = useParams<{ userId: string }>();
    const { page, setPage, limit, setLimit } = usePaginationParams()
    const { query } = useQueryParams()
    const scrollRef = useRef<HTMLDivElement>(null)

    if (!userId) return "userId does not exist"

    const { data, isLoading, error } = useGetGalleriesByUserIdPaginatedQuery({ userId, page, limit, query });

    if (isLoading) return <Loading margin_top={0} />
    if (error) return <Error error={error} />
    if (!data) return <p>Gallery does not exist</p>

    const thumbnails: Thumbnail[] = data.docs.map(gallery => ({
        posterId: isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId,
        id: gallery._id,
        title: gallery.name,
        imageUrl: gallery.imageUrl,
        description: gallery.description,
        visibility: gallery.visibility,
        width: 0,
        height: 0
    }));

    return (
        <>
            <div ref={scrollRef} className="tw:scroll-mt-25" />
            {(thumbnails.length !== 0 || query.trim() !== "") &&
                <div className="col col-12 col-md-8 col-lg-6 mx-auto mb-3">
                    <InputGroup>
                        <QueryBar placeholder="Search user's galleries" />
                    </InputGroup>
                </div>
            }
            <SelectableThumbnailList isGalleryList={true} thumbnails={thumbnails} />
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