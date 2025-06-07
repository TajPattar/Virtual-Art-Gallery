import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from "react"

export interface Thumbnail {
    title: string
    imageUrl: string
    id: number
}

export const ImageThumbnail = ({ thumbnail, selecting, handleSelect, isGallery }:
    { thumbnail: Thumbnail, selecting: boolean, handleSelect: (img: Thumbnail) => void, isGallery: boolean }) => {
    const [selected, setSelected] = useState(false)
    const navigate = useNavigate()

    // function runs when value of `selecting` changes
    useEffect(() => {
        if (!selecting) {
            setSelected(false)
        }
    }, [selecting]);

    function handleImageClick() {
        if (selecting) {
            handleSelect(thumbnail)
            setSelected(!selected)
        } else {
            if (isGallery) {
                navigate(`/galleries/${thumbnail.id}`)
            } else {
            navigate(`/images/${thumbnail.id}`)
            }
        }
    }

    // ref: https://www.w3schools.com/bootstrap/tryit.asp?filename=trybs_img_thumbnail2&stacked=h 
    // ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_css_image_overlay_icon
    return (
        <div onClick={handleImageClick}>
            <div className="card thumbnailDiv p-0">
                <img src={`${thumbnail.imageUrl}`} className="card-img" alt={thumbnail.title}
                    style={{ height: '18rem', objectFit: 'cover' }} />
                <div className={selected ? 'selectedThumbnail' : 'hidden'}></div>
                <div className='thumbnailTitle bg-body-secondary'>
                    <p className="text-center">{thumbnail.title}</p>
                </div>
            </div>
        </div>
    )
}