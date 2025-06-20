import { useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from "react";
import { type Image } from '@/api/utils';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { selectCurrentUsername } from '@/features/auth/authslice';
import { selectImageById, toggleInPlatformGallery } from '@/features/userImages/imagesslice';
import { selectGalleryById } from '@/features/userGalleries/galleriesSlice';

export interface Thumbnail {
    title: string;
    imageUrl: string;
    id: number;
    description?: string;
    tags?: string[];
}

export const ImageThumbnail = ({ thumbnail, selecting, handleSelect, isGallery }:
                               { thumbnail: Thumbnail, selecting: boolean, handleSelect: (img: Thumbnail) => void, isGallery: boolean }) => {
    const [selected, setSelected] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const item = useAppSelector((state) => !isGallery ? selectImageById(state, thumbnail.id) : selectGalleryById(state, thumbnail.id));
    const currentUser = useAppSelector(selectCurrentUsername);
    const location = useLocation();

    useEffect(() => {
        if (!selecting) {
            setSelected(false);
        }
    }, [selecting]);

    if (!item) {
        return <p>Could not load item</p>;
    }

    const isOwner = currentUser === item.posterId.toString();
    const isStarred = isGallery ? false : (item as Image).inPlatformGallery;

    function handleImageClick() {
        if (selecting) {
            handleSelect(thumbnail);
            setSelected(!selected);
        } else {
            if (isGallery) {
                navigate(`/galleries/${thumbnail.id}`, { state: { from: location.pathname } });
            } else {
                navigate(`/images/${thumbnail.id}`);
            }
        }
    }

    function handleStarClick() {
        dispatch(toggleInPlatformGallery(thumbnail.id));
    }

    function handleTagClick(tag: string, event: React.MouseEvent) {
        event.stopPropagation();
        navigate(`/search?query=${encodeURIComponent(tag)}&category=Images`);
    }

    const truncatedDescription = thumbnail.description
        ? thumbnail.description.length > 200 // 200 characters for now we can change if need be
            ? `${thumbnail.description.substring(0, 200)}...`
            : thumbnail.description
        : '';

    const displayTags = thumbnail.tags?.slice(0, 5) || []; // 5 tags for now we can change later if needed

    return (
        <div
            className="card thumbnailDiv p-0 position-relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={handleImageClick}
            style={{ cursor: 'pointer' }}
        >
            {!selecting && !isGallery && isOwner &&
                <div
                    className={isStarred ? 'platformThumbnailSelected' : 'platformThumbnailUnselected'}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleStarClick();
                    }}
                    style={{ zIndex: 3 }}
                ></div>
            }

            {selecting && <div className={selected ? 'selectedThumbnail' : 'hidden'}></div>}

            <img
                src={`${thumbnail.imageUrl}`}
                className="card-img"
                alt={thumbnail.title}
                style={{ height: '18rem', objectFit: 'cover', width: '100%' }}
            />

            {/* Always displayed part, so basically just title*/}
            <div className='thumbnail-title position-absolute bottom-0 start-0 end-0 p-2'>
                <p className="text-center m-0 text-white fw-semibold">{thumbnail.title}</p>
            </div>

            {/* The hover overlay portion, only active when not in selection mode */}
            {(!selecting && isHovered && (thumbnail.description || (!isGallery && thumbnail.tags?.length))) && (
                <div
                    className={`thumbnail-overlay ${isGallery ? 'thumbnail-overlay-gallery' : ''}`}
                >
                    <div>
                        <h4 className="thumbnail-overlay-title">{thumbnail.title}</h4>
                        {thumbnail.description && (
                            <p className="thumbnail-overlay-description">
                                {truncatedDescription}
                            </p>
                        )}
                    </div>

                    {/* tags */}
                    {!isGallery && displayTags.length > 0 && (
                        <div className="thumbnail-overlay-tags">
                            {displayTags.map((tag, index) => (
                                <span
                                    key={index}
                                    className="thumbnail-overlay-tag thumbnail-overlay-tag-clickable"
                                    onClick={(e) => handleTagClick(tag, e)}
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};