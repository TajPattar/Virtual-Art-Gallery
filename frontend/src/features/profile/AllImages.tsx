import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useParams } from 'react-router-dom'
import { useGetImagesByUserIdPaginatedQuery, useGetImagesByUserIdQuery } from "../userImages/imagesApi"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"
import { useState } from "react"
import { PaginationBar } from "@/components/PaginationBar"

export const AllImages = () => {
    const { userId } = useParams<{ userId: string }>();

    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(10)

    if (!userId) return "userId does not exist"

    const { data, error, isLoading } = useGetImagesByUserIdPaginatedQuery({ userId, page, limit })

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
    }))

    return (
        <>
            <SelectableThumbnailList isGalleryList={false} thumbnails={thumbnails} />
            <PaginationBar
                page={data.page}
                totalPages={data.totalPages}
                hasPrevPage={data.hasPrevPage}
                hasNextPage={data.hasNextPage}
                onPageChange={pageNumber => setPage(pageNumber)}
            />
        </>
    )
}