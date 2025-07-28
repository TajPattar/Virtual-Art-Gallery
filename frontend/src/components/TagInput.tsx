import React, { useState } from "react"

interface TagInputProps {
  initialTags?: string[]
}

export const TagInput: React.FC<TagInputProps> = ({ initialTags = [] }) => {
  const [tags, setTags] = useState<string[]>(initialTags)
  const [inputValue, setInputValue] = useState("")

  const addTag = (tag: string) => {
    const trimmed = tag.trim()
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed])
      setInputValue("")
    }
  }

  const handleKeyDown = (event: any) => {
    if (event.key === "Enter") {
      event.preventDefault()
      if (inputValue.trim() !== "") {
        addTag(inputValue)
      }
    } else if (event.key === "Backspace" && inputValue === "" && tags.length) {
      event.preventDefault()
      const lastTag = tags[tags.length - 1]
      setInputValue(lastTag)
      setTags(tags.slice(0, -1))
    }
  }

  return (
    <div>
    </div>
  )
}