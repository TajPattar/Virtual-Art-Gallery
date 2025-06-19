import { useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect, RefAttributes } from "react"
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip, { TooltipProps } from 'react-bootstrap/Tooltip';

import {type Image} from '@/api/utils'
import { useAppSelector, useAppDispatch } from '@/app/hooks'
import { selectCurrentUsername } from '@/features/auth/authslice'
import { selectImageById, toggleInPlatformGallery } from '@/features/userImages/imagesslice'
import { selectGalleryById } from '@/features/userGalleries/galleriesSlice'
import { JSX } from 'react/jsx-runtime';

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

    // note: tooltips do not position themselves; need to pass in ref & style as props
    const renderTooltip = (props: JSX.IntrinsicAttributes & TooltipProps & RefAttributes<HTMLDivElement>) => (
        <Tooltip id="tooltip" {...props}>
            {isStarred && <>Unshare from Platform Gallery</>}
            {!isStarred && <>Share to Platform Gallery</>}
        </Tooltip>
    );

    // ref: https://www.w3schools.com/bootstrap/tryit.asp?filename=trybs_img_thumbnail2&stacked=h 
    // ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_css_image_overlay_icon
    // tooltip: https://react-bootstrap.netlify.app/docs/components/overlays/ 
    // note: offset for tooltip seems to not make triangle move with it?? not sure how to correct position
    return (
        <>
            <div className="card thumbnailDiv p-0 border border-dark">
                {!selecting && !isGallery && isOwner && 
                    <OverlayTrigger
                    placement='right'
                    // offset={[10, 10]}
                    delay={{ show: 250, hide: 400 }}
                    overlay={renderTooltip}
                    >
                        <div className={isStarred? 'platformThumbnailSelected' : 'platformThumbnailUnselected'} 
                        onClick={handleStarClick}></div>
                    </OverlayTrigger>}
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