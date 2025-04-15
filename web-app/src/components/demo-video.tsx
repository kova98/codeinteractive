'use client';

const DemoVideo = () => {
  return (
    <div className="w-full flex justify-center">
      <video className="w-full h-auto rounded-xl" preload="auto" autoPlay muted playsInline loop>
        <source src="/demo.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

export default DemoVideo;
