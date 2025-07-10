import { JSX } from "react";
import { Toast } from "react-bootstrap";

function ToastNotification(
  { header, body, variant, visible, onClose }:
  { header: string, body: string, variant: string, visible: boolean, onClose: () => void }
): JSX.Element {
  return (
    <Toast bg={variant} show={visible} onClose={onClose}>
      <Toast.Header>
        <strong className="me-auto">{header}</strong>
      </Toast.Header>
      <Toast.Body
        className={
          variant === "warning" ||
          variant === "info" ||
          variant === "light" ?
          "text-black" :
          "text-white"
        }
      >
        {body}
      </Toast.Body>
    </Toast>
  );
};

export default ToastNotification;
