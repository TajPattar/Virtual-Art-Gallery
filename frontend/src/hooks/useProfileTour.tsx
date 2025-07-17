import { useEffect } from 'react';
import introJs from 'intro.js';
import 'intro.js/introjs.css';

export const useProfileTour = (isProfileOwner: boolean) => {
  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenProfileTour');

    if (!hasSeenTour && isProfileOwner) {
      const interval = setInterval(() => {
        const editBtn = document.querySelector('.edit-profile-button');
        // const imagesSection = document.querySelector('.all-images-section');
        // const uploadBtn = document.querySelector('.upload-button');

        console.log({
          editBtn: !!editBtn,
          // imagesSection: !!imagesSection,
          // uploadBtn: !!uploadBtn
        });

        if (editBtn) {
          const intro = introJs();
          intro.setOptions({
            steps: [
              {
                element: '.edit-profile-button',
                intro: 'You can edit your profile here.',
              },
              // {
              //   element: '.all-images-section',
              //   intro: 'All images you upload are listed here.',
              // },
              // {
              //   element: '.upload-button',
              //   intro: 'Click here to upload new images.',
              // },
            ],
            showProgress: true,
            showStepNumbers: false,
          });

          intro.start();
          localStorage.setItem('hasSeenProfileTour', 'true');
          clearInterval(interval);
        }
      }, 300); // check every 300ms until elements are present

      // Clear interval after 10 seconds just in case
      setTimeout(() => clearInterval(interval), 10000);
    }
  }, [isProfileOwner]);
};
