import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from "react"

export interface Thumbnail {
    title: string
    imageUrl: string
    id: number
}

export const ImageThumbnail = ({thumbnail, selecting, handleSelect}:{thumbnail:Thumbnail, selecting:boolean, handleSelect:(img:Thumbnail)=>void}) => {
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
            navigate(`/images/${thumbnail.id}`)
        }
    }

    // ref: https://www.w3schools.com/bootstrap/tryit.asp?filename=trybs_img_thumbnail2&stacked=h 
    // ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_css_image_overlay_icon
    return (
        <div>
            <div className="thumbnail" onClick={handleImageClick}>
                <div className='container'>
                    <img src={`${thumbnail.imageUrl}`} alt={thumbnail.title} className="img-thumbnail" />
                    <div className={selected? 'selectedThumbnail':''}></div>
                </div>
                <div className="caption">
                    <p>{thumbnail.title}</p>
                </div>
            </div>
        </div>
    )
}