import React, { useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { FaCamera, FaRedo, FaUpload } from 'react-icons/fa';

const videoConstraints = {
  width: 640,
  height: 480,
  facingMode: 'user',
};

const CameraCapture = ({ disabled = false, onCapture, isSubmitting = false }) => {
  const webcamRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const handleCapture = () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) {
      return;
    }

    setPreview(imageSrc);
  };

  const handleRetake = () => {
    setPreview(null);
  };

  const handleSubmit = () => {
    if (!preview || disabled || isSubmitting) {
      return;
    }

    onCapture(preview);
  };

  return (
    <div className="card space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-text">Camera Attendance</h3>
        <p className="mt-1 text-sm text-text-muted">Capture a face snapshot and submit it with the attendance record.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card-alt">
        {preview ? (
          <img src={preview} alt="Attendance preview" className="h-64 w-full object-cover" />
        ) : (
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
            className="h-64 w-full object-cover"
          />
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {!preview ? (
          <button type="button" onClick={handleCapture} className="btn-primary gap-2" disabled={disabled}>
            <FaCamera className="h-4 w-4" />
            Capture
          </button>
        ) : (
          <>
            <button type="button" onClick={handleRetake} className="btn-outline gap-2" disabled={isSubmitting}>
              <FaRedo className="h-4 w-4" />
              Retake
            </button>
            <button type="button" onClick={handleSubmit} className="btn-secondary gap-2" disabled={disabled || isSubmitting}>
              <FaUpload className="h-4 w-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Camera Attendance'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default CameraCapture;
