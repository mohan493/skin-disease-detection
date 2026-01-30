import React, { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import { Upload, X, CheckCircle, AlertTriangle, Activity, Camera, Image, RotateCcw } from 'lucide-react';

const Prediction = () => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [inputMode, setInputMode] = useState('upload'); // 'upload' or 'camera'
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState(null);
    const [isCapturing, setIsCapturing] = useState(false);

    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const canvasRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
            setResult(null);
            setError(null);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const selectedFile = e.dataTransfer.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
        }
    };

    // Camera functions
    const [useFrontCamera, setUseFrontCamera] = useState(false);

    const startCamera = useCallback(async () => {
        setCameraError(null);
        try {
            // Try with preferred facing mode first
            let stream;
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: useFrontCamera ? 'user' : 'environment',
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    }
                });
            } catch (facingErr) {
                // Fallback: try without facingMode constraint (for desktops/older devices)
                console.log('FacingMode not supported, using default camera');
                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    }
                });
            }

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
                setIsCameraActive(true);
            }
        } catch (err) {
            console.error('Camera error:', err);
            if (err.name === 'NotAllowedError') {
                setCameraError('Camera access denied. Please allow camera access in your browser settings.');
            } else if (err.name === 'NotFoundError') {
                setCameraError('No camera found on this device.');
            } else if (err.name === 'NotReadableError') {
                setCameraError('Camera is in use by another application.');
            } else {
                setCameraError(`Camera error: ${err.message}`);
            }
        }
    }, [useFrontCamera]);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setIsCameraActive(false);
    }, []);

    const capturePhoto = useCallback(() => {
        if (!videoRef.current || !canvasRef.current) {
            console.error('Video or canvas ref not available');
            setCameraError('Camera not ready. Please try again.');
            return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;

        // Check if video is actually playing and has dimensions
        if (video.videoWidth === 0 || video.videoHeight === 0) {
            console.error('Video dimensions not available');
            setCameraError('Camera not ready. Please wait a moment and try again.');
            return;
        }

        try {
            // Show capturing state and flash effect
            setIsCapturing(true);
            setCameraError(null);

            // Set canvas dimensions to match video
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Draw the current video frame to canvas
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Convert canvas to blob
            canvas.toBlob((blob) => {
                setIsCapturing(false);
                if (blob) {
                    const capturedFile = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
                    setFile(capturedFile);
                    setPreview(URL.createObjectURL(blob));
                    stopCamera();
                    console.log('Photo captured successfully!', capturedFile);
                } else {
                    console.error('Failed to create blob from canvas');
                    setCameraError('Failed to capture photo. Please try again.');
                }
            }, 'image/jpeg', 0.95);
        } catch (err) {
            setIsCapturing(false);
            console.error('Error capturing photo:', err);
            setCameraError(`Capture error: ${err.message}`);
        }
    }, [stopCamera]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return;

        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('image', file);
        formData.append('patientName', 'Self Check');

        try {
            const response = await axios.post('/predict', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setResult(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to analyze image. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setFile(null);
        setPreview(null);
        setResult(null);
        setError(null);
        stopCamera();
    };

    // Cleanup camera on unmount or mode change
    React.useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    return (
        <div className="max-w-4xl mx-auto px-4 py-10 animate-fade-in">
            <div className="text-center mb-10">
                <h1 className="text-3xl font-bold text-slate-900">Skin Analysis</h1>
                <p className="mt-2 text-slate-600">Capture or upload an image for instant AI evaluation.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                {/* Input Section */}
                <div className="space-y-6">
                    {/* Mode Toggle */}
                    <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
                        <button
                            onClick={() => { setInputMode('upload'); stopCamera(); }}
                            className={`flex-1 py-2 px-4 rounded-md font-medium text-sm transition-all flex items-center justify-center ${inputMode === 'upload'
                                ? 'bg-white shadow text-primary-600'
                                : 'text-slate-600 hover:text-slate-800'
                                }`}
                        >
                            <Image className="w-4 h-4 mr-2" />
                            Upload
                        </button>
                        <button
                            onClick={() => { setInputMode('camera'); }}
                            className={`flex-1 py-2 px-4 rounded-md font-medium text-sm transition-all flex items-center justify-center ${inputMode === 'camera'
                                ? 'bg-white shadow text-primary-600'
                                : 'text-slate-600 hover:text-slate-800'
                                }`}
                        >
                            <Camera className="w-4 h-4 mr-2" />
                            Camera
                        </button>
                    </div>

                    {/* Upload Mode */}
                    {inputMode === 'upload' && (
                        <div
                            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${preview ? 'border-primary-300 bg-primary-50/50' : 'border-slate-300 hover:border-primary-400 hover:bg-slate-50'
                                }`}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDrop}
                        >
                            {preview ? (
                                <div className="relative">
                                    <img src={preview} alt="Preview" className="mx-auto max-h-64 rounded-lg shadow-md" />
                                    <button
                                        onClick={reset}
                                        className="absolute -top-3 -right-3 bg-red-500 text-white p-1 rounded-full shadow-lg hover:bg-red-600 transition-colors"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            ) : (
                                <div className="py-12">
                                    <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Upload size={32} />
                                    </div>
                                    <h3 className="text-lg font-medium text-slate-900">Upload Image</h3>
                                    <p className="text-sm text-slate-500 mt-2 mb-6">Choose from gallery or take a photo</p>
                                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                        <label className="btn-secondary cursor-pointer inline-flex items-center justify-center">
                                            <Upload className="w-4 h-4 mr-2" />
                                            <span>Browse Files</span>
                                            <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                                        </label>
                                        {/* Mobile-friendly camera button */}
                                        <label className="btn-primary cursor-pointer inline-flex items-center justify-center">
                                            <Camera className="w-4 h-4 mr-2" />
                                            <span>Take Photo</span>
                                            <input type="file" className="hidden" accept="image/*" capture="environment" onChange={handleFileChange} />
                                        </label>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Camera Mode */}
                    {inputMode === 'camera' && (
                        <div className="rounded-2xl overflow-hidden bg-slate-900 relative">
                            {cameraError && (
                                <div className="bg-red-50 text-red-700 p-4 text-sm">
                                    {cameraError}
                                </div>
                            )}

                            {!isCameraActive && !preview && (
                                <div className="aspect-video flex flex-col items-center justify-center bg-slate-800 text-white p-8">
                                    <Camera size={48} className="mb-4 opacity-50" />
                                    <p className="text-sm text-slate-300 mb-4">Click to start camera</p>
                                    <button
                                        onClick={startCamera}
                                        className="btn-primary"
                                    >
                                        <Camera className="w-4 h-4 mr-2 inline" />
                                        Start Camera
                                    </button>
                                </div>
                            )}

                            {isCameraActive && (
                                <>
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className="w-full aspect-video object-cover"
                                    />
                                    {/* Flash effect when capturing */}
                                    {isCapturing && (
                                        <div className="absolute inset-0 bg-white animate-pulse pointer-events-none" />
                                    )}
                                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                                        {/* Switch Camera Button */}
                                        <button
                                            onClick={() => {
                                                stopCamera();
                                                setUseFrontCamera(!useFrontCamera);
                                                setTimeout(() => startCamera(), 100);
                                            }}
                                            disabled={isCapturing}
                                            className="bg-slate-700 text-white p-3 rounded-full shadow-lg hover:bg-slate-600 transition-all disabled:opacity-50"
                                            title="Switch Camera"
                                        >
                                            <RotateCcw size={20} />
                                        </button>
                                        {/* Capture Button */}
                                        <button
                                            onClick={capturePhoto}
                                            disabled={isCapturing}
                                            className="bg-white text-primary-600 p-4 rounded-full shadow-lg hover:bg-primary-50 transition-all ring-4 ring-white/30 disabled:opacity-50 disabled:cursor-not-allowed"
                                            title={isCapturing ? 'Capturing...' : 'Capture Photo'}
                                        >
                                            {isCapturing ? (
                                                <div className="w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
                                            ) : (
                                                <Camera size={24} />
                                            )}
                                        </button>
                                        {/* Close Button */}
                                        <button
                                            onClick={stopCamera}
                                            disabled={isCapturing}
                                            className="bg-red-500 text-white p-3 rounded-full shadow-lg hover:bg-red-600 transition-all disabled:opacity-50"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                    <div className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                                        {useFrontCamera ? 'Front Camera' : 'Back Camera'}
                                    </div>
                                    {isCapturing && (
                                        <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-3 py-1 rounded-full animate-pulse">
                                            📸 Capturing...
                                        </div>
                                    )}
                                </>
                            )}

                            {preview && inputMode === 'camera' && (
                                <div className="relative">
                                    <img src={preview} alt="Captured" className="w-full aspect-video object-cover" />
                                    <button
                                        onClick={reset}
                                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition-colors"
                                    >
                                        <RotateCcw size={20} />
                                    </button>
                                </div>
                            )}

                            <canvas ref={canvasRef} className="hidden" />
                        </div>
                    )}

                    <button
                        onClick={handleSubmit}
                        disabled={!file || loading}
                        className="w-full btn-primary py-4 text-lg shadow-lg flex justify-center items-center disabled:opacity-50 disabled:shadow-none"
                    >
                        {loading ? (
                            <span className="flex items-center">
                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                                Analyzing...
                            </span>
                        ) : (
                            <span className="flex items-center">
                                Analyze Condition <Activity className="ml-2 w-5 h-5" />
                            </span>
                        )}
                    </button>
                </div>

                {/* Results Section */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 min-h-[400px] flex flex-col">
                    {error && (
                        <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center mb-4">
                            <AlertTriangle className="mr-2" /> {error}
                        </div>
                    )}

                    {!result && !loading && !error && (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center p-8">
                            <Activity size={48} className="mb-4 opacity-50" />
                            <p>Results will appear here after analysis.</p>
                        </div>
                    )}

                    {result && (
                        <div className="animate-fade-in space-y-6">
                            <div className="text-center border-b border-slate-100 pb-6">
                                <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">Prediction</span>
                                <h2 className="text-3xl font-bold text-slate-900 mt-1 mb-2">
                                    {result.prediction.replace(/_/g, ' ')}
                                </h2>
                                <div className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold bg-primary-100 text-primary-800">
                                    Confidence: {(result.confidence).toFixed(1)}%
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-900 mb-3 flex items-center">
                                    <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                                    Recommendations
                                </h3>
                                <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 space-y-2">
                                    {result.tips && Array.isArray(result.tips) ? (
                                        result.tips.map((tip, idx) => (
                                            <p key={idx} className="flex items-start">
                                                <span className="mr-2">•</span> {tip}
                                            </p>
                                        ))
                                    ) : (
                                        <p>Consult a dermatologist for professional advice.</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-900 mb-3 text-sm">Detailed Probabilities</h3>
                                <div className="space-y-3">
                                    {result.probabilities?.slice(0, 3).map((prob, idx) => (
                                        <div key={idx}>
                                            <div className="flex justify-between text-xs mb-1 text-slate-600">
                                                <span>{prob.label}</span>
                                                <span>{prob.probability.toFixed(1)}%</span>
                                            </div>
                                            <div className="w-full bg-slate-100 rounded-full h-1.5">
                                                <div
                                                    className="bg-primary-500 h-1.5 rounded-full transition-all duration-1000"
                                                    style={{ width: `${prob.probability}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Prediction;
