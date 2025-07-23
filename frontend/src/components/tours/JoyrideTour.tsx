import { useAppSelector } from "@/app/hooks";
import { selectCurrentUserId } from "@/features/auth/authslice";
import { useGetUserDetailsByIdQuery, useUpdateUserDetailsMutation } from "@/features/users/usersApi";
import React, { useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride';
import { Tooltip } from "react-tooltip";

export const createStepContent = (mainContent: string) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div style={{ flex: 1, paddingRight: '12px' }}>
        {mainContent}
      </div>
    </div>
  </div>
);

interface JoyrideTourProps {
  helpButtonStyle: React.CSSProperties
  helpButtonTitle: string
  steps: Step[]
  userId: string
  userSettingKey: string
  resetPage: () => void // previously expand function like navbar
  helpButtonClassName: string
  waitForElementClassName: string
}

export const JoyrideTour: React.FunctionComponent<JoyrideTourProps> = ({
  helpButtonStyle,
  helpButtonTitle,
  steps,
  userId,
  userSettingKey,
  resetPage,
  helpButtonClassName,
  waitForElementClassName
}) => {
  const [runTour, setRunTour] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const currentUserId = useAppSelector(selectCurrentUserId);
  const { data: userData, isLoading } = useGetUserDetailsByIdQuery(currentUserId || '');
  const [updateUser] = useUpdateUserDetailsMutation();
  const [isTourLoading, setIsTourLoading] = useState(false)
  const [tourKey, setTourKey] = useState(0)

  const isCurrentUserProfile = currentUserId === userId;

  const hasSeen = userData?.settings?.[userSettingKey as keyof typeof userData.settings] === true
  const shouldAutoStartTour = !isLoading && isCurrentUserProfile && !hasSeen

  const waitForElement = (selector: string, timeout = 1000): Promise<Element | null> => {
    if (!selector || selector.trim() === "") return Promise.resolve(null)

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

  useEffect(() => {
    let isMounted = true

    const startAutoTour = async () => {
      if (shouldAutoStartTour) {
        resetPage();
        await waitForElement(waitForElementClassName);
        if (isMounted) setRunTour(true)
      }
    }

    startAutoTour()
    return () => {
      isMounted = false
    }
  }, [shouldAutoStartTour]);

  useEffect(() => {
    if (runTour) {
      setStepIndex(0);
    }
  }, [runTour]);

  const elementExists = (selector: string): boolean => {
    return document.querySelector(selector) !== null;
  };

  const startTour = async () => {
    resetPage()

    setRunTour(false)

    await new Promise(resolve => setTimeout(resolve, 150))
    await waitForElement(waitForElementClassName);
    setStepIndex(0);
    setTourKey(prev => prev + 1)
    setRunTour(true);
  };

  const onTourEnd = async () => {
    setRunTour(false);

    if (isCurrentUserProfile && userData) {
      try {
        const formData = new FormData();
        formData.append(userSettingKey, 'true');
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
      await onTourEnd()
    } else {
      await startTour()
    }

    setTimeout(() => {
      setIsTourLoading(false)
    }, 500)
  }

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

  if (!isCurrentUserProfile || isLoading) return

  return (
    <>
      <button
        onClick={toggleTour}
        className={`${helpButtonClassName} ${isTourLoading ? 'disabled' : ''}`}
        style={{
          ...helpButtonStyle,
          opacity: isTourLoading ? 0.7 : 1
        }}
        title={isTourLoading ? 'Loading tour...' : helpButtonTitle}
        data-tooltip-id="joyride-help-button-tooltip"
        data-tooltip-content="Start tutoral"
      >
        {isTourLoading ? <Spinner size="sm" /> : '?'}
      </button>
      <Tooltip id="joyride-help-button-tooltip" />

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
          last: 'Finish',
          next: 'Next',
          skip: 'Skip',
        }}
      />
    </>
  );
}