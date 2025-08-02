import { GalleryImage, isUser } from "@/features/userImages/imagesTypes";
import { ImageThumbnail, Thumbnail } from "../ImageThumbnail"
import { useUserImagesContext } from "@/context/UserImagesContext";
import Loading from "../Loading";
import Error from "../Error";
import { InputGroup, Spinner } from "react-bootstrap";
import { QueryBar } from "@/features/search/QueryBar";
import { useQueryParams } from "@/hooks/useQueryParams";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export const UploadPane = ({ inGalleryImages, visibility, handleClickedUpload }: { inGalleryImages: GalleryImage[], visibility: string, handleClickedUpload: () => void }) => {
    const { images, isLoading, error, hasNextPage, isFetching, fetchNextPage } = useUserImagesContext()
    const { query } = useQueryParams()
    const loadMoreDivRef = useRef<HTMLDivElement>(null)

    // intersection observer for automatic fetch
    // https://dev.to/producthackers/intersection-observer-using-react-49ko
    // https://medium.com/@serifcolakel/utilizing-intersection-observer-with-custom-react-hook-in-typescript-5a27575ee154
    useEffect(() => {
        const currentRef = loadMoreDivRef?.current
        if (!currentRef) return
        const options = {
            root: null,
            rootMargin: "0px",
            threshold: 0.8
        }
        const obs = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && hasNextPage && !isFetching) {
                fetchNextPage()
            }
        }, options)
        obs.observe(currentRef)
        return () => { obs.unobserve(currentRef) }
    }, [loadMoreDivRef, hasNextPage, isFetching, fetchNextPage])

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />

    const unincludedImages = images.filter((img) => !inGalleryImages.find(galleryImg => galleryImg.imageId._id === img._id))

    const thumbnails: Thumbnail[] = unincludedImages.map(image => {
        const thumbnail: Thumbnail = {
            id: image._id,
            title: image.title,
            imageUrl: image.imageUrl,
            description: image.description,
            posterId: isUser(image.posterId) ? image.posterId._id : image.posterId,
            ...(image.tags ? { tags: image.tags } : {}),
            width: image.width,
            height: image.height
        }
        return thumbnail
    })

    const renderedImages = thumbnails.map((thumbnail, index) => {
        return (
            <div className="col-8 col-xl-6" key={`${thumbnail.id}-${index}`}>
                <ImageThumbnail thumbnail={thumbnail} selecting={false} handleSelect={() => { }} isGallery={false} isSimpleMode={true} />
            </div>
        )
    })

    const renderMessage = () => {
        let message
        if (unincludedImages.length === 0) {
            if (query.trim() !== "") {
                message = "No images match your search."
            } else {
                message = (
                    <>
                        You don't have any more images to add!<br />
                        Why not go{' '}
                        <button
                            onClick={handleClickedUpload}
                            style={{
                                all: 'unset',
                                cursor: 'pointer',
                                color: '#0d6efd',
                                textDecoration: 'underline',
                            }}
                            >
                            upload
                        </button>{' '}
                        some?
                    </>
                )
            }
            return (
                <div className="p-3 pt-5 text-center h5">
                    {message}
                </div>
            )
        }
    }

    const renderFetchingMessage = () => {
        if (unincludedImages.length !== 0) {
            if (isFetching) {
                return (
                    <Spinner animation="border" role="status" variant="primary">
                        <span className="visually-hidden">Loading...</span>
                    </Spinner>
                )
            } else if (hasNextPage) {
                return "Scroll to load more"
            } else {
                return "End of results."
            }
        }
    }

    return (
        <div className="col">
            <div className="pb-0 pt-3 text-center h5">
                <p>Drag and drop images to add them to your gallery!</p>
                {visibility === "Public" &&
                    <div className="px-5">
                        <h6 className="text-muted">Note: private images are not displayed because they cannot be added to public galleries.</h6>
                    </div>
                }
            </div>
            <div className="col col-8 mx-auto mt-3 justify-content-center">
                <InputGroup>
                    <QueryBar placeholder="Search your images" />
                </InputGroup>
            </div>
            {renderMessage()}
            <div className="p-3 row justify-content-center">
                {renderedImages}
            </div>
            <div className="h5 pb-5 pt-2 text-center" ref={loadMoreDivRef}>
                {renderFetchingMessage()}
            </div>
        </div>
    )
}