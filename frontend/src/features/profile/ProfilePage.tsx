import ProfileHeader from "@/components/ProfileHeader"
import { ProfileTabs } from "@/components/ProfileTabs"
import { Outlet, useParams } from "react-router-dom"
import { useGetUserDetailsByIdQuery } from "../users/usersApi"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { Container } from "react-bootstrap"
import ProfileTour from "@/components/ProfileTour";
import { useState } from 'react';

// https://medium.com/@shruti.latthe/understanding-react-outlet-a-comprehensive-guide-b122b1e5e7ff
export const ProfilePage = () => {
  const { userId } = useParams()
  if (!userId) return "userId not provided"

  const { data, error, isLoading } = useGetUserDetailsByIdQuery(userId);
  const [runTour, setRunTour] = useState(false);
  if (isLoading) return <Loading />
  if (error) return <Error error={error} />
  if (!data) return "NULL DATA"

  

  return (
    <Container className="d-flex flex-column tw:min-h-screen">
      <Container>
        <ProfileHeader />
        <ProfileTabs user={data} />

        <button 
          className="btn btn-info btn-sm"
          onClick={() => setRunTour(true)}
        >
          Start Tour
        </button>

        <ProfileTour 
          runTour={runTour} 
          onTourEnd={() => setRunTour(false)} 
        />
      </Container>
      <Outlet />
    </Container>
  )
}