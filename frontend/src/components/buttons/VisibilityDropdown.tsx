import React from 'react';

interface VisibilityDropdownProps {
  visibility: string;
  setVisibility: React.Dispatch<React.SetStateAction<string>>;
}

const VisibilityDropdown: React.FC<VisibilityDropdownProps> = ({ visibility, setVisibility }) => {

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
    >
      <option value="Public">Public</option>
      <option value="Private">Private</option>
    </select>
  );
};

export default VisibilityDropdown;
