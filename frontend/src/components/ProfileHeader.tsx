import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { selectCurrentUsername } from "@/features/auth/authslice";
import { useState } from "react";
import { selectUserById, updateUserProfile } from "@/features/users/usersslice"
import { Container } from "react-bootstrap"
import { Link, useParams } from "react-router-dom"

function ProfileHeader() {
  // TODO: maybe move the editing to another page
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const { userId } = useParams()
  const dispatch = useAppDispatch()
  const currentUser = useAppSelector(selectCurrentUsername)
  const isProfileOwner = currentUser === userId

  // check if user info exists
  const user = useAppSelector((state) => selectUserById(state, Number(userId)))
  if (!user) {
    return <p>User {userId} not found</p>
  }

  const [previewBio, setPreviewBio] = useState(user.bio);
  const [bio, setBio] = useState(user.bio);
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
    setIsEditingProfile(false);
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
    setPreviewBio(bio);
    setPreviewImage(null);
    setIsEditingProfile(false);
  };

  return (
    <Container>

      <div className='jumbotron tw:flex tw:flex-col tw:bg-green-500 tw:m-10 tw:px-10'>
        <div className="tw:flex tw:flex-row tw:items-start">
          {/* <img src={user.image} className='rounded-circle profile-pic-small img-fluid' /> */}
          <div className="tw:flex tw:flex-col tw:flex-none tw:items-center tw:space-y-2">
            <img src={previewImage || user.image} className='tw:rounded-full tw:object-cover tw:aspect-square tw:max-w-full tw:md:w-36 tw:md:h-36 tw:w-20 tw:h-20 m-2' />
            {isProfileOwner && isEditingProfile &&
              <button className="btn btn-primary">Upload</button>
            }
          </div>
          {/* {isProfileOwner && (
          <div className="mt-2">
            {!isEditingProfile ? (
              <button className="btn btn-primary mt-2" }> Edit Profile </button>
            ) : (
              <div>
                <input type="file" onChange={handleImageChange} accept="image/*" className="form-control" />
                <button className="btn btn-success mt-2" onClick={handleSaveChanges}> Save Changes </button>
                &nbsp;
                <button className="btn btn-secondary mt-2 ml-2" onClick={() => handleCancelChanges()}> Cancel </button>
              </div>
            )}
          </div>
        )} */}

          <div className='tw:ml-10'>
            <div className='tw:flex tw:items-center'>
              <h1 className='tw:mr-5'>
                {user.username}
              </h1>
              {isProfileOwner && !isEditingProfile &&
                <div>
                  <button className='btn btn-primary' onClick={() => setIsEditingProfile(true)}>Edit Profile</button>
                </div>
              }
            </div>
            <div className='tw:line-clamp-4 tw:whitespace-pre-wrap'>
              {user.bio}
            </div>
            <Link to={`/users/${user.id}/about`}>View more info</Link>
          </div>

          {isProfileOwner && isEditingProfile &&
            <div className="bg-yellow-500">
              <input type="file" onChange={handleImageChange} accept="image/*" className="form-control" />
              <button className="btn btn-secondary mt-2 ml-2" onClick={() => handleCancelChanges()}> Cancel </button>
              &nbsp;
              <button className="btn btn-success mt-2" onClick={handleSaveChanges}> Save Changes </button>
            </div>
          }
        </div>

      </div>
    </Container>
  )
}

export default ProfileHeader