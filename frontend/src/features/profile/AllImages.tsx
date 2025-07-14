import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useParams, useSearchParams } from 'react-router-dom'
import { useGetImagesByUserIdPaginatedQuery, useGetImagesByUserIdQuery } from "../userImages/imagesApi"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"
import { useEffect, useState } from "react"
import { PaginationBar } from "@/components/PaginationBar"
import { Dropdown, DropdownButton, Form } from "react-bootstrap"

const LIMITS = [12, 24, 48, 96, 144]

export const AllImages = () => {
    const { userId } = useParams<{ userId: string }>();
    const [params, setParams] = useSearchParams()

    const initialPage = parseInt(params.get("page") ?? "") || 1
    const initialLimit = parseInt(params.get("limit") ?? "") || 48

    const [page, setPage] = useState<number>(initialPage)
    const [limit, setLimit] = useState<number>(initialLimit)
    const [pageField, setPageField] = useState<string>("")

    const handleUpdateParams = () => {
        setParams({
            page: page.toString(),
            limit: limit.toString()
        })
    }

    useEffect(() => {
        handleUpdateParams()
    }, [page, limit])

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
            <div className="d-flex justify-content-center align-items-center tw:space-x-6">
                <div className="d-flex align-items-center tw:space-x-2">
                    <label htmlFor="limit" className="tw:font-medium">Results per page</label>
                    <DropdownButton title={data.limit} id="limit">
                        {LIMITS.map((limit, index) => (
                            <Dropdown.Item key={index} onClick={() => setLimit(limit)} >
                                {limit}
                            </Dropdown.Item>
                        ))}
                    </DropdownButton>
                </div>
                <div className="d-flex align-items-center tw:space-x-2">
                    <label htmlFor="page" className="tw:font-medium">Page</label>
                    <Form.Control
                        type="number"
                        min={1}
                        className="tw:[&::-webkit-inner-spin-button]:appearance-none tw:w-15"
                        id="page"
                        value={pageField}
                        onChange={e => setPageField(e.target.value)}
                    />
                    <span className="tw:font-bold tw:hover:cursor-pointer" onClick={() => setPage(parseInt(pageField) || 1)}>Go</span>
                </div>
            </div>
        </>
    )
}