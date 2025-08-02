import React from 'react';
import { Step } from 'react-joyride';
import { useParams } from 'react-router-dom';
import { createStepContent, JoyrideTour } from './JoyrideTour';

const steps: Step[] = [
  {
    target: 'body',
    content: createStepContent(
      <>
        <p>Welcome to your Virtual Art Gallery!</p>
        <p>Create, Curate, and Share Stunning Virtual Art Galleries.</p>
        <p>Upload your images, organize them with AI, and show them off to the world.</p>
        <p>Explore the many features of your profile page through this tour.</p>
      </>
    ),
    placement: 'center',
    disableBeacon: true,
    showSkipButton: false
  },
  {
    target: '.NavBar-Virtual-Art-Gallery-Button',
    content: createStepContent('View images that have been shared to the platform wide gallery. You can share images by clicking the star icon on any image you upload.'),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '.NavBar-Platform-Wide-Gallery-Button-Within-Dropdown-Menu',
    content: createStepContent("Check out shared images from everyone. Our machine learning algorithm updates the layout every 10 minutes to keep things fresh."),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '.NavBar-My-Galleries-Button-Within-Dropdown-Menu',
    content: createStepContent('You can also quickly access your image galleries here.'),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '.NavBar-Upload-Images-Button-Within-Dropdown-Menu',
    content: createStepContent('Click here to upload new images to your account. This will allow you to add images to your galleries.'),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '.NavBar-Search-Button-Within-Dropdown-Menu',
    content: createStepContent('Search for images, users, tags, galleries and more.'),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '.NavBar-Profile-Button-Within-Dropdown-Menu',
    content: createStepContent('Manage your profile here.'),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '.edit-profile-button',
    content: createStepContent('Click here to edit your profile information, including your bio and profile picture.'),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '.images-tab',
    content: createStepContent('View all your uploaded images in the Images tab.'),
    placement: 'bottom',
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.galleries-tab',
    content: createStepContent('Browse and manage your image galleries here.'),
    placement: 'bottom',
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.liked-images-tab',
    content: createStepContent('See all the images you have liked in this section.'),
    placement: 'bottom',
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.liked-galleries-tab',
    content: createStepContent('View galleries you have marked as favorites.'),
    placement: 'bottom',
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.platform-gallery-images-tab',
    content: createStepContent('Explore images you\'ve shrared to the platform gallery.'),
    placement: 'bottom',
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.about-tab',
    content: createStepContent('Your bio can be found in the About section.'),
    placement: 'bottom',
    disableBeacon: true,
    spotlightClicks: true
  },
  {
    target: '.profiletour-question-mark-button',
    content: createStepContent('If you need help, just click the question mark icon.'),
    placement: 'bottom',
    disableBeacon: true,
  },
];

interface ProfileTourProps { }

const ProfileTour: React.FC<ProfileTourProps> = () => {
  const { userId } = useParams();
  if (!userId) return "UserId does not exist"

  const expandNavbar = () => {
    const navbarToggler = document.querySelector('.navbar-toggler') as HTMLElement;
    const navbarCollapse = document.querySelector('#responsive-navbar-nav') as HTMLElement;

    if (navbarToggler && navbarCollapse && !navbarCollapse.classList.contains('show')) {
      navbarToggler.click();
    }

    const editButton = document.querySelector(".edit-profile-button") as HTMLElement
    if (!editButton) {
      const editCancelButton = document.querySelector(".tour-profile-edit-cancel") as HTMLElement
      editCancelButton.click()
    }
  };

  return (
    <JoyrideTour
      helpButtonStyle={{
        top: '20px',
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
      helpButtonTitle="Start Profile Editing Tour"
      steps={steps}
      userId={userId}
      userSettingKey="hasSeenProfilePageTour"
      resetPage={expandNavbar}
      helpButtonClassName="btn btn-primary rounded-circle position-fixed profiletour-question-mark-button"
      waitForElementClassName=""
    />
  );
};

export default ProfileTour;