import { useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect, RefAttributes } from "react";
import { OverlayTrigger } from "react-bootstrap";
import Tooltip, { TooltipProps } from 'react-bootstrap/Tooltip';
import { useAppSelector } from '@/app/hooks';
import { selectCurrentUserId } from '@/features/auth/authslice';
import { useToggleImageInPlatformGalleryMutation } from '@/features/userImages/imagesApi';
import { toStaticUrl } from '@/api/urls';

export interface Thumbnail {
    posterId: string
    title: string;
    imageUrl: string;
    id: string;
    description?: string;
    tags?: string[];
    inPlatformGallery?: boolean;
    visibility?: string;
    width: number
    height: number
}

export const ImageThumbnail = ({ 
    thumbnail, 
    selecting, 
    handleSelect, 
    isGallery, 
    isSimpleMode, 
    isSelected = false 
}: {
    thumbnail: Thumbnail, 
    selecting: boolean, 
    handleSelect: (img: Thumbnail) => void, 
    isGallery: boolean, 
    isSimpleMode: boolean,
    isSelected?: boolean
}) => {
    const [selected, setSelected] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const navigate = useNavigate();
    const currentUserId = useAppSelector(selectCurrentUserId);
    const location = useLocation();
    const [toggleInPlatformGallery, { isLoading: isTogglingPlatformGallery }] = useToggleImageInPlatformGalleryMutation()

    useEffect(() => {
        if (!selecting) {
            setSelected(false);
        }
    }, [selecting]);

    // Sync internal selected state with parent's isSelected prop
    useEffect(() => {
        if (selecting) {
            setSelected(isSelected);
        }
    }, [isSelected, selecting]);

    const isOwner = currentUserId === thumbnail.posterId;
    const isStarred = isGallery ? false : thumbnail.inPlatformGallery;

    function handleImageClick() {
        if (isSimpleMode) return
        if (selecting) {
            handleSelect(thumbnail);
            // Also toggle local state for immediate feedback, parent will sync it back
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
        if (!isOwner || !currentUserId) return
        toggleInPlatformGallery({ imageId: thumbnail.id })
    }

    function handleTagClick(tag: string, event: React.MouseEvent) {
        if (isSimpleMode) return
        event.stopPropagation();
        navigate(`/search?query=${encodeURIComponent(tag)}&category=Tags`);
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
            className="card thumbnailDiv p-0 position-relative my-2"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={handleImageClick}
            style={{ cursor: 'pointer' }}
            onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', thumbnail.id)
            }}
            draggable="true"
        >
            {!selecting && !isGallery && isOwner && !isSimpleMode &&
                // overlay trigger is what controls tooltip on star hover
                <OverlayTrigger
                    placement='top'
                    delay={{ show: 250, hide: 250 }}
                    overlay={renderTooltip}
                >
                    <div
                        className={`
                            ${isStarred ? 'platformThumbnailSelected' : 'platformThumbnailUnselected'}
                            ${isTogglingPlatformGallery ? 'loading' : ''}
                            `}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleStarClick();
                        }}
                        style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            width: '30px', // Matches star icon width in index.css
                            height: '30px',
                            zIndex: 3,
                            cursor: 'pointer'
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
                loading="lazy"
            />

            {/* Always displayed when selecting or not selecting and hovering, since hovering, the title is repeated information */}
            {(selecting || (!selecting && !isHovered)) && (
                <div className='thumbnail-title position-absolute bottom-0 start-0 end-0 p-2'>
                    <p className="text-center m-0 text-white fw-semibold text-truncate">{thumbnail.title}</p>
                </div>
            )}

            {/* The hover overlay portion, only active when not in selection mode */}
            {(!selecting && isHovered) && (
                <div
                    className={`thumbnail-overlay ${isGallery ? 'thumbnail-overlay-gallery' : ''}`}
                >
                    <div>
                        <h4 className="thumbnail-overlay-title text-truncate">{thumbnail.title}</h4>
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
            {thumbnail.visibility == "Private" && (
                <OverlayTrigger
                placement="top"
                overlay={<Tooltip>Private</Tooltip>}
              >
                <img
                    src={toStaticUrl("/private.jpg")}
                    alt="Locked"
                    className="position-absolute bottom-0 end-0 p-2"
                    style={{ width: '40px', height: '40px', objectFit: 'contain', filter: 'invert(1)' }}
                />
                </OverlayTrigger>
            )}
        </div>
    );
};