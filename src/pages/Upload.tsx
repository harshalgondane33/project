import React, { useState, useRef, useEffect } from 'react';
import { Camera, Image, MapPin, Sparkles, Type, Hash } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useLocation } from 'react-router-dom';
import axios from 'axios';

const Upload: React.FC = () => {
  const { backendURL, user } = useAuth();
  const location = useLocation();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [locationName, setLocationName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ✅ Load captured image if passed from Layout
  useEffect(() => {
    const captured = (location.state as any)?.capturedImage;
    if (captured) {
      setImageFile(captured);
      const reader = new FileReader();
      reader.onload = (e) => setPreviewImage(e.target?.result as string);
      reader.readAsDataURL(captured);
    }
  }, [location.state]);

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!imageFile) return;
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('caption', caption);

      if (locationName.trim() !== '') {
        formData.append('poiName', locationName);
      }

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            formData.append('lat', pos.coords.latitude.toString());
            formData.append('lng', pos.coords.longitude.toString());
            await sendForm(formData);
          },
          async () => {
            await sendForm(formData);
          }
        );
      } else {
        await sendForm(formData);
      }
    } catch (error) {
      console.error(error);
      alert('Failed to upload post.');
      setIsUploading(false);
    }
  };

  const sendForm = async (formData: FormData) => {
    try {
      const token = localStorage.getItem("vistagram_token");
      const response = await axios.post(`${backendURL}/api/posts`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        },
        withCredentials: true
      });

      if (response.status === 201) {
        alert('Post uploaded successfully!');
        setImageFile(null);
        setPreviewImage(null);
        setCaption('');
        setLocationName('');
      }
    } catch (error) {
      console.error(error);
      alert('Failed to upload post.');
    } finally {
      setIsUploading(false);
    }
  };

  const captionSuggestions = [
    'Beautiful moment captured! 📸',
    'Another adventure awaits... 🗺️',
    'Living my best life! ✨',
    'Nature at its finest 🌟'
  ];

  return (
    <div className="max-w-md mx-auto p-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-2">Share Your Moment</h1>
        <p className="text-gray-400">Upload a photo and tell your story</p>
      </div>

      {/* Image Upload Section */}
      <div className="bg-black/20 backdrop-blur-sm rounded-3xl p-6 border border-white/10 mb-6">
        {!previewImage ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square border-2 border-dashed border-white/20 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-purple-500/50 hover:bg-purple-500/5 transition-all"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4">
              <Image className="w-8 h-8 text-white" />
            </div>
            <p className="text-white font-medium mb-2">Choose a photo</p>
            <p className="text-gray-400 text-sm text-center">
              Tap to select from gallery or take a new photo
            </p>
          </div>
        ) : (
          <div className="relative">
            <img
              src={previewImage}
              alt="Selected"
              className="w-full aspect-square object-cover rounded-2xl"
            />
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-3 right-3 w-8 h-8 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all"
            >
              ✕
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
      </div>

      {previewImage && (
        <>
          {/* Caption Section */}
          <div className="bg-black/20 backdrop-blur-sm rounded-3xl p-6 border border-white/10 mb-6">
            <div className="flex items-center space-x-2 mb-4">
              <Type className="w-5 h-5 text-purple-400" />
              <h3 className="text-white font-semibold">Caption</h3>
            </div>

            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption..."
              className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              rows={4}
              maxLength={2200}
            />

            <div className="flex justify-between items-center mt-2">
              <span className="text-gray-400 text-sm">{caption.length}/2200</span>

              <button className="flex items-center space-x-1 text-purple-400 hover:text-purple-300 transition-colors text-sm">
                <Sparkles className="w-4 h-4" />
                <span>AI Suggest</span>
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-gray-400 text-sm font-medium">Suggestions:</p>
              <div className="space-y-1">
                {captionSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => setCaption(suggestion)}
                    className="block w-full text-left p-2 bg-white/5 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition-all text-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Location Section */}
          <div className="bg-black/20 backdrop-blur-sm rounded-3xl p-6 border border-white/10 mb-6">
            <div className="flex items-center space-x-2 mb-4">
              <MapPin className="w-5 h-5 text-green-400" />
              <h3 className="text-white font-semibold">Location</h3>
            </div>

            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="Add location..."
              className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Advanced Options */}
          <div className="bg-black/20 backdrop-blur-sm rounded-3xl p-6 border border-white/10 mb-6">
            <div className="flex items-center space-x-2 mb-4">
              <Hash className="w-5 h-5 text-blue-400" />
              <h3 className="text-white font-semibold">Advanced Options</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">Auto-generate Alt Text</p>
                  <p className="text-gray-400 text-sm">AI-powered accessibility description</p>
                </div>
                <input type="checkbox" className="w-5 h-5 text-purple-500" defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">Enable Recreate This Shot</p>
                  <p className="text-gray-400 text-sm">Let others recreate your photo</p>
                </div>
                <input type="checkbox" className="w-5 h-5 text-purple-500" defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">Allow Shared Albums</p>
                  <p className="text-gray-400 text-sm">Join location-based albums</p>
                </div>
                <input type="checkbox" className="w-5 h-5 text-purple-500" defaultChecked />
              </div>
            </div>
          </div>

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-semibold hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                <span>Uploading...</span>
              </div>
            ) : (
              'Share Post'
            )}
          </button>
        </>
      )}
    </div>
  );
};

export default Upload;
