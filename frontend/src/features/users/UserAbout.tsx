import { useAppSelector } from '@/app/hooks'
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { selectUserById } from './usersslice'

export const UserAbout = () => {
    const { userId } = useParams()

    // check if user info exists
    const user = useAppSelector((state) => selectUserById(state, Number(userId)))
    if (!user) {
        return <p>User {userId} not found</p>
    }

    // editing moved to /src/components/ProfileHeader.tsx

    return (
        <div className="container-fluid">
            <ProfileTabs user={user} />
            <div className="container">
                <div className="m-5">
                    <h4 className='text-decoration-underline'>Biography</h4>
                    <h5 className='body-text tw:whitespace-pre-wrap'>{user.bio}</h5>
                </div>
            </div>
        </div >
    )
}