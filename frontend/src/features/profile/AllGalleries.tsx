import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useParams } from 'react-router-dom'
import { isUser } from "../userImages/imagesTypes"

import { useGetGalleriesByUserIdQuery } from "../userGalleries/galleriesAPI"
import Loading from "@/components/Loading"
import Error from "@/components/Error"

// https://redux-toolkit.js.org/rtk-query/usage/queries

export const AllGalleries = () => {
    const { userId } = useParams<{ userId: string }>();

    const {
        data: userGalleries = [],
        isLoading,
        error,
    } = useGetGalleriesByUserIdQuery(userId!, { skip: !userId });

    if (isLoading) return <Loading margin_top={0} />
    if (error) return <Error error={error} />
    if (!userGalleries) return <p>Gallery does not exist</p>

    const thumbnails: Thumbnail[] = userGalleries.map(gallery => ({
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
        <SelectableThumbnailList isGalleryList={true} thumbnails={thumbnails} />
    )
}