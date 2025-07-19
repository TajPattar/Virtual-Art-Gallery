import React from 'react';

interface VisibilityDropdownProps {
  visibility: string;
  setVisibility: React.Dispatch<React.SetStateAction<string>>;
  disabled?: boolean;
}

const VisibilityDropdown: React.FC<VisibilityDropdownProps> = ({ visibility, setVisibility, disabled = false }) => {

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setVisibility(event.target.value);
  };

  return (
    <select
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
    </select>
  );
};

export default VisibilityDropdown;
