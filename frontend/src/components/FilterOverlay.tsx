import { useState, useRef } from 'react'
import Overlay from 'react-bootstrap/Overlay'
import CloseButton from 'react-bootstrap/CloseButton'
import { TagInput } from './TagInput'
import { Button } from 'react-bootstrap'

// https://react-bootstrap.netlify.app/docs/components/overlays/#overlay
export const FilterOverlay = () => {
  const [show, setShow] = useState(false)
  const target = useRef<HTMLButtonElement>(null)

  return (
    <>
      <Button ref={target} onClick={() => setShow(!show)} variant="primary">
        Filter
      </Button>

      <Overlay
        target={target.current}
        show={show}
        placement="bottom-start"
        rootClose
        onHide={() => setShow(false)}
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
            className="tw:bg-white tw:border tw:rounded tw:p-3 tw:shadow-lg tw:w-100"
          >
            <div className="tw:flex tw:justify-between tw:border-b-1 tw:border-opacity tw:border-gray-300 mb-2">
              <div>
                <h5>Filters</h5>
              </div>
              <CloseButton onClick={() => setShow(false)} />
            </div>
            <div>
              <div>
                <h6>Tags</h6>
              </div>
              <TagInput />
            </div>
          </div>
        )}
      </Overlay>
    </>
  )
}