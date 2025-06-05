import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from "react"
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';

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
        <div onClick={handleImageClick}>
            <Card>
                <div className='thumbnailDiv'>
                    <Card.Img src={`${thumbnail.imageUrl}`} alt={thumbnail.title} 
                    style={{maxWidth:'10rem',maxHeight:'10rem',minHeight:'75%',minWidth:'75%'
                    ,objectFit:'scale-down'}}/>
                    <div className={selected? 'selectedThumbnail':'hidden'}></div>
                    <div className='thumbnailTitle bg-body-secondary'>
                        <p className="text-center">{thumbnail.title}</p>
                    </div>
                </div>
            </Card>
        </div>
    )
}