import React from 'react';
import { Step, Placement } from 'react-joyride';
import { createStepContent, JoyrideTour } from './JoyrideTour';

const steps: Step[] = [
  {
    target: 'body',
    content: createStepContent('Welcome to Gallery Editing Mode! This tour will show you how to customize and manage your gallery using the side panel tools.'),
    placement: 'center' as Placement,
    disableBeacon: true,
    showSkipButton: false
  },
  {
    target: '.gallery-map-canvas',
    content: createStepContent('This is the gallery map canvas, where you can position, scale and rotate images.\nTip: press and hold SHIFT to keep an image\'s ratio while scaling!'),
    placement: 'center' as Placement,
    disableBeacon: true,
  },
  {
    target: '.tour-image-tab',
    content: createStepContent('The Image tab shows details about the currently selected image. Click on any image in your gallery to view and edit its properties here.'),
    placement: 'right' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.tour-image-effects-tab',
    content: createStepContent('Use the Image Effects tab to apply visual filters and effects to your selected image.'),
    placement: 'right' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.tour-gallery-tab',
    content: createStepContent('The Gallery tab contains settings for your entire gallery, including its name, description, and visibility options.'),
    placement: 'right' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.tour-background-tab',
    content: createStepContent('Customize your gallery\'s background here. You can change colors, add background images, adjust lighting, and enable visual effects like stars.'),
    placement: 'right' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.tour-transform-settings-tab',
    content: createStepContent('Use this tab to preserve an image\'s aspect ratio while scaling to ensure the image maintains its original proportions instead of needing to hold SHIFT.'),
    placement: 'right' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.tour-add-images-tab',
    content: createStepContent('Use this tab to add new images to your gallery. Drag and drop images onto your gallery'),
    placement: 'right' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.tour-position-images-tab',
    content: createStepContent('The Position Images tab provides AI and machine learning powered tools to automatically arrange your images using themes or image-mapped clustering.'),
    placement: 'right' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.gallery-map-back-to-top-button',
    content: createStepContent('Click the back to top button to quickly go back to the top of any side panel page.'),
    placement: 'right' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.tour-close-button',
    content: createStepContent('Click the x button anytime to close the side panel and return to your gallery view.'),
    placement: 'right' as Placement,
    disableBeacon: true,
    spotlightClicks: false
  },
  {
    target: '.save-and-exit-button',
    content: createStepContent('Be sure to save your changes before exiting!'),
    placement: 'left' as Placement,
    disableBeacon: true,
    spotlightClicks: false
  },
  {
    target: '.btn:has(.bi-gear)',
    content: createStepContent('You can always reopen the side panel by clicking the settings gear icon.'),
    placement: 'left' as Placement,
    disableBeacon: true,
    spotlightClicks: false,
  },
  {
    target: '.add-images-shortcut-button',
    content: createStepContent('This button directly takes you to the Add Images tab in the side panel.'),
    placement: 'left' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.filter-button',
    content: createStepContent('This button opens the filter panel to narrow down which images are visible on your gallery map.'),
    placement: 'left' as Placement,
    disableBeacon: true,
  },
  {
    target: '.screenshot-button',
    content: createStepContent('This button takes a screenshot of the current view of the gallery map and downloads it as a PNG image.'),
    placement: 'left' as Placement,
    disableBeacon: true,
  },
  {
    target: '.randomImage-button',
    content: createStepContent('This button brings you to a random image in the gallery. Useful if you want to find something new, or you\'re lost!'),
    placement: 'left' as Placement,
    disableBeacon: true,
  },
  {
    target: '.gallery-map-interface-zoom-in-re-center-zoom-out-buttons',
    content: createStepContent('You can use these buttons to zoom in, zoom out, and re-center.'),
    placement: 'left' as Placement,
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.gallery-edit-tour-help-button',
    content: createStepContent('If you need help, just click the question mark icon. Happy editing!'),
    placement: 'left' as Placement,
    disableBeacon: true,
  },
];

interface GalleryEditTourProps {
  userId: string | null;
  isEditing: boolean;
  visible: boolean;
}

const GalleryEditTour: React.FC<GalleryEditTourProps> = ({
  userId,
  isEditing,
  visible,
}) => {
  if (!isEditing) return null
  if (!userId) return "UserId does not exist"

  const expandSidePanel = () => {
    const settingsButton = document.querySelector('.btn:has(.bi-gear)') as HTMLElement;

    if (settingsButton && !visible) {
      settingsButton.click();
    }
  };

  return (
    <JoyrideTour
      helpButtonStyle={{
        top: '80px',
        right: '20px',
        width: '40px',
        height: '40px',
        zIndex: 1001,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0',
        fontSize: '18px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        border: '2px solid white',
      }}
      helpButtonTitle="Start Gallery Editing Tour"
      steps={steps}
      userId={userId}
      userSettingKey="hasSeenGalleryEditTour"
      resetPage={expandSidePanel}
      helpButtonClassName="btn btn-primary rounded-circle position-fixed gallery-edit-tour-help-button"
      waitForElementClassName=".sidenav, .nav-tabs, .sidebar"
    />
  )
};

export default GalleryEditTour;