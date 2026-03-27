import React, { useState, useRef } from 'react';
import { Camera, MapPin, Send, X, Loader2, Upload, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import RippleButton from './RippleButton';

interface ReportFormProps {
  onSubmit: (data: any) => void;
  onClose: () => void;
  isSubmitting: boolean;
}

const CITIES = [
  'Bengaluru', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Ahmedabad'
];

const STATES = [
  'Karnataka', 'Maharashtra', 'Delhi', 'Tamil Nadu', 'Telangana', 'West Bengal', 'Gujarat'
];

export default function ReportForm({ onSubmit, onClose, isSubmitting }: ReportFormProps) {
  const [formData, setFormData] = useState({
    animalType: '',
    breed: '',
    description: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: '',
  });
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setIsLocating(false);
        },
        (error) => {
          console.error('Location error:', error);
          setIsLocating(false);
          alert('Could not get your location. Please enter address manually.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setIsLocating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview) {
      alert('Please upload an image of the animal.');
      return;
    }

    setIsUploading(true);
    // Mock upload delay
    setTimeout(() => {
      setIsUploading(false);
      const finalData = {
        ...formData,
        imageUrl: imagePreview, // Use base64 for local storage demo
        location: location ? { lat: location.lat, lng: location.lng } : null,
      };
      onSubmit(finalData);
    }, 1000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="glass-card w-full max-w-2xl p-6 md:p-8 relative my-8"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-green to-electric-blue" />
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <h2 className="text-2xl md:text-3xl font-black mb-2 flex items-center gap-3">
          <Camera className="text-neon-green" />
          <span>Report Distressed Animal</span>
        </h2>
        <p className="text-gray-400 mb-6 text-sm">Provide details to help NGOs reach the location quickly.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload Section */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Animal Photo</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`relative h-48 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden
                ${imagePreview ? 'border-neon-green/50' : 'border-white/10 hover:border-neon-green/30 bg-white/5'}`}
            >
              {imagePreview ? (
                <>
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <Upload className="text-white" />
                  </div>
                </>
              ) : (
                <div className="text-center p-6">
                  <Upload className="mx-auto mb-2 text-gray-500" size={32} />
                  <p className="text-sm text-gray-400 font-bold">Click to upload photo</p>
                  <p className="text-xs text-gray-600 mt-1">JPG, PNG up to 5MB</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
            
            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                  <span className="text-neon-green">Uploading Image...</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    className="h-full bg-neon-green shadow-[0_0_10px_rgba(0,255,0,0.5)]"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Animal Type</label>
              <select
                name="animalType"
                required
                value={formData.animalType}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all appearance-none"
              >
                <option value="" className="bg-true-black">Select Type</option>
                <option value="Dog" className="bg-true-black">Dog</option>
                <option value="Cat" className="bg-true-black">Cat</option>
                <option value="Bird" className="bg-true-black">Bird</option>
                <option value="Cattle" className="bg-true-black">Cattle</option>
                <option value="Other" className="bg-true-black">Other</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Breed (Optional)</label>
              <input
                type="text"
                name="breed"
                placeholder="e.g. Indie, Labrador"
                value={formData.breed}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">City</label>
              <select
                name="city"
                required
                value={formData.city}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all appearance-none"
              >
                {CITIES.map(city => (
                  <option key={city} value={city} className="bg-true-black">{city}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">State</label>
              <select
                name="state"
                required
                value={formData.state}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all appearance-none"
              >
                {STATES.map(state => (
                  <option key={state} value={state} className="bg-true-black">{state}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Address / Landmark</label>
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={isLocating}
                className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-tighter transition-colors
                  ${location ? 'text-neon-green' : 'text-electric-blue hover:text-white'}`}
              >
                {isLocating ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : location ? (
                  <CheckCircle2 size={12} />
                ) : (
                  <MapPin size={12} />
                )}
                {location ? 'GPS Locked' : 'Get GPS Location'}
              </button>
            </div>
            <input
              type="text"
              name="address"
              required
              placeholder="e.g. Near Kengeri Metro Station"
              value={formData.address}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Description of Distress</label>
            <textarea
              name="description"
              required
              rows={3}
              placeholder="e.g. Injured dog in Kengeri, photo shows limp. Needs immediate attention."
              value={formData.description}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-green transition-all resize-none"
            />
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 pt-4">
            <RippleButton
              type="submit"
              disabled={isSubmitting || isUploading}
              className="w-full md:flex-1 flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-neon-green text-black font-black text-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:scale-100 neon-glow-green"
            >
              {isSubmitting || isUploading ? (
                <>
                  <Loader2 className="animate-spin" />
                  <span>{isUploading ? 'Uploading...' : 'Submitting...'}</span>
                </>
              ) : (
                <>
                  <Send size={20} />
                  <span>Submit Report</span>
                </>
              )}
            </RippleButton>
            <RippleButton
              type="button"
              onClick={onClose}
              className="w-full md:w-auto px-8 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-lg hover:bg-white/10 transition-all"
            >
              Cancel
            </RippleButton>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
