import React, { useState, useEffect } from 'react';
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { selectCurrentUserId } from '@/features/auth/authslice';
import { useGetUserDetailsByIdQuery, useUpdateUserDetailsMutation } from '@/features/users/usersApi';
import { Spinner } from 'react-bootstrap';

interface ProfileTourProps { }

const ProfileTour: React.FC<ProfileTourProps> = () => {
  const [runTour, setRunTour] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const { userId } = useParams();
  const currentUserId = useAppSelector(selectCurrentUserId);
  const { data: userData } = useGetUserDetailsByIdQuery(userId || '');
  const [updateUser] = useUpdateUserDetailsMutation();
  const [isTourLoading, setIsTourLoading] = useState(false)
  const [tourKey, setTourKey] = useState(0)

  const isCurrentUserProfile = currentUserId === userId;
  const shouldAutoStartTour = isCurrentUserProfile && userData && !userData.settings?.hasSeenProfilePageTour;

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

  const elementExists = (selector: string): boolean => {
    return document.querySelector(selector) !== null;
  };

  // Auto-start tour if user hasn't seen it before
  useEffect(() => {
    let isMounted = true

    const startAutoTour = async () => {
      if (shouldAutoStartTour) {
        expandNavbar();
        if (isMounted) setRunTour(true)
      }
    }

    startAutoTour()
    return () => {
      isMounted = false
    }
  }, [shouldAutoStartTour]);

  // Manually start tour by clicking the question mark icon.
  const startTour = async () => {
    expandNavbar();

    setRunTour(false)

    await new Promise(resolve => setTimeout(resolve, 150))
    setStepIndex(0);
    setTourKey(prev => prev + 1)
    setRunTour(true);
  };

  const onTourEnd = async () => {
    setRunTour(false);

    // Mark tour as seen in the backend once tour has ended
    if (isCurrentUserProfile && userData) { // previously: && !userData.settings?.hasSeenProfilePageTour (both current and previous work)
      try {
        const formData = new FormData();
        formData.append('hasSeenProfilePageTour', 'true');
        await updateUser({
          userId: userId!,
          changes: formData
        }).unwrap();
      } catch (error) {
        console.error('Failed to update tour seen status:', error);
      }
    }
  };

  const toggleTour = async () => {
    if (isTourLoading) {
      return
    }

    setIsTourLoading(true)

    if (runTour) {
      setRunTour(false)
      setStepIndex(0)
      onTourEnd()
    } else {
      await startTour()
    }

    setTimeout(() => {
      setIsTourLoading(false)
    }, 500)
  }

  const createStepContent = (mainContent: string) => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, paddingRight: '12px' }}>
          {mainContent}
        </div>
      </div>
    </div>
  );

  const steps: Step[] = [
    {
      target: 'body',
      content: createStepContent('Welcome to your Virtual Art Gallery! Explore the many features of your profile page through this tour.'),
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
    },
    {
      target: '.galleries-tab',
      content: createStepContent('Browse and manage your image galleries here.'),
      placement: 'bottom',
      disableBeacon: true,
    },
    {
      target: '.liked-images-tab',
      content: createStepContent('See all the images you have liked in this section.'),
      placement: 'bottom',
      disableBeacon: true,
    },
    {
      target: '.liked-galleries-tab',
      content: createStepContent('View galleries you have marked as favorites.'),
      placement: 'bottom',
      disableBeacon: true,
    },
    {
      target: '.platform-gallery-images-tab',
      content: createStepContent('Explore images you\'ve shrared to the platform gallery.'),
      placement: 'bottom',
      disableBeacon: true,
    },
    {
      target: '.about-tab',
      content: createStepContent('Your bio can be found in the About section.'),
      placement: 'bottom',
      disableBeacon: true,
    },
    {
      target: '.profiletour-question-mark-button',
      content: createStepContent('If you need help, just click the question mark icon.'),
      placement: 'bottom',
      disableBeacon: true,
    },
  ];

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, type, index, action } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setStepIndex(0);
      onTourEnd();
    } else if (type === 'step:before') {
      const currentStep = steps[index];

      if (currentStep && !elementExists(currentStep.target as string)) {
        setTimeout(() => {
          setStepIndex(index + 1);
        }, 100);
        return;
      }

      setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 100);
    } else if (type === 'step:after') {
      if (action === 'prev') {
        setStepIndex(Math.max(0, index - 1));
      } else {
        setStepIndex(index + 1);
      }
    }
  };

  useEffect(() => {
    if (runTour) {
      setStepIndex(0);
    }
  }, [runTour]);

  return (
    <>
      {/* Only show tour button if user data is loaded AND it's the current user's profile */}
      {userData && isCurrentUserProfile && (
        <>
          {/* Tour Help Button */}
          <button
            onClick={toggleTour}
            className="btn btn-primary rounded-circle position-fixed profiletour-question-mark-button"
            style={{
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
              opacity: isTourLoading ? 0.7 : 1
            }}
            title={isTourLoading ? "Loading tour..." : "Start Gallery Editing Tour"}
          >
            {isTourLoading ? <Spinner size="sm" /> : "?"}
          </button>

          <Joyride
            key={tourKey}
            hideCloseButton
            steps={steps}
            run={runTour}
            continuous={true}
            showProgress={true}
            showSkipButton={true}
            stepIndex={stepIndex}
            callback={handleJoyrideCallback}
            disableScrolling={false}
            scrollToFirstStep={true}
            scrollOffset={20}
            // next two line prevent the user from being able to click outside of the tour:
            disableOverlay={false}
            disableOverlayClose={true}
            styles={{
              options: {
                primaryColor: '#007bff',
                textColor: '#333',
                backgroundColor: '#fff',
                overlayColor: 'rgba(0, 0, 0, 0.5)',
                arrowColor: '#fff',
                zIndex: 1000,
              },
              tooltip: {
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              },
              tooltipContent: {
                padding: '12px 16px',
              },
              buttonNext: {
                backgroundColor: '#007bff',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '14px',
                padding: '8px 16px',
              },
              buttonBack: {
                color: '#007bff',
                fontSize: '14px',
                padding: '8px 16px',
              },
              //   buttonSkip: {
              //     color: '#6c757d',
              //     fontSize: '14px',
              //     padding: '8px 16px',
              //   },
            }}
            locale={{
              back: 'Back',
              close: 'Close',
              last: 'Finish',
              next: 'Next',
              //   skip: 'Skip',
            }}
          />
        </>
      )}
    </>
  );
};

export default ProfileTour;