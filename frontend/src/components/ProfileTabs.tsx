import { NavLink } from 'react-router-dom'
import Container from 'react-bootstrap/Container'
import { type User } from '@/features/userImages/imagesTypes'

const tabs = [
  { label: "Images", path: "images" },
  { label: "Galleries", path: "galleries" },
  { label: "Liked Images", path: "favorite-images" },
  { label: "Liked Galleries", path: "favorite-galleries" },
  { label: "Platform Gallery Images", path: "platform-images" },
  { label: "About", path: "about" },
]

export const ProfileTabs = ({ user }: { user: User }) => {
  const userPage = `/users/${user._id}`

  // ref: https://react-bootstrap.netlify.app/docs/components/navbar/
  return (
    <Container className="tw:mt-10">
      <div className="jumbotron tw:flex tw:flex-col  tw:m-1 tw:px-1 tw:md:m-10 tw:md:px-10 tw:border-t tw:border-gray-300">
        <div className='tw:flex tw:justify-center tw:space-x-3 tw:md:space-x-10'>
          {tabs.map((tab, index) => (
            // https://reactrouter.com/api/components/NavLink
            <NavLink
              key={index}
              to={`${userPage}/${tab.path}`}
              className={({ isActive }) => `tw:no-underline tw:py-2 tw:text-center tw:border-t-2
                ${tab.path === 'images' ? 'images-tab' : ''}
                ${tab.path === 'galleries' ? 'galleries-tab' : ''}
                ${tab.path === 'favorite-images' ? 'liked-images-tab' : ''}
                ${tab.path === 'favorite-galleries' ? 'liked-galleries-tab' : ''}
                ${tab.path === 'platform-images' ? 'platform-gallery-images-tab' : ''}
                ${tab.path === 'about' ? 'about-tab' : ''}
                ${isActive ? "tw:border-black tw:text-black" : "tw:border-transparent tw:text-gray-500"}`
              }>
              {tab.label}
            </NavLink>
          ))}
        </div>
      </div>
    </Container>
  )
}