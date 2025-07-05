import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectUserImagesInPlatform } from "../userImages/imagesslice"
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import { selectUserById } from "../users/usersslice"
import { Container } from "react-bootstrap"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"
import { useGetPlatformGalleryImagesByUserIdQuery } from "../userImages/imagesApi"
import { useGetUserDetailsByIdQuery } from "../users/usersApi"

export const PlatformImagesPage = () => {
    // find user here to check user exists
    const { userId } = useParams<{ userId: string }>();
    if (!userId) return "userId not provided"
    
    const { data: userDetailsData, error: userDetailsError, isLoading: isUserDetailsLoading } = useGetUserDetailsByIdQuery(userId);
    const { data, error, isLoading } = useGetPlatformGalleryImagesByUserIdQuery(userId);

    if (isUserDetailsLoading) return <Loading />;
    if (userDetailsError) return <Error error={userDetailsError} />;
    if (!userDetailsData) return "NULL DATA";

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

    const thumbnails: Thumbnail[] = data.map(image => {
        const thumbnail: Thumbnail = {
            posterId: isUser(image.posterId) ? image.posterId._id : image.posterId,
            id: image._id,
            title: image.title,
            imageUrl: image.imageUrl,
            description: image.description,
            ...(image.tags ? { tags: image.tags } : {}),
            inPlatformGallery: image.inPlatformGallery,
        }
        return thumbnail
    })

    return (
        <Container>
            <div className="container-fluid">
                <ProfileTabs user={userDetailsData} />
                <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={false} />
            </div>
        </Container>
    )
}