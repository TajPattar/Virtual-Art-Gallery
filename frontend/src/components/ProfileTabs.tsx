import { Link, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'

export const ProfileTabs = ({userId}:{userId:string}) => {
  const page = useLocation().pathname
  const userPage = `/users/${userId}`

  function isActive(pageName:string){
    if (pageName === page) {
      return "activeTab"
    }
    return ""
  }

  const navContent = (
    <div className="navContent">
      <div className="navLinks">
        <Link to={userPage + "/images"} className={isActive(userPage + "/images")}>Images</Link>
        <Link to={userPage + "/galleries"} className={isActive(userPage + "/galleries")}>Galleries</Link>
        <Link to={userPage + "/favorites"} className={isActive(userPage + "/favorites")}>Favorites</Link>
        <Link to={userPage + "/profile"} className={isActive(userPage + "/profile")}>Profile</Link>
      </div>
    </div>
  )

  return (
    <nav>
      <section>
        {navContent}
      </section>
    </nav>
  )
}