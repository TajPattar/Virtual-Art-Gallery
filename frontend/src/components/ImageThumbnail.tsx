import { useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from "react"

import {type Image} from '@/api/utils'
import { useAppSelector, useAppDispatch } from '@/app/hooks'
import { selectCurrentUsername } from '@/features/auth/authslice'
import { selectImageById, toggleInPlatformGallery } from '@/features/userImages/imagesslice'
import { selectGalleryById } from '@/features/userGalleries/galleriesSlice'

export interface Thumbnail {
    title: string
    imageUrl: string
    id: number
}

// maybe better to remove thumbnail type
// and just load relevant info from within component using passed id
// now that it needs more info and we know if it's a gallery or not
export const ImageThumbnail = ({ thumbnail, selecting, handleSelect, isGallery }:
    { thumbnail: Thumbnail, selecting: boolean, handleSelect: (img: Thumbnail) => void, isGallery: boolean }) => {
    const [selected, setSelected] = useState(false)
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const item = useAppSelector((state) => !isGallery ? selectImageById(state, thumbnail.id) : selectGalleryById(state, thumbnail.id))
    const currentUser = useAppSelector(selectCurrentUsername)
    const location = useLocation()

    // function runs when value of `selecting` changes
    useEffect(() => {
        if (!selecting) {
            setSelected(false)
        }
    }, [selecting]);

    if (!item) {
        return <p>Could not load item</p>
    }

    const isOwner = currentUser === item.posterId.toString()
    const isStarred = isGallery ? false : (item as Image).inPlatformGallery 

    function handleImageClick() {
        if (selecting) {
            handleSelect(thumbnail)
            setSelected(!selected)
        } else {
            if (isGallery) {
                navigate(`/galleries/${thumbnail.id}`, { state: { from: location.pathname } })
            } else {
            navigate(`/images/${thumbnail.id}`)
            }
        }
    }

    function handleStarClick(){
        dispatch(toggleInPlatformGallery(thumbnail.id))
    }

    // ref: https://www.w3schools.com/bootstrap/tryit.asp?filename=trybs_img_thumbnail2&stacked=h 
    // ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_css_image_overlay_icon
    return (
        <>
            <div className="card thumbnailDiv p-0">
                {!selecting && !isGallery && isOwner && 
                <div className={isStarred? 'platformThumbnailSelected' : 'platformThumbnailUnselected'} 
                onClick={handleStarClick}></div>}
                <div onClick={handleImageClick}>
                <img src={`${thumbnail.imageUrl}`} className="card-img" alt={thumbnail.title}
                    style={{ height: '18rem', objectFit: 'cover' }}/>
                <div className={selected ? 'selectedThumbnail' : 'hidden'}></div>
                <div className='thumbnailTitle bg-body-secondary'>
                    <p className="text-center">{thumbnail.title}</p>
                </div>
                </div>
            </div>
        </>
    )
}