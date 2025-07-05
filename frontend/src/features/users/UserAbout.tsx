import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { Container } from 'react-bootstrap'
import { useGetUserDetailsByIdQuery } from './usersApi'
import Loading from "@/components/Loading"
import Error from "@/components/Error"

export const UserAbout = () => {
    const { userId } = useParams()
    if (!userId) return "userId not provided"
    // check if user info exists
    const { data, error, isLoading } = useGetUserDetailsByIdQuery(userId);
    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

    // editing moved to /src/components/ProfileHeader.tsx

    return (
        <Container>
            <div className="container-fluid">
                <ProfileTabs user={data} />
                <div className="container">
                    {/* bootstrap hack: since bootstrap doesn't have mx-10, just do mx-5 twice */}
                    <div className='mx-0 mx-md-5'>
                        <div className="mx-5">
                            <h4 className='text-decoration-underline'>Biography</h4>
                            <p className='body-text tw:whitespace-pre-wrap'>{data.bio}</p>
                        </div>
                    </div>
                </div>
            </div>
        </Container>
    )
}