import { useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect, RefAttributes } from "react";
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip, { TooltipProps } from 'react-bootstrap/Tooltip';

import { User, type Image } from '@/api/utils';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { selectCurrentUsername } from '@/features/auth/authslice';
import { selectImageById, toggleInPlatformGallery } from '@/features/userImages/imagesslice';
import { selectGalleryById } from '@/features/userGalleries/galleriesSlice';
import { useToggleImageInPlatformGalleryMutation } from '@/features/userImages/imagesApi';
import { isUser } from '@/features/userImages/imagesTypes';

export interface Thumbnail {
    posterId: string
    title: string;
    imageUrl: string;
    id: string;
    description?: string;
    tags?: string[];
    inPlatformGallery?: boolean;
}

export const ImageThumbnail = ({ thumbnail, selecting, handleSelect, isGallery }:
    { thumbnail: Thumbnail, selecting: boolean, handleSelect: (img: Thumbnail) => void, isGallery: boolean }) => {
    const [selected, setSelected] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    // item needs to be updated once Image API is complete
    // const item = useAppSelector((state) => !isGallery ? selectImageById(state, thumbnail.id) : selectGalleryById(state, thumbnail.id));
    const currentUser = useAppSelector(selectCurrentUsername);
    const location = useLocation();
    const [toggleInPlatformGallery] = useToggleImageInPlatformGalleryMutation()

    useEffect(() => {
        if (!selecting) {
            setSelected(false);
        }
    }, [selecting]);

    const isOwner = (isUser(currentUser) ? currentUser._id : currentUser) === thumbnail.posterId;
    const isStarred = isGallery ? false : thumbnail.inPlatformGallery;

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

    // This needs to be updated once image api is done
    function handleStarClick() {
        if (!isOwner || !currentUser) return
        toggleInPlatformGallery({ userId: currentUser, imageId: thumbnail.id })
    }

    function handleTagClick(tag: string, event: React.MouseEvent) {
        event.stopPropagation();
        navigate(`/search?query=${encodeURIComponent(tag)}&category=Images`);
    }

    // note: tooltips do not position themselves; need to pass in ref & style as props
    const renderTooltip = (props: TooltipProps & RefAttributes<HTMLDivElement>) => (
        <Tooltip id="tooltip" {...props}>
            {isStarred && <>Unshare from Platform Gallery</>}
            {!isStarred && <>Share to Platform Gallery</>}
        </Tooltip>
    );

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
            onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', thumbnail.id)
            }}
            draggable="true"
        >
            {!selecting && !isGallery && isOwner &&
                // overlay trigger is what controls tooltip on star hover
                <OverlayTrigger
                    placement='right'
                    delay={{ show: 250, hide: 250 }}
                    overlay={renderTooltip}
                    flip
                >
                    <div
                        className={isStarred ? 'platformThumbnailSelected' : 'platformThumbnailUnselected'}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleStarClick();
                        }}
                    ></div>
                </OverlayTrigger>
            }

            {selecting && <div className={selected ? 'selectedThumbnail' : 'hidden'}></div>}

            <img
                src={`${thumbnail.imageUrl}`}
                className="card-img"
                alt={thumbnail.title}
                style={{ height: '18rem', objectFit: 'cover', width: '100%' }}
            />

            {/* Always displayed when selecting or not selecting and hovering, since hovering, the title is repeated information */}
            {(selecting || (!selecting && !isHovered)) && (
                <div className='thumbnail-title position-absolute bottom-0 start-0 end-0 p-2'>
                    <p className="text-center m-0 text-white fw-semibold">{thumbnail.title}</p>
                </div>
            )}

            {/* The hover overlay portion, only active when not in selection mode */}
            {(!selecting && isHovered) && (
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