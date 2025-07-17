import ProfileHeader from "@/components/ProfileHeader"
import { ProfileTabs } from "@/components/ProfileTabs"
import { Outlet, useParams } from "react-router-dom"
import { useGetUserDetailsByIdQuery } from "../users/usersApi"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { Container } from "react-bootstrap"
import { useProfileTour } from "@/hooks/useProfileTour"

// https://medium.com/@shruti.latthe/understanding-react-outlet-a-comprehensive-guide-b122b1e5e7ff


export const ProfilePage = ({ isProfileOwner }: { isProfileOwner: boolean }) => {
    useProfileTour(isProfileOwner);
  const { userId } = useParams()
  if (!userId) return "userId not provided"

  const { data, error, isLoading } = useGetUserDetailsByIdQuery(userId);
  if (isLoading) return <Loading />
  if (error) return <Error error={error} />
  if (!data) return "NULL DATA"

  return (
    <Container className="d-flex flex-column tw:min-h-screen">
      <Container>
        <ProfileHeader />
        <ProfileTabs user={data} />
      </Container>
      <Outlet />
    </Container>
  )
}