import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectUserGalleriesLiked } from "../userGalleries/galleriesSlice"
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import { Container } from "react-bootstrap"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"
import { useGetUserDetailsByIdQuery } from "../users/usersApi"
import { useGetFavoriteGalleriesByUserIdQuery } from "../userGalleries/galleriesAPI"

export const AllFavouriteGalleriesPage = () => {

    // find user here to check user exists
    const { userId } = useParams<{ userId: string }>();

    if (!userId) return "userId not provided"


    const { data: userDetailsData, error: userDetailsError, isLoading: isUserDetailsLoading } = useGetUserDetailsByIdQuery(userId);

    if (isUserDetailsLoading) return <Loading />;
    if (userDetailsError) return <Error error={userDetailsError} />;
    if (!userDetailsData) return "NULL DATA";
    
    const { data, error, isLoading } = useGetFavoriteGalleriesByUserIdQuery(userId);

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"
    
    console.log(data);
    const thumbnails: Thumbnail[] = data.map(gallery => {
        const thumbnail: Thumbnail = {
            posterId: isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId,
            id: gallery._id,
            title: gallery.name,
            imageUrl: gallery.imageUrl,
            description: gallery.description,
        }
        return thumbnail
    })

    return (
        <Container>
            <div className="container-fluid">
                <ProfileTabs user={userDetailsData} />
                <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={true} />
            </div>
        </Container>
    )
}