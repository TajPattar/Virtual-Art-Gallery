import React, { useState, useEffect, useRef } from 'react';
import Joyride, { CallBackProps, STATUS, Step, Placement } from 'react-joyride';
import { useAppSelector } from '@/app/hooks';
import { selectCurrentUserId } from '@/features/auth/authslice';
import { useGetUserDetailsByIdQuery, useUpdateUserDetailsMutation } from '@/features/users/usersApi';
import { Spinner } from 'react-bootstrap';

interface GalleryEditTourProps {
  currentUser: string | null;
  isEditing: boolean;
  visible: boolean;
  onOpenSidePanel: () => void;
}

// TODO: refactor, similar to profile tour

const GalleryEditTour: React.FC<GalleryEditTourProps> = ({
  currentUser,
  isEditing,
  visible,
  onOpenSidePanel
}) => {
  const [runTour, setRunTour] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const currentUserId = useAppSelector(selectCurrentUserId);
  const { data: userData } = useGetUserDetailsByIdQuery(currentUserId || '');
  const [updateUser] = useUpdateUserDetailsMutation();
  const [isTourLoading, setIsTourLoading] = useState(false)
  const [tourKey, setTourKey] = useState(0)

  const shouldAutoStartTour = isEditing && currentUserId === currentUser && userData && !userData.settings?.hasSeenGalleryEditTour;

  const expandSidePanel = () => {
    const settingsButton = document.querySelector('.btn:has(.bi-gear)') as HTMLElement;

    if (settingsButton && !visible) {
      settingsButton.click();
    }
  };

  const elementExists = (selector: string): boolean => {
    return document.querySelector(selector) !== null;
  };

  const waitForElement = (selector: string, timeout = 3000): Promise<Element | null> => {
    return new Promise((resolve) => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
        return;
      }

      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector);
        if (element) {
          observer.disconnect();
          resolve(element);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      setTimeout(() => {
        observer.disconnect();
        resolve(null);
      }, timeout);
    });
  };

  // Auto-start tour if user hasn't seen it before and is in editing mode
  useEffect(() => {
    let isMounted = true

    const startAutoTour = async () => {
      if (shouldAutoStartTour) {
        expandSidePanel();
        await waitForElement('.sidenav, .nav-tabs, .sidebar', 1000);
        if (isMounted) setRunTour(true)
      }
    }

    startAutoTour()
    return () => {
      isMounted = false
    }
  }, [shouldAutoStartTour]);

  // Manually start tour by clicking the help button
  const startTour = async () => {
    expandSidePanel();
    setRunTour(false)

    await new Promise(resolve => setTimeout(resolve, 150))
    await waitForElement('.sidenav, .nav-tabs, .sidebar', 1000);
    setStepIndex(0);
    setTourKey(prev => prev + 1)
    setRunTour(true);
  };

  const onTourEnd = async () => {
    setRunTour(false);

    // Mark tour as seen in the backend once tour has ended
    if (currentUserId === currentUser && userData) {
      try {
        const formData = new FormData();
        formData.append('hasSeenGalleryEditTour', 'true');
        await updateUser({
          userId: currentUserId!,
          changes: formData
        }).unwrap();
      } catch (error) {
        console.error('Failed to update gallery edit tour seen status:', error);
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

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, type, index, action } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setStepIndex(0);
      onTourEnd();
    } else if (type === 'step:before') {
      // Check if target exists before proceeding
      const currentStep = steps[index];

      if (currentStep && !elementExists(currentStep.target as string)) {
        // Skip to next step if target doesn't exist
        setTimeout(() => {
          setStepIndex(index + 1);
        }, 100);
        return;
      }

      // Add a small delay before each step to ensure elements are positioned correctly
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

  // Reset step index when tour starts
  useEffect(() => {
    if (runTour) {
      setStepIndex(0);
    }
  }, [runTour]);

  // Don't render if not in editing mode
  if (!isEditing) {
    return null;
  }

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
    },
    {
      target: '.tour-image-effects-tab',
      content: createStepContent('Use the Image Effects tab to apply visual filters and effects to your selected image.'),
      placement: 'right' as Placement,
      disableBeacon: true,
    },
    {
      target: '.tour-gallery-tab',
      content: createStepContent('The Gallery tab contains settings for your entire gallery, including its name, description, and visibility options.'),
      placement: 'right' as Placement,
      disableBeacon: true,
    },
    {
      target: '.tour-background-tab',
      content: createStepContent('Customize your gallery\'s background here. You can change colors, add background images, adjust lighting, and enable visual effects like stars.'),
      placement: 'right' as Placement,
      disableBeacon: true,
    },
    {
      target: '.tour-add-images-tab',
      content: createStepContent('Use this tab to add new images to your gallery. Drag and drop images onto your gallery'),
      placement: 'right' as Placement,
      disableBeacon: true,
    },
    {
      target: '.tour-position-images-tab',
      content: createStepContent('The Position Images tab provides AI and machine learning powered tools to automatically arrange your images using themes or image-mapped clustering.'),
      placement: 'right' as Placement,
      disableBeacon: true,
    },
    {
      target: '.tour-close-button',
      content: createStepContent('Click the x button anytime to close the side panel and return to your gallery view.'),
      placement: 'left' as Placement,
      disableBeacon: true,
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
    },
    {
      target: '.add-images-shortcut-button',
      content: createStepContent('This button directly takes you to the Add Images tab in the side panel.'),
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
    },
    {
      target: '.gallery-edit-tour-help-button',
      content: createStepContent('If you need help, just click the question mark icon. Happy editing!'),
      placement: 'left' as Placement,
      disableBeacon: true,
    },
  ];

  return (
    <>
      {/* Tour Help Button - only show if user has permission to edit */}
      {currentUserId === currentUser && (
        <>
          <button
            onClick={toggleTour}
            className={`btn btn-primary rounded-circle position-fixed gallery-edit-tour-help-button ${isTourLoading ? 'disabled' : ''}`}
            style={{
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
            disableScrollParentFix={true}
            // next two line prevent the user from being able to click outside of the tour:
            disableOverlay={false}
            disableOverlayClose={true}
            spotlightClicks={true}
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
                maxWidth: '400px',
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
            }}
            locale={{
              back: 'Back',
              close: 'Close',
              last: 'Finish Tour',
              next: 'Next',
              skip: 'Skip Tour',
            }}
          />
        </>
      )}
    </>
  );
};

export default GalleryEditTour;