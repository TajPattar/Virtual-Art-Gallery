import React, { useState, useEffect } from 'react';
import Joyride, { CallBackProps, STATUS, Step, Placement } from 'react-joyride';
import { useAppSelector } from '@/app/hooks';
import { selectCurrentUserId } from '@/features/auth/authslice';
import { useGetUserDetailsByIdQuery, useUpdateUserDetailsMutation } from '@/features/users/usersApi';

interface GalleryEditTourProps {
  currentUser: string | null;
  isEditing: boolean;
  visible: boolean;
  onOpenSidePanel: () => void;
}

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
    if (shouldAutoStartTour) {
      expandSidePanel();

      // Wait for side panel to be fully rendered
      const timer = setTimeout(async () => {
        // Wait for the first tab element to exist before starting tour
        await waitForElement('.sidenav, .nav-tabs, .sidebar');
        setRunTour(true);
      }, 1);
      return () => clearTimeout(timer);
    }
  }, [shouldAutoStartTour]);

  // Manually start tour by clicking the help button
  const startTour = async () => {
    expandSidePanel();

    setTimeout(async () => {
      await waitForElement('.sidenav, .nav-tabs, .sidebar');
      setStepIndex(0);
      setRunTour(true);
    }, 1);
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

  const createStepContent = (mainContent: string) => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, paddingRight: '12px' }}>
          {mainContent}
        </div>
      </div>
    </div>
  );

  const getSteps = (): Step[] => {
    // // Use the new data-tour attributes and class names for reliable targeting
    // const tabSelectors = {
    //   image: [
    //     '.tour-image-tab',
    //     '[data-tour="image-tab"]',
    //     '.sidenav .nav-link[eventkey="Image"]'
    //   ],
    //   imageEffects: [
    //     '.tour-image-effects-tab',
    //     '[data-tour="image-effects-tab"]',
    //     '.sidenav .nav-link[eventkey="Image Effects"]'
    //   ],
    //   gallery: [
    //     '.tour-gallery-tab',
    //     '[data-tour="gallery-tab"]',
    //     '.sidenav .nav-link[eventkey="Gallery"]'
    //   ],
    //   background: [
    //     '.tour-background-tab',
    //     '[data-tour="background-tab"]',
    //     '.sidenav .nav-link[eventkey="Background"]'
    //   ],
    //   addImages: [
    //     '.tour-add-images-tab',
    //     '[data-tour="add-images-tab"]',
    //     '.sidenav .nav-link[eventkey="Add Images"]'
    //   ],
    //   positionImages: [
    //     '.tour-position-images-tab',
    //     '[data-tour="position-images-tab"]',
    //     '.sidenav .nav-link[eventkey="Position Images"]'
    //   ]
    // };

    // const closeButtonSelectors = [
    //   '.tour-close-button',
    //   '[data-tour="close-button"]',
    //   '.sidenav .btn-danger'
    // ];

    // // Function to find the first existing selector
    // const findWorkingSelector = (selectors: string[]): string => {
    //   for (const selector of selectors) {
    //     if (elementExists(selector)) {
    //       return selector;
    //     }
    //   }
    //   return selectors[0]; // Return first as fallback
    // };

    return [
      {
        target: 'body',
        content: createStepContent('Welcome to Gallery Editing Mode! This tour will show you how to customize and manage your gallery using the side panel tools.'),
        placement: 'center' as Placement,
        disableBeacon: true,
        showSkipButton: false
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
        content: createStepContent('The Position Images tab provides AI and machine learning powered tools to automatically arrange your images using themes or color-based clustering.'),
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
        content: createStepContent('Be sure to save your changes before exiting.'),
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
        content: createStepContent('This button directly takes you to the Add images page in the side panel.'),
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
  };

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, type, index, action } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setStepIndex(0);
      onTourEnd();
    } else if (type === 'step:before') {
      // Check if target exists before proceeding
      const steps = getSteps();
      const currentStep = steps[index];

      if (currentStep && !elementExists(currentStep.target as string)) {
        console.warn(`Target not found for step ${index}: ${currentStep.target}`);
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

  return (
    <>
      {/* Tour Help Button - only show if user has permission to edit */}
      {currentUserId === currentUser && (
        <>
          <button
            onClick={startTour}
            className="btn btn-primary rounded-circle position-fixed gallery-edit-tour-help-button"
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
            }}
            title="Start Gallery Editing Tour"
          >
            ?
          </button>

          <Joyride
            hideCloseButton
            steps={getSteps()}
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