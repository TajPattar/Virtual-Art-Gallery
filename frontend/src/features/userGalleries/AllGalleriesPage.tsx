import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useAppSelector } from "@/app/hooks"
import { selectUserGalleries } from "./galleriesSlice"
import { useParams } from 'react-router-dom'
import { Container } from "react-bootstrap"
import { isUser } from "../userImages/imagesTypes"

import { useGetGalleriesByUserIdQuery } from "./galleriesAPI"

// https://redux-toolkit.js.org/rtk-query/usage/queries


export const AllGalleriesPage = () => {
    const { userId } = useParams<{ userId: string }>();

    const {
        data: userGalleries = [],
        isLoading,
        isSuccess,
        isError,
    } = useGetGalleriesByUserIdQuery(userId!, { skip: !userId });

    let content;

    if (isLoading) {
        content = <p>Loading galleries...</p>;
    }
    else if (isError) {
        content = <p>Error loading galleries.</p>;
    }
    else if (isSuccess) {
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