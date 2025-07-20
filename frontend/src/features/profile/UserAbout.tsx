import { useParams } from 'react-router-dom'
import { useGetUserDetailsByIdQuery } from '../users/usersApi'
import Loading from "@/components/Loading"
import Error from "@/components/Error"

export const UserAbout = () => {
    const { userId } = useParams()
    if (!userId) return "userId not provided"
    // check if user info exists
    const { data, error, isLoading } = useGetUserDetailsByIdQuery(userId);
    if (isLoading) return <Loading margin_top={0} />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

    const formatter = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    })

    return (
        <div className="container">
            {/* bootstrap hack: since bootstrap doesn't have mx-10, just do mx-5 twice */}
            <div className='mx-0 mx-md-5'>
                <div className="mx-5">
                    <div className="mb-4 d-flex row">
                        <span className="tw:font-semibold tw:text-lg">{formatter.format(new Date(data.createdAt))}</span>
                        <span className="tw:text-sm">Account Birthday</span>
                    </div>
                    <h4 className='text-decoration-underline'>Biography</h4>
                    <p className='body-text tw:whitespace-pre-wrap'>{data.bio}</p>
                </div>
            </div>
        </div>
    )
}