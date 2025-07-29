import { useAppSelector } from "@/app/hooks";
import { selectAuthToken, selectCurrentUserId, selectCurrentUsername, userProfileUpdated } from "@/features/auth/authslice";
import { useRef, useState} from "react";
import { Container, Form, Card, Badge } from "react-bootstrap"
import { Link, useParams } from "react-router-dom"
import { useGetUserDetailsByIdQuery, useUpdateUserDetailsMutation, useUpdateUserPreferencesMutation  } from "@/features/users/usersApi";
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { useAppDispatch } from "@/app/hooks";
import LoadingButton from "./buttons/LoadingButton";
import { toast } from "react-toastify";

function ProfileHeader() {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const currentUserId = useAppSelector(selectCurrentUserId);
  const dispatch = useAppDispatch();

  // check if user info exists
  const { userId } = useParams()
  if (!userId) return "userId not provided"
  const isProfileOwner = currentUserId === userId;
  const { data, error, isLoading } = useGetUserDetailsByIdQuery(userId);
  if (isLoading) return <Loading />
  if (error) return <Error error={error} />
  if (!data) return "NULL DATA"

  const [updateUser, { isLoading: isUpdating }] = useUpdateUserDetailsMutation();
  const [updateUserPreferences, { isLoading: isUpdatingPrefs }] = useUpdateUserPreferencesMutation();

  const [previewBio, setPreviewBio] = useState(data.bio);
  const [bio, setBio] = useState(data.bio);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [newFile, setFile] = useState<File | null>(null);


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
    setFile(file);
  }

  const handleSaveChanges = async (previewBio: string, previewImage: string | null) => {

    const formData = new FormData();
    formData.append("bio", previewBio);
    if (previewImage && newFile) {
      formData.append("image", newFile);
      setPreviewImage(null);
    }
    try {
      const result = await updateUser({ userId: userId, changes: formData }).unwrap();
      dispatch(userProfileUpdated(result));
    } catch (err) {
      console.error('Failed to update user:', err);
      toast("Unable to apply changes. Please try again later.", { type: "error" });
    }

    setBio(previewBio);
    setFile(null)
    setIsEditingProfile(false);
  };

  const handleCancelChanges = () => {
    setPreviewBio(bio);
    setPreviewImage(null);
    setIsEditingProfile(false);
  };

  const handleWarningToggle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!userId) return;
    try {
      await updateUserPreferences({ userId, warnOnPlatformGallery: e.target.checked }).unwrap();
      toast.success("Preference updated!");
    } catch (err) {
      toast.error("Failed to update preference.");
    }
  };

  return (
    <Container className="tw:mt-10">
      <div className='jumbotron tw:flex tw:flex-col tw:m-2 tw:px-4 tw:md:m-10 tw:md:px-10'>
        <div className="tw:flex tw:flex-row tw:items-start">
          {/* <img src={user.image} className='rounded-circle profile-pic-small img-fluid' /> */}
          <div className="tw:flex tw:flex-col tw:flex-none tw:items-center tw:space-y-2">
            {(isProfileOwner && isEditingProfile) ?
              <>
                <div className="tw:relative tw:inline-block">
                  <img src={previewImage || data.image} onClick={() => fileInputRef.current?.click()}
                    className='tw:rounded-full tw:object-cover tw:aspect-square tw:max-w-full tw:md:w-36 tw:md:h-36 tw:w-20 tw:h-20 m-2 tw:hover:brightness-50 tw:transition tw:peer tw:hover:cursor-pointer tw:border' />
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" className="
                  bi bi-upload tw:mr-2
                  tw:absolute tw:top-1/2 tw:left-1/2
                  tw:-translate-x-1/2 tw:-translate-y-1/2
                  tw:text-white
                  tw:opacity-0
                  tw:peer-hover:opacity-100
                  tw:pointer-events-none
                  tw:transition-opacity
                  " viewBox="0 1 16 16">
                    <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5" />
                    <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708z" />
                  </svg>
                </div>
                <input type="file" onChange={handleImageChange} accept="image/*" className="d-none" ref={fileInputRef} />
                <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-upload tw:mr-2" viewBox="0 1 16 16">
                    <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5" />
                    <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708z" />
                  </svg>
                  <span>Upload</span>
                </button>
              </>
              :
              <img src={previewImage || data.image} className='tw:rounded-full tw:object-cover tw:aspect-square tw:max-w-full tw:md:w-36 tw:md:h-36 tw:w-20 tw:h-20 m-2 tw:border' />
            }
          </div>

          <div className='tw:ml-10 tw:flex-1'>
            <div className='tw:flex tw:items-start tw:flex-col tw:sm:items-center tw:sm:flex-row'>
              <h1 className='tw:mr-5'>
                {data.username}
              </h1>
              {isProfileOwner && !isEditingProfile &&
                <div>
                  <button className='btn btn-primary btn-sm edit-profile-button' onClick={() => setIsEditingProfile(true)}>Edit Profile</button>
                </div>
              }
            </div>
            <div>
              {!isEditingProfile ? (
                <>
                  <div className='tw:line-clamp-4 tw:whitespace-pre-wrap'>
                    {data.bio}
                  </div>
                  <Link to={`/users/${data._id}/about`}>View more in about</Link>
                </>
              ) : (
                <div>
                  <textarea value={previewBio} onChange={handleBioChange} className="form-control" rows={8} />
                  <Card className="mt-3">
                    <Card.Header>Settings</Card.Header>
                    <Card.Body>
                      <Form.Check
                          type="switch"
                          id="platform-gallery-warning-switch-header"
                          label="Warn me before adding images to the Platform Gallery"
                          checked={data.warnOnPlatformGallery}
                          onChange={handleWarningToggle}
                          disabled={isUpdatingPrefs}
                      />
                    </Card.Body>
                  </Card>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="tw:flex tw:flex-row tw:items-center tw:justify-end">
          {isProfileOwner && isEditingProfile &&
            <div className="bg-yellow-500">
              <button className="btn btn-secondary mt-2 ml-2 tour-profile-edit-cancel" onClick={handleCancelChanges}>Cancel</button>
              &nbsp;
              <LoadingButton className="btn btn-success mt-2" onClick={() => handleSaveChanges(previewBio, previewImage)} isLoading={isUpdating}>
                Save Changes
              </LoadingButton>
            </div>
          }
        </div>
      </div>
    </Container>
  )
}

export default ProfileHeader
