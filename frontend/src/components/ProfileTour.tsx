import React, { useState, useEffect } from 'react';
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride';

interface ProfileTourProps {}

const ProfileTour: React.FC<ProfileTourProps> = () => {
  const [runTour, setRunTour] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const startTour = () => {
    setRunTour(true);
  };

  const onTourEnd = () => {
    setRunTour(false);
  };

  const steps: Step[] = [
    {
      target: '.edit-profile-button',
      content: 'Click here to edit your profile information, including your bio and profile picture.',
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
      target: 'a[href*="/about"]',
      content: 'Learn more about this user in the About section.',
      placement: 'bottom',
    },
  ];

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, type, index } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setStepIndex(0);
      onTourEnd();
    } else if (type === 'step:after') {
      setStepIndex(index + 1);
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
      {/* Tour Help Button */}
      <button
        onClick={startTour}
        className="btn btn-primary rounded-circle position-fixed"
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
        }}
        title="Start Profile Tour"
      >
        ?
      </button>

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
  );
};

export default ProfileTour;