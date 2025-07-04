import { useLocation } from 'react-router-dom'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import { type User } from '@/api/utils'
import { Link } from 'react-router-dom'
import ProfileHeader from './ProfileHeader'

const tabs = [
  { label: "Images", to: "/images" },
  { label: "Galleries", to: "/galleries" },
  { label: "Liked Images", to: "/favorite-images" },
  { label: "Liked Galleries", to: "/favorite-galleries" },
  { label: "Platform Gallery Images", to: "/platform-images" },
  { label: "About", to: "/about" },
]

export const ProfileTabs = ({ user }: { user: User }) => {
  const { pathname } = useLocation()
  const userPage = `/users/${user._id}`

  function isActive(pageName: string) {
    return pageName === pathname
  }

  // ref: https://react-bootstrap.netlify.app/docs/components/navbar/
  return (
    <>
      <ProfileHeader />
      <Container className="tw:mt-10">
        <div className="jumbotron tw:flex tw:flex-col  tw:m-1 tw:px-1 tw:md:m-10 tw:md:px-10 tw:border-t tw:border-gray-300">
          <div className='tw:flex tw:justify-center tw:space-x-3 tw:md:space-x-10'>
            {tabs.map((tab, index) => (
              <Link key={index} to={userPage + tab.to} className={`
                tw:no-underline tw:py-2 tw:text-center tw:border-t-2
                ${isActive(userPage + tab.to) ? "tw:border-black tw:text-black" : "tw:border-transparent tw:text-gray-500"}
                `}>
                {tab.label}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </>
  )
}