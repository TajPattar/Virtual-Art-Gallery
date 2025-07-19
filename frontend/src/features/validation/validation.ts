import { toast } from "react-toastify";

export function validateTextInput(text: string, inputName: string, allowWhitespace: boolean): boolean {
  let alphanumericRegex;

  if (allowWhitespace) {
    alphanumericRegex = new RegExp("^[a-zA-Z0-9\s_-]*$");
  } else {
    alphanumericRegex = new RegExp("^[a-zA-Z0-9_-]*$");
  }

  if (!alphanumericRegex.test(text)) {
    toast(
      `${inputName} can only use alphanumeric characters, ${allowWhitespace ? "whitespace, " : ""}underscores or hyphens.`,
      {
        type: "error"
      }
    );
    return false;
  }

  return true;
};
