import { useAppSelector, useAppDispatch } from '@/app/hooks'
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { selectCurrentUsername } from "../auth/authslice"
import { selectUserById, updateUserProfile } from './usersslice'
import { useState } from "react"

export const UserProfile = () => {
    const [editProfile, setEditProfile] = useState(false);
    const { userId } = useParams()
    const dispatch = useAppDispatch()
    const currentUser = useAppSelector(selectCurrentUsername)
    const isProfileOwner = currentUser === userId

    // find user here to check user exists
    if (!userId) {
        return (
            <p>User not found</p>
        )
    }

    // check if user info exists
    const user = useAppSelector((state) => selectUserById(state, Number(userId)))
    if (!user) {
        return <p>User info not found</p>
    }

    const [previewBio, setPreviewBio] = useState(user.bio);
    const [Bio, setBio] = useState(user.bio);
    const [profileImage, setProfileImage] = useState(user.image);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const handleBioChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
        setPreviewBio(event.target.value);
    };
    
    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files ? event.target.files[0] : null;
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    }

    const handleSaveChanges = () => {
        setEditProfile(false);
        if (previewImage) setProfileImage(previewImage);
        
        dispatch(updateUserProfile({
            userId: Number(userId),
            bio: previewBio,
            image: previewImage || profileImage,
        }));

        setPreviewImage(null);
        setBio(previewBio);
        
        // TODO: save changes on backend
    };

    const handleCancelChanges = () => {
        setPreviewBio(Bio);
        setPreviewImage(null);
        setEditProfile(false);
    };

    return (
        <div className="container-fluid">
            <ProfileTabs userId={userId} />
            <div className="" style={{ padding:'2rem' }} >
                <div className="row">
                    <div className="col-sm-3 pb-3">
                        <img src={previewImage || profileImage} className="rounded-circle profile-pic-large"/>
                        <div>
                            {isProfileOwner && (
                                <div className="mt-2">
                                    {!editProfile ? (
                                        <button className="btn btn-primary mt-2" onClick={() => setEditProfile(true)}> Edit Profile </button>
                                    ) : (
                                        <div>
                                            <input type="file" onChange={handleImageChange} accept="image/*" className="form-control" />
                                            <button className="btn btn-success mt-2" onClick={handleSaveChanges}> Save Changes </button>
                                            &nbsp;
                                            <button className="btn btn-secondary mt-2 ml-2" onClick={() => handleCancelChanges()}> Cancel </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="col-md-3 flex-grow-1">
                        <h2 style={{textAlign:'left'}}>{user.username}</h2>
                        {!editProfile ? (
                            <p className='body-text'>{Bio}</p>
                        ) : (
                            <div>
                                <textarea value={previewBio} onChange={handleBioChange} className="form-control" rows={8} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}