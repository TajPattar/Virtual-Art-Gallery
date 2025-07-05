import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useAppSelector } from "@/app/hooks"
import { selectUserGalleries } from "./galleriesSlice"
import { useParams } from 'react-router-dom'
import { Container } from "react-bootstrap"
import { isUser } from "../userImages/imagesTypes"

import { useGetGalleriesByUserIdQuery } from "./galleriesAPI"
import Loading from "@/components/Loading"
import Error from "@/components/Error"


// https://redux-toolkit.js.org/rtk-query/usage/queries


export const AllGalleriesPage = () => {
    const { userId } = useParams<{ userId: string }>();

    const {
        data: userGalleries = [],
        isLoading,
        isSuccess,
        error,
    } = useGetGalleriesByUserIdQuery(userId!, { skip: !userId });

    let content;

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!userGalleries) return <p>Gallery does not exist</p>
    if (isSuccess) {
        const thumbnails: Thumbnail[] = userGalleries.map(gallery => ({
            posterId: isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId,
            id: gallery._id,
            title: gallery.name,
            imageUrl: gallery.imageUrl,
            description: gallery.description
        }));

        content = <SelectableThumbnailList isGalleryList={true} thumbnails={thumbnails} />;
    }

    return (
        <Container>
            {content}
        </Container>
    )
}