import Joyride from 'react-joyride';
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAppSelector } from '@/app/hooks';
import { selectCurrentUserId, selectAuthToken } from '@/features/auth/authslice';
import axios from 'axios';

const steps = [
  {
    target: '.edit-profile-button',
    content: 'This is your edit profile button!',
  },
  {
    target: '.my-other-step',
    content: 'This shows your favorite images!',
  },
];

export const JoyrideWrapper = () => {
  const location = useLocation();
  const userId = useAppSelector(selectCurrentUserId);
  const token = useAppSelector(selectAuthToken);
  const [runTour, setRunTour] = useState(false);

  const isOnUserImages = location.pathname === `/users/${userId}/images`;

  useEffect(() => {
    const checkTourStatus = async () => {
      if (!isOnUserImages || !userId || !token) return;

      try {
        const response = await axios.get(`/api/users/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.data?.hasSeenTour) {
          setRunTour(false);
        } else {
          setRunTour(true);

          // Mark as seen
          await axios.patch(`/api/users/${userId}`, {
            hasSeenTour: true
          }, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
        }
      } catch (error) {
        console.error('Failed to fetch or update tour status:', error);
      }
    };

    checkTourStatus();
  }, [isOnUserImages, userId, token]);

  if (!runTour) return null;

  return (
    <Joyride
      steps={steps}
      run={runTour}
      continuous
      showProgress
      showSkipButton
      styles={{
        options: {
          primaryColor: '#0d6efd',
        },
      }}
    />
  );
};