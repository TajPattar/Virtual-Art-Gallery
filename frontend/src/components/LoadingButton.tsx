import React from "react";
import { Button, ButtonProps, Spinner } from "react-bootstrap";

interface LoadingButtonProps extends ButtonProps {
  isLoading?: boolean,
  disabled?: boolean,
}

// https://react-bootstrap.netlify.app/docs/components/spinners/
// https://stackoverflow.com/a/71045347
// button props interface: https://github.com/react-bootstrap/react-bootstrap/blob/master/src/Button.tsx
const LoadingButton: React.FunctionComponent<LoadingButtonProps> = ({ isLoading = false, disabled = false, children, ...props }) => {
  return (
    <Button
      disabled={isLoading || disabled}
      {...props}
    >
      {children}
      {isLoading &&
        <Spinner
          as="span"
          animation="border"
          size="sm"
          role="status"
          aria-hidden="true"
          className="ms-2"
        />}
    </Button>
  )
}

export default LoadingButton