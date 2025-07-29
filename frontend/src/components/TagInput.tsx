import React, { useState, useRef, KeyboardEvent, useEffect } from "react"
import { Badge, CloseButton, Form } from "react-bootstrap"

interface TagInputProps {
  tags: string[]
  inputValue: string
  onInputChange: (value: string) => void
  onAddTag: () => void
  onRemoveTag: (index: number) => void
}

export const TagInput: React.FC<TagInputProps> = ({ tags, inputValue, onInputChange, onAddTag, onRemoveTag }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
      textareaRef.current.focus()
    }
  }, [tags, inputValue])

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      if (inputValue.trim() !== "") {
        onAddTag()
      }
    } else if (event.key === "Backspace" && inputValue === "" && tags.length) {
      event.preventDefault()
      const lastTag = tags[tags.length - 1]
      onInputChange(lastTag)
      onRemoveTag(tags.length - 1)
    }
  }

  return (
    <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:border tw:border-gray-300 tw:rounded tw:p-2 tw:relative tw:w-full tw:min-h-[38px]">
      {tags.map((tag, index) => (
        <Badge
          bg="secondary"
          key={index}
          className="tw:flex tw:items-center tw:py-1 tw:px-2 tw:text-xs tw:max-w-full"
        >
          <span className="tw:break-words tw:whitespace-normal tw:overflow-hidden">
            {tag}
          </span>
          <CloseButton
            variant="white"
            onClick={() => onRemoveTag(index)}
            className="tw:ml-1"
          />
        </Badge>
      ))}

      <Form.Control
        ref={textareaRef}
        value={inputValue}
        onChange={(e) => onInputChange(e.currentTarget.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? "Type and press enter..." : ""}
        className="tw:flex-1 tw:min-w-1/3 tw:outline-none tw:border-none tw:shadow-none tw:py-1 tw:px-2 tw:resize-none tw:overflow-hidden tw:min-h-1"
        rows={1}
        as="textarea"
      />
    </div>
  )
}