import { useNavigate, useParams } from 'react-router-dom'

import { useAppSelector, useAppDispatch } from '@/app/hooks'
import { useState, useEffect } from "react"
import {type Image} from "./imagesslice"

export const ImageThumbnail = ({image, selecting, handleSelect}:{image:Image, selecting:boolean, handleSelect:(img:Image)=>void}) => {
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
            handleSelect(image)
            setSelected(!selected)
        } else {
            navigate(`/images/${image.id}`)
        }
    }

    // ref: https://www.w3schools.com/bootstrap/tryit.asp?filename=trybs_img_thumbnail2&stacked=h 
    // ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_css_image_overlay_icon
    return (
        <div>
            <div className="thumbnail" onClick={handleImageClick}>
                {/* <a href={`/images/${image.id}`}> */}
                <div className='container'>
                    <img src={`${image.imageUrl}`} alt={image.title} className="img-thumbnail" />
                    <div className={selected? 'selectedThumbnail':''}></div>
                </div>
                <div className="caption">
                    <p>{image.title}</p>
                </div>
                {/* </a> */}
                {/* {selected && <p>Selected!</p>} */}
                {/* <div className={selecting? 'selectingThumbnail':''}></div> */}
            </div>
        </div>
    )
}