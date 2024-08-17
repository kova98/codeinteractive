'use client';

import { useEffect, useRef } from 'react';

const DemoVideo = () => {
  const videoRef = useRef(null);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      videoElement.play(); // Autoplay the video
    }
  }, []);

  return (
    <div className="w-full flex justify-center z-10 overflow-hidden">
      <div className="relative w-full" style={{ marginRight: '-10px' }}>
        {' '}
        {/* Adjust the margin as needed */}
        <video ref={videoRef} className="w-full h-auto" controls preload="auto" autoPlay muted>
          <source src="/demo.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>
    </div>
  );
};

export default DemoVideo;
