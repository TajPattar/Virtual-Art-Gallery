import { type Thumbnail } from "../../components/ImageThumbnail"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"
import { useGetFavoriteGalleriesByUserIdQuery } from "../userGalleries/galleriesAPI"

export const AllFavouriteGalleries = () => {

    // find user here to check user exists
    const { userId } = useParams<{ userId: string }>();

    if (!userId) return "userId not provided"
    const { data, error, isLoading } = useGetFavoriteGalleriesByUserIdQuery(userId);

    if (isLoading) return <Loading margin_top={0} />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

    const thumbnails: Thumbnail[] = data.map(gallery => {
        const thumbnail: Thumbnail = {
            posterId: isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId,
            id: gallery._id,
            title: gallery.name,
            imageUrl: gallery.imageUrl,
            description: gallery.description,
            width: 0,
            height: 0
        }
        return thumbnail
    })

    return thumbnails.length === 0 ?
        <div className="text-center mt-4">
            <p className="text-muted">No items to display.</p>
        </div>
        :
        <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={true} />
}