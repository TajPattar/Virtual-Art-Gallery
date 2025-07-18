import React, { useState, useEffect } from 'react';
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { selectCurrentUserId } from '@/features/auth/authslice';
import { useGetUserDetailsByIdQuery, useUpdateUserDetailsMutation } from '@/features/users/usersApi';

interface ProfileTourProps {}

const ProfileTour: React.FC<ProfileTourProps> = () => {
  const [runTour, setRunTour] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const { userId } = useParams();
  const currentUserId = useAppSelector(selectCurrentUserId);
  
  // Get user data to check if tour has been seen
  const { data: userData } = useGetUserDetailsByIdQuery(userId || '');
  const [updateUser] = useUpdateUserDetailsMutation();
  
  // Check if this is the current user's profile and they haven't seen the tour
  const isCurrentUserProfile = currentUserId === userId;
  const shouldAutoStartTour = isCurrentUserProfile && userData && !userData.settings?.hasSeenProfilePageTour;

  // Function to automatically expand navbar
  const expandNavbar = () => {
    const navbarToggler = document.querySelector('.navbar-toggler') as HTMLElement;
    const navbarCollapse = document.querySelector('#responsive-navbar-nav') as HTMLElement;
    
    if (navbarToggler && navbarCollapse && !navbarCollapse.classList.contains('show')) {
      navbarToggler.click();
    }
  };

  // Auto-start tour if user hasn't seen it before
  useEffect(() => {
    if (shouldAutoStartTour) {
      // Expand navbar first, then start tour
      expandNavbar();
      
      // Small delay to ensure elements are rendered
      const timer = setTimeout(() => {
        setRunTour(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [shouldAutoStartTour]);

  const startTour = () => {
    // Expand navbar when manually starting tour
    expandNavbar();
    
    // Small delay to ensure navbar is expanded
    setTimeout(() => {
      setRunTour(true);
    }, 300);
  };

  const onTourEnd = async () => {
    setRunTour(false);
    
    // Mark tour as seen in the backend if this is the current user's profile
    if (isCurrentUserProfile && userData && !userData.settings?.hasSeenProfilePageTour) {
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

  const steps: Step[] = [
    {
        target: '.edit-profile-button',
        content: (
        <div>
            <p>Welcome to your Virtual Art Gallery! This is your profile page. Click here to edit your profile information, including your bio and profile picture.</p>
            <div style={{ marginTop: '12px', textAlign: 'center' }}>
            <button
                onClick={() => {
                setRunTour(false);
                setStepIndex(0);
                onTourEnd();
                }}
                style={{
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '4px',
                fontSize: '12px',
                cursor: 'pointer'
                }}
            >
                Skip Entire Tour
            </button>
            </div>
        </div>
        ),
        placement: 'bottom',
        disableBeacon: true,
    },
    {
      target: 'a[href*="/images"]',
      content: 'View all your uploaded images in the Images tab.',
      placement: 'bottom',
    },
    {
      target: 'a[href*="/galleries"]',
      content: 'Browse and manage your image galleries here.',
      placement: 'bottom',
    },
    {
      target: 'a[href*="/favorite-images"]',
      content: 'See all the images you have liked in this section.',
      placement: 'bottom',
    },
    {
      target: 'a[href*="/favorite-galleries"]',
      content: 'View galleries you have marked as favorites.',
      placement: 'bottom',
    },
    {
      target: 'a[href*="/platform-images"]',
      content: 'Explore images from the platform gallery that you have contributed to.',
      placement: 'bottom',
    },
    {
      target: '.about-tab',
      content: 'Learn more about this user in the About section.',
      placement: 'bottom',
    },
    {
        target: '.NavBar-Platform-Gallery-Button-Within-Dropdown-Menu',
        content: 'View images that have been shared to the platform wide gallery. You can share images by clicking the star icon on any image you upload.',
        placement: 'bottom',
    },
    {
        target: '.NavBar-Search-Button-Within-Dropdown-Menu',
        content: 'Search for images, users, tags, galleries and more.',
        placement: 'bottom',
    },
    {
        target: '.NavBar-Profile-Button-Within-Dropdown-Menu',
        content: 'Manage your profile here.',
        placement: 'bottom',
    },
    {
        target: '.profiletour-question-mark-button',
        content: 'If you need help, just click the question mark icon.',
        placement: 'bottom',
    },
  ];

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, type, index, action } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setStepIndex(0);
      onTourEnd();
    } else if (type === 'step:after') {
      // Handle back button correctly
      if (action === 'prev') {
        setStepIndex(index - 1);
      } else {
        setStepIndex(index + 1);
      }
    }
  };

  // Reset step index when tour starts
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
            onClick={startTour}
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
            }}
            title="Start Profile Tour"
          >
            ?
          </button>
  
          {/* Custom Skip Button - only show when tour is running */}
          {runTour && (
            <button
              onClick={() => {
                setRunTour(false);
                setStepIndex(0);
                onTourEnd();
              }}
              className="btn btn-secondary position-fixed"
              style={{
                top: '70px',
                right: '20px',
                zIndex: 1002,
                fontSize: '12px',
                padding: '4px 8px',
                border: '1px solid white',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
              }}
              title="Skip Tour"
            >
              Skip Tour
            </button>
          )}

          <Joyride
            steps={steps}
            run={runTour}
            continuous={true}
            showProgress={true}
            showSkipButton={true}
            stepIndex={stepIndex}
            callback={handleJoyrideCallback}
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
              buttonSkip: {
                color: '#6c757d',
                fontSize: '14px',
                padding: '8px 16px',
              },
            }}
            locale={{
              back: 'Back',
              close: 'Close',
              last: 'Finish',
              next: 'Next',
              skip: 'Skip Tour',
            }}
          />
        </>
      )}
    </>
  );
};

export default ProfileTour;