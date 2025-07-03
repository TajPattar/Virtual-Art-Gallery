import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useAppSelector } from "@/app/hooks"
import { selectUserGalleries } from "./galleriesSlice"
import { useParams } from 'react-router-dom'
import { Container } from "react-bootstrap"

import { useGetGalleriesQuery } from "./galleriesAPI"

// https://redux-toolkit.js.org/rtk-query/usage/queries


export const AllGalleriesPage = () => {
    const { userId } = useParams<{ userId: string }>();

    const {
        data: allGalleries = [],
        isLoading,
        isSuccess,
        isError,
    } = useGetGalleriesQuery();

    let content;

    if (isLoading) {
        content = <p>Loading galleries...</p>;
    }
    else if (isError) {
        content = <p>Error loading galleries.</p>;
    }
    else if (isSuccess) {
        const userGalleries = allGalleries.filter(gallery => gallery.posterId === userId);

        const thumbnails: Thumbnail[] = userGalleries.map(gallery => ({
            id: gallery._id,
            title: gallery.name,
            imageUrl: gallery.image,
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