"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

const GOTRAS = [
  "Amrani", "Anandani", "Bachani", "Bajaj", "Balani", "Bhasin", "Bhatia",
  "Chandnani", "Chugani", "Chandwani", "Daryani", "Dialani", "Dodeja",
  "Doultani", "Essrani", "Gidwani", "Gurnani", "Hingorani", "Hiranandani",
  "Hotwani", "Idnani", "Jagtiani", "Jhangiani", "Kajal", "Kakwani",
  "Kalani", "Khanchandani", "Khilnani", "Khubchandani", "Kishnani",
  "Kukreja", "Lalwani", "Lohana", "Lulla", "Mahtani", "Makhija",
  "Manghnani", "Manwani", "Mariwala", "Mewaram", "Mirpuri", "Mohnani",
  "Moolchandani", "Motwani", "Mulchandani", "Nagdev", "Naraindas",
  "Nasrani", "Nathani", "Navlani", "Panjwani", "Parchani", "Parmani",
  "Pishori", "Prabhu", "Punjabi", "Raisinghani", "Ramlani", "Rupani",
  "Sadhwani", "Sadhani", "Saitani", "Sapra", "Sethi", "Shahani",
  "Shamdasani", "Sippy", "Sobti", "Sondhi", "Sukhani", "Tahiliani",
  "Talan", "Tarwani", "Thadani", "Tolani", "Uttamchandani", "Vardani",
  "Vaswani", "Vij", "Vishnani", "Wadhwani", "Wassan", "Yashroy",
];

const CITIES = [
  "Ahmedabad", "Ajmer", "Alwar", "Amritsar", "Bangalore", "Barmer",
  "Bhopal", "Bikaner", "Chennai", "Coimbatore", "Delhi", "Dubai",
  "Gandhidham", "Goa", "Gwalior", "Haldwani", "Haridwar", "Hisar",
  "Hyderabad", "Indore", "Jaipur", "Jaisalmer", "Jalandhar", "Jalgaon",
  "Jamnagar", "Jodhpur", "Kanpur", "Kolkata", "Kota", "Lucknow",
  "Ludhiana", "Mumbai", "Nagpur", "Nashik", "Noida", "Pune",
  "Rajkot", "Surat", "Udaipur", "Ulhasnagar", "Vadodara",
  "Abroad: USA", "Abroad: UK", "Abroad: Canada", "Abroad: Australia",
  "Abroad: Other",
];

const SINDHI_CITIES = [
  "Badin", "Dadu", "Ghotki", "Hyderabad (Sindh)", "Jacobabad",
  "Jamshoro", "Karachi", "Khairpur", "Kashmore", "Larkana",
  "Matiari", "Mirpur Khas", "Naushahro Feroze", "Sanghar",
  "Shaheed Benazirabad", "Shikarpur", "Sukkur", "Tando Allahyar",
  "Tando Muhammad Khan", "Tharparkar", "Thatta", "Umerkot",
  "Not Applicable",
];

const EDUCATION = [
  "High School", "Diploma", "Bachelor's Degree", "Master's Degree",
  "PhD / Doctorate", "Medical Degree (MBBS)", "Engineering (B.E./B.Tech)",
  "Law Degree (LLB)", "CA / CS / CFA", "MBA", "Other Professional Degree",
];

const OCCUPATIONS = [
  "Software Engineer", "Doctor", "Lawyer", "Teacher / Professor",
  "Business Owner", "Accountant", "Banker", "Civil Engineer",
  "Architect", "Dentist", "Chartered Accountant", "Consultant",
  "Government Employee", "Marketing Professional", "Manager",
  "Nurse", "Pharmacist", "Pilot", "Scientist", "Self Employed",
  "Student", "Other",
];

export default function EditProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [photoURL, setPhotoURL] = useState("");
  const [form, setForm] = useState({
    gender: "",
    dateOfBirth: "",
    height: "",
    weight: "",
    maritalStatus: "Never Married",
    gotra: "",
    motherTongue: "Sindhi",
    nativeSindhiCity: "",
    currentCity: "",
    education: "",
    occupation: "",
    annualIncome: "",
    aboutMe: "",
    familyBackground: "",
    partnerAgeMin: "",
    partnerAgeMax: "",
    partnerHeightMin: "",
    partnerHeightMax: "",
    partnerEducation: "",
    partnerOccupation: "",
    partnerGotra: "",
    partnerCity: "",
    visible: true,
  });

  useEffect(() => {
    if (user && !profile?.profileComplete) {
      // Load existing data
    }
    if (profile) {
      setForm({
        gender: profile.gender || "",
        dateOfBirth: profile.dateOfBirth || "",
        height: profile.height || "",
        weight: profile.weight || "",
        maritalStatus: profile.maritalStatus || "Never Married",
        gotra: profile.gotra || "",
        motherTongue: profile.motherTongue || "Sindhi",
        nativeSindhiCity: profile.nativeSindhiCity || "",
        currentCity: profile.currentCity || "",
        education: profile.education || "",
        occupation: profile.occupation || "",
        annualIncome: profile.annualIncome || "",
        aboutMe: profile.aboutMe || "",
        familyBackground: profile.familyBackground || "",
        partnerAgeMin: profile.partnerAgeMin || "",
        partnerAgeMax: profile.partnerAgeMax || "",
        partnerHeightMin: profile.partnerHeightMin || "",
        partnerHeightMax: profile.partnerHeightMax || "",
        partnerEducation: profile.partnerEducation || "",
        partnerOccupation: profile.partnerOccupation || "",
        partnerGotra: profile.partnerGotra || "",
        partnerCity: profile.partnerCity || "",
        visible: profile.visible !== false,
      });
      setPhotoURL(profile.photoURL || "");
    }
  }, [profile, user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;

    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: "error", text: "Photo must be less than 2MB" });
      return;
    }

    setUploading(true);
    try {
      const storageRef = ref(storage, `profiles/${user.uid}/photo`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setPhotoURL(url);
      setMessage({ type: "success", text: "Photo uploaded successfully!" });
    } catch (err) {
      setMessage({ type: "error", text: "Failed to upload photo" });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await setDoc(doc(db, "profiles", user.uid), {
        ...form,
        email: user.email,
        fullName: profile?.fullName || user.displayName || "",
        photoURL,
        updatedAt: new Date().toISOString(),
        profileComplete: true,
      }, { merge: true });

      await refreshProfile();
      setMessage({ type: "success", text: "Profile saved successfully!" });
      setTimeout(() => router.push("/dashboard"), 2000);
    } catch (err) {
      setMessage({ type: "error", text: "Failed to save profile" });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Please sign in to edit your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900">
            {profile?.profileComplete ? "Edit Your Profile" : "Create Your Profile"}
          </h1>
          <p className="text-gray-600 mt-2">
            Fill in your details to find the perfect match
          </p>
        </div>

        {message.text && (
          <div className={`mb-6 px-4 py-3 rounded-lg text-sm ${
            message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Photo Upload */}
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile Photo</h2>
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 rounded-full bg-rose-100 flex items-center justify-center overflow-hidden">
                {photoURL ? (
                  <img src={photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl text-rose-400">📷</span>
                )}
              </div>
              <div>
                <label className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-lg cursor-pointer transition-colors inline-block">
                  {uploading ? "Uploading..." : "Upload Photo"}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                <p className="text-xs text-gray-500 mt-1">Max 2MB. JPG, PNG</p>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                <select name="gender" value={form.gender} onChange={handleChange} required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
                <input type="number" name="height" value={form.height} onChange={handleChange} placeholder="e.g. 165"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                <input type="number" name="weight" value={form.weight} onChange={handleChange} placeholder="e.g. 65"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marital Status</label>
                <select name="maritalStatus" value={form.maritalStatus} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="Never Married">Never Married</option>
                  <option value="Widowed">Widowed</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Separated">Separated</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mother Tongue</label>
                <input type="text" name="motherTongue" value={form.motherTongue} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" />
              </div>
            </div>
          </div>

          {/* Sindhi Community Details */}
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Sindhi Community Details</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gotra (Clan) *</label>
                <select name="gotra" value={form.gotra} onChange={handleChange} required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Select Gotra</option>
                  {GOTRAS.sort().map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Native City (Sindh)</label>
                <select name="nativeSindhiCity" value={form.nativeSindhiCity} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Select City</option>
                  {SINDHI_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current City</label>
                <select name="currentCity" value={form.currentCity} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Select City</option>
                  {CITIES.sort().map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Education & Career */}
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Education & Career</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Highest Education</label>
                <select name="education" value={form.education} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Select Education</option>
                  {EDUCATION.map((e) => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
                <select name="occupation" value={form.occupation} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Select Occupation</option>
                  {OCCUPATIONS.sort().map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Annual Income</label>
                <select name="annualIncome" value={form.annualIncome} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Select Range</option>
                  <option value="Below 2 Lakhs">Below 2 Lakhs</option>
                  <option value="2-5 Lakhs">2-5 Lakhs</option>
                  <option value="5-10 Lakhs">5-10 Lakhs</option>
                  <option value="10-20 Lakhs">10-20 Lakhs</option>
                  <option value="20-50 Lakhs">20-50 Lakhs</option>
                  <option value="50 Lakhs - 1 Crore">50 Lakhs - 1 Crore</option>
                  <option value="Above 1 Crore">Above 1 Crore</option>
                </select>
              </div>
            </div>
          </div>

          {/* About & Family */}
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">About Me & Family</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">About Me</label>
                <textarea name="aboutMe" value={form.aboutMe} onChange={handleChange} rows={4} maxLength={500}
                  placeholder="Tell us about yourself, your interests, hobbies..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none" />
                <p className="text-xs text-gray-400 mt-1">{form.aboutMe.length}/500 characters</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Family Background</label>
                <textarea name="familyBackground" value={form.familyBackground} onChange={handleChange} rows={3} maxLength={300}
                  placeholder="Brief description of your family..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none" />
                <p className="text-xs text-gray-400 mt-1">{form.familyBackground.length}/300 characters</p>
              </div>
            </div>
          </div>

          {/* Partner Preferences */}
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Partner Preferences</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Age Range</label>
                <div className="flex space-x-2">
                  <input type="number" name="partnerAgeMin" value={form.partnerAgeMin} onChange={handleChange} placeholder="Min" min="18" max="70"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" />
                  <input type="number" name="partnerAgeMax" value={form.partnerAgeMax} onChange={handleChange} placeholder="Max" min="18" max="70"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Height Range (cm)</label>
                <div className="flex space-x-2">
                  <input type="number" name="partnerHeightMin" value={form.partnerHeightMin} onChange={handleChange} placeholder="Min" min="100" max="220"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" />
                  <input type="number" name="partnerHeightMax" value={form.partnerHeightMax} onChange={handleChange} placeholder="Max" min="100" max="220"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Education</label>
                <select name="partnerEducation" value={form.partnerEducation} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Any</option>
                  {EDUCATION.map((e) => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Occupation</label>
                <select name="partnerOccupation" value={form.partnerOccupation} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Any</option>
                  {OCCUPATIONS.sort().map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Gotra</label>
                <select name="partnerGotra" value={form.partnerGotra} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Any</option>
                  {GOTRAS.sort().map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred City</label>
                <select name="partnerCity" value={form.partnerCity} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="">Any</option>
                  {CITIES.sort().map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Privacy */}
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Privacy Settings</h2>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" name="visible" checked={form.visible} onChange={handleChange}
                className="w-5 h-5 text-rose-500 border-gray-300 rounded focus:ring-rose-500" />
              <div>
                <span className="text-gray-900 font-medium">Show my profile in search results</span>
                <p className="text-sm text-gray-500">Uncheck to hide your profile from others</p>
              </div>
            </label>
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button type="submit" disabled={loading}
              className="px-8 py-3 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-semibold rounded-xl transition-colors text-lg">
              {loading ? "Saving..." : profile?.profileComplete ? "Update Profile" : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}