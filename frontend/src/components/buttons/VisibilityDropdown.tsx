import React from 'react';
import { Form, OverlayTrigger, Tooltip } from 'react-bootstrap';

interface VisibilityDropdownProps {
  visibility: string;
  setVisibility: React.Dispatch<React.SetStateAction<string>>;
  disabled?: boolean;
}

const renderVisibilityDropDownTooltip = (props: TooltipProps & RefAttributes<HTMLDivElement>) => {
  const isDisabled = props.disabled;
  <Tooltip id="tooltip" {...props}>
    {isDisabled && <>You can't change the visibility if the gallery still contains private images or you are currently editing in the gallery.</>}
  </Tooltip>
}

const VisibilityDropdown: React.FC<VisibilityDropdownProps> = ({ visibility, setVisibility, disabled = false }) => {

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setVisibility(event.target.value);
  };

  return (
    <div className="tw:w-35 mb-3">
      <label htmlFor="sortby" className="tw:whitespace-nowrap mb-2">Visibility</label>
      <OverlayTrigger
        placement="top"
        overlay={renderVisibilityDropDownTooltip}
      >
        <Form.Select
          id="visibility-dropdown"
          name="visibility-dropdown"
          value={visibility}
          onChange={handleChange}
          className="visibility-dropdown"
          disabled={disabled}
          title={disabled ? "You can't change the visibility if the gallery still contains private images or you are currently editing in the gallery." : ''}
        >
          <option value="Public">Public</option>
          <option value="Private">Private</option>
        </Form.Select>
      </OverlayTrigger>
    </div>
  );
};

export default VisibilityDropdown;
