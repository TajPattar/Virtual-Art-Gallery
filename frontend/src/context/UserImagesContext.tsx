import { useAppSelector } from "@/app/hooks";
import { selectCurrentUserId } from "@/features/auth/authslice";
import { useGetImagesByUserIdQuery } from "@/features/userImages/imagesApi";
import { Image } from "@/features/userImages/imagesTypes";
import { SerializedError } from "@reduxjs/toolkit";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import React, { createContext, useContext } from "react";

// context for upload pane
// https://medium.com/@vitorbritto/react-design-patterns-provider-pattern-b273ba665158
// https://medium.com/@devUnemployed/react-children-props-with-typescript-9d369343e18a

interface Context {
  images: Image[];
  isLoading: boolean;
  error: FetchBaseQueryError | SerializedError | undefined;
}

interface UserImagesProps extends React.PropsWithChildren {
  // props
}

const UserImagesContext = createContext<Context | undefined>(undefined)

const UserImagesProvider: React.FunctionComponent<UserImagesProps> = ({ children }) => {
  const currUserId = useAppSelector(selectCurrentUserId)
  
  // here we skip the query if currUserId is null, this allows guests to view gallery and prevents an error thrown
  const { data: images, isLoading, error } = useGetImagesByUserIdQuery(currUserId!, {
    skip: !currUserId,
  })

  // if (!currUserId) return "Current user is not logged in, cannot get images"
  
  return (
    <UserImagesContext.Provider value={{ images: images ?? [], isLoading, error }}>
      {children}
    </UserImagesContext.Provider>
  )
}

const useUserImagesContext = () => {
  const context = useContext(UserImagesContext)
  if (!context) {
    // console.error("UserImagesContext is undefined, need to wrap component with context provider")
    throw new Error("UserImagesContext is undefined, need to wrap component with context provider")
  }
  return context
}

export { useUserImagesContext, UserImagesProvider }