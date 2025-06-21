import { useAppSelector } from '@/app/hooks'
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { selectUserById } from './usersslice'
import { Container } from 'react-bootstrap'

export const UserAbout = () => {
    const { userId } = useParams()

    // check if user info exists
    const user = useAppSelector((state) => selectUserById(state, Number(userId)))
    if (!user) {
        return <p>User {userId} not found</p>
    }

    // editing moved to /src/components/ProfileHeader.tsx

    return (
        <Container>
            <div className="container-fluid">
                <ProfileTabs user={user} />
                <div className="container">
                    {/* bootstrap hack: since bootstrap doesn't have mx-10, just do mx-5 twice */}
                    <div className='mx-0 mx-md-5'>
                        <div className="mx-5">
                            <h4 className='text-decoration-underline'>Biography</h4>
                            <h5 className='body-text tw:whitespace-pre-wrap'>{user.bio}</h5>
                        </div>
                    </div>
                </div>
            </div>
        </Container>
    )
}