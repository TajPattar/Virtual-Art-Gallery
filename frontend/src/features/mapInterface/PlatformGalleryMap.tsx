import { createRef } from 'react';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUserId } from '../auth/authslice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"
import Loading from '@/components/Loading';
import Error from '@/components/Error';
import { UserImagesProvider } from '@/context/UserImagesContext';
import { useGetGalleryByIdQuery } from '../userGalleries/galleriesAPI';
import { toStaticUrl } from '@/api/urls';

export const PlatformGalleryMapPage = () => {
    const currUser = useAppSelector(selectCurrentUserId)
    
    const {
        data: gallery,
        isLoading,
        error
    } = useGetGalleryByIdQuery("111111111111111111111111");

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!gallery) return <p>Gallery does not exist</p>

    function scrollToCanvas() {
        if(canvasRef.current)
            canvasRef.current.scrollIntoView({ behavior: "smooth" });
    }

    const canvasRef = createRef<HTMLDivElement>()

    return (
        <>
        <div className='container'>
            <div className='text-center p-4'>
                <img 
                    src={toStaticUrl('/virtualartgallerylogo.png')} 
                    alt="Virtual Art Gallery Logo" 
                    className="tw:w-16 tw:h-16 tw:mb-3 tw:mx-auto tw:block"
                />
                <h1>Virtual Art Gallery</h1>
                <h3>Welcome to the Virtual Art Gallery!</h3>
                <h6>Create, Curate, and Share Stunning Virtual Art Galleries.</h6>
                <h6>Upload your images, organize them with AI, and show them off to the world.</h6>
                <p>Here is the Platform Gallery, where users can share their images with the rest of the platform. Click on each image to check them out!</p>
                <button onClick={scrollToCanvas} className="btn btn-outline-secondary">
                    <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" fill="currentColor" className="bi bi-arrow-down" viewBox="0 1 16 16">
                        <path fillRule="evenodd" d="M8 1a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L7.5 13.293V1.5A.5.5 0 0 1 8 1"/>
                    </svg>
                </button>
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