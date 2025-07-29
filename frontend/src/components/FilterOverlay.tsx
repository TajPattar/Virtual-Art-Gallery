import { useState, useRef, useEffect } from 'react'
import Overlay from 'react-bootstrap/Overlay'
import CloseButton from 'react-bootstrap/CloseButton'
import { TagInput } from './TagInput'
import { Button } from 'react-bootstrap'

interface FilterOverlayProps {
  target: HTMLElement | null
  open: boolean
  onClose: () => void
}

// https://react-bootstrap.netlify.app/docs/components/overlays/#overlay
export const FilterOverlay: React.FC<FilterOverlayProps> = ({ target, open, onClose }) => {
  const [tags, setTags] = useState<string[]>([])
  const [tagInputvalue, setTagInputValue] = useState("")

  const addTag = () => {
    const trimmed = tagInputvalue.trim()
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed])
      setTagInputValue("")
    }
  }

  const removeTag = (index: number) => {
    setTags(tags.filter((tag, tagIndex) => tagIndex !== index))
  }

  const clearTags = () => {
    setTags([])
  }

  return (
    <Overlay
      target={target}
      show={open}
      placement="bottom"
      onHide={onClose}
      popperConfig={{
        // https://github.com/react-bootstrap/react-bootstrap/issues/5578
        // https://getbootstrap.com/docs/5.0/components/popovers/
        // https://popper.js.org/docs/v2/modifiers/offset/
        modifiers: [
          {
            name: "offset",
            options: {
              offset: [-170, 15],
            },
          }
        ],
      }}
    >
      {({
        placement: _placement,
        arrowProps: _arrowProps,
        show: _show,
        popper: _popper,
        hasDoneInitialMeasure: _hasDoneInitialMeasure,
        ...props
      }) => (
        <div
          {...props}
          className={`tw:bg-white tw:border tw:rounded tw:p-3 tw:shadow-lg tw:w-100 tw:absolute ${_hasDoneInitialMeasure ? "tw:visible" : "tw:invisible"}`}
        >
          <div className="tw:flex tw:justify-between tw:border-b-1 tw:border-opacity tw:border-gray-300 mb-2">
            <div>
              <h5>Filters</h5>
            </div>
            <CloseButton onClick={onClose} />
          </div>
          <div className="tw:space-y-1">
            <div className="tw:flex tw:items-center">
              <h6 className="tw:m-0 tw:mr-2">Tags</h6>
              <span>
                <Button size="sm" className="tw:py-0 tw:px-1" variant="outline-danger" onClick={clearTags}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-trash" viewBox="0 0 16 16">
                    <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z" />
                    <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z" />
                  </svg>
                </Button>
              </span>
            </div>
            <TagInput
              tags={tags}
              inputValue={tagInputvalue}
              onInputChange={setTagInputValue}
              onAddTag={addTag}
              onRemoveTag={removeTag}
            />
          </div>
        </div>
      )}
    </Overlay>
  )
}