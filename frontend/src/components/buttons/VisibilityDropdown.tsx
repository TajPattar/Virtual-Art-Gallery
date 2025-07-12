import React, { useState } from 'react';

// Hook to handle visibility
function useVisibility(initialVisibility: string) {
  const [visibility, setVisibility] = useState<string>(initialVisibility);

  const handleVisibilityChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setVisibility(event.target.value);
  };

  return {
    visibility,
    handleVisibilityChange,
  };
}

interface VisibilityDropdownProps {
  initialVisibility: string;
  onVisibilityChange: (newVisibility: string) => void;
}

const VisibilityDropdown: React.FC<VisibilityDropdownProps> = ({ initialVisibility, onVisibilityChange }) => {
  const { visibility, handleVisibilityChange } = useVisibility(initialVisibility);


  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    handleVisibilityChange(event);
    onVisibilityChange(event.target.value);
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
