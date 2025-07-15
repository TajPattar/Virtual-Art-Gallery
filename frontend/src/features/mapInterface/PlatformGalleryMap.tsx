import { createRef } from 'react';

import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUserId } from '../auth/authslice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"
import {selectAllImagesInPlatform} from '@/features/userImages/imagesslice'
import { useGetPlatformImagesQuery } from '../userImages/imagesApi';
import Loading from '@/components/Loading';
import Error from '@/components/Error';
import { UserImagesProvider } from '@/context/UserImagesContext';

export const PlatformGalleryMapPage = () => {
    const currUser = useAppSelector(selectCurrentUserId)

    // fetch the first one for now; set up proper platform gallery later
    // const gallery = useAppSelector(state => selectGalleryById(state, Number(1)))

    let pos = 0
    const {
        data: images,
        isLoading,
        error
    }  =  useGetPlatformImagesQuery()
    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!images) {
        return <p>Gallery does not exist.</p>;
    }
    const galleryImages = images.map((img) => {
        pos += 10
        return({
            imageId: img,
            rotation: 0,
            positionX: pos,
            positionY: 0,
            width: 10,
            height: 10
        })
    })
    const gallery = {
        id: 0,
        name: "Platform-Wide Gallery",
        imageUrl: "",
        posterId: -1,
        description: "",
        comments: [],
        userLikes: [],
        images: galleryImages,
        backgroundColor: "#272730",
        backgroundEffects: {"stars": false},
        backgroundImage: "",
        backgroundImageRows: 1,
        backgroundImageCols: 1,
        lightingColor: "#ffffff",
        lightingIntensity: 2.75
    }

    function scrollToCanvas() {
        if(canvasRef.current)
            canvasRef.current.scrollIntoView({ behavior: "smooth" });
    }

    function scrollToTop() {
        window.scrollTo(0, 0);
    }

    const canvasRef = createRef<HTMLDivElement>()

    return (
        <>
        <div className='container'>
            <div className='text-center p-4'>
                <h1>Virtual Art Gallery</h1>
                <h3>Welcome to the Virtual Art Gallery!</h3>
                <p>Here is the Platform Gallery, where users can share their images with the rest of the platform. Click on each image to check them out!</p>
                <button onClick={scrollToCanvas} className="btn btn-outline-secondary">
                    <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" fill="currentColor" className="bi bi-arrow-down" viewBox="0 1 16 16">
                        <path fillRule="evenodd" d="M8 1a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L7.5 13.293V1.5A.5.5 0 0 1 8 1"/>
                    </svg>
                </button>
                {/* <button onClick={scrollToTop} className="btn btn-outline-secondary"></button> */}
            </div>
        </div>
        <div ref={canvasRef}>
            <UserImagesProvider>
                <GalleryMapInterface currentUser={currUser} isEditing={false} gallery={gallery} />
            </UserImagesProvider>
        </div>
        </>
    )
}