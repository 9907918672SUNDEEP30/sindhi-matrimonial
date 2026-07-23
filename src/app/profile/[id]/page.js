"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { doc, getDoc, collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

export default function ViewProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, profile: myProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [interestSent, setInterestSent] = useState(false);
  const [interestLoading, setInterestLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (id) fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const docRef = doc(db, "profiles", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfile({ id: docSnap.id, ...docSnap.data() });
        // Check if interest already sent
        if (user) {
          const q = query(
            collection(db, "interests"),
            where("fromUserId", "==", user.uid),
            where("toUserId", "==", id)
          );
          const snap = await getDocs(q);
          if (!snap.empty) setInterestSent(true);
        }
      } else {
        setProfile(null);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const getAge = (dateOfBirth) => {
    if (!dateOfBirth) return null;
    const today = new Date();
    const birth = new Date(dateOfBirth);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  };

  const sendInterest = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setInterestLoading(true);
    setMessage("");
    try {
      await addDoc(collection(db, "interests"), {
        fromUserId: user.uid,
        toUserId: id,
        fromName: myProfile?.fullName || user.displayName || "Unknown",
        toName: profile?.fullName || "Unknown",
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      setInterestSent(true);
      setMessage("Interest sent successfully! ✅");
    } catch (err) {
      setMessage("Failed to send interest. Please try again.");
    } finally {
      setInterestLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
          <p className="text-gray-600 mb-4">This profile does not exist or has been removed.</p>
          <Link href="/search" className="text-rose-600 hover:text-rose-700 font-medium">
            Browse Profiles
          </Link>
        </div>
      </div>
    );
  }

  const age = getAge(profile.dateOfBirth);
  const isOwnProfile = user?.uid === id;

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-rose-100 overflow-hidden mb-6">
          <div className="h-48 bg-gradient-to-r from-rose-400 to-pink-400 relative">
            <div className="absolute -bottom-16 left-8">
              <div className="w-32 h-32 rounded-full border-4 border-white bg-rose-100 flex items-center justify-center overflow-hidden shadow-lg">
                {profile.photoURL ? (
                  <img src={profile.photoURL} alt={profile.fullName} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl">
                    {profile.gender === "Male" ? "👨" : "👩"}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="pt-20 pb-6 px-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{profile.fullName}</h1>
                <p className="text-gray-600 mt-1">
                  {age && `${age} years`}
                  {profile.gender && age ? ` • ${profile.gender}` : profile.gender}
                  {profile.maritalStatus && ` • ${profile.maritalStatus}`}
                </p>
              </div>
              {!isOwnProfile && user && (
                <button
                  onClick={sendInterest}
                  disabled={interestSent || interestLoading}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                    interestSent
                      ? "bg-green-100 text-green-700"
                      : "bg-rose-500 hover:bg-rose-600 text-white disabled:bg-rose-300"
                  }`}
                >
                  {interestSent ? "✅ Interest Sent" : interestLoading ? "Sending..." : "💌 Send Interest"}
                </button>
              )}
              {!user && (
                <Link href="/login"
                  className="px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-xl transition-colors">
                  Sign in to Connect
                </Link>
              )}
            </div>
            {message && (
              <p className={`mt-3 text-sm ${message.includes("✅") ? "text-green-600" : "text-red-600"}`}>
                {message}
              </p>
            )}
          </div>
        </div>

        {/* Personal Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Details</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Gotra (Clan)</p>
              <p className="font-medium text-gray-900">{profile.gotra || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Mother Tongue</p>
              <p className="font-medium text-gray-900">{profile.motherTongue || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Native City (Sindh)</p>
              <p className="font-medium text-gray-900">{profile.nativeSindhiCity || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Current City</p>
              <p className="font-medium text-gray-900">{profile.currentCity || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Height</p>
              <p className="font-medium text-gray-900">{profile.height ? `${profile.height} cm` : "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Weight</p>
              <p className="font-medium text-gray-900">{profile.weight ? `${profile.weight} kg` : "—"}</p>
            </div>
          </div>
        </div>

        {/* Education & Career */}
        <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Education & Career</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-500">Education</p>
              <p className="font-medium text-gray-900">{profile.education || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Occupation</p>
              <p className="font-medium text-gray-900">{profile.occupation || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Annual Income</p>
              <p className="font-medium text-gray-900">{profile.annualIncome || "—"}</p>
            </div>
          </div>
        </div>

        {/* About */}
        {profile.aboutMe && (
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">About Me</h2>
            <p className="text-gray-700 whitespace-pre-line">{profile.aboutMe}</p>
          </div>
        )}

        {/* Family Background */}
        {profile.familyBackground && (
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Family Background</h2>
            <p className="text-gray-700 whitespace-pre-line">{profile.familyBackground}</p>
          </div>
        )}

        {/* Partner Preferences */}
        <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Partner Preferences</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {profile.partnerAgeMin && (
              <div>
                <p className="text-sm text-gray-500">Age Range</p>
                <p className="font-medium text-gray-900">
                  {profile.partnerAgeMin} - {profile.partnerAgeMax || "Any"} years
                </p>
              </div>
            )}
            {profile.partnerHeightMin && (
              <div>
                <p className="text-sm text-gray-500">Height Range</p>
                <p className="font-medium text-gray-900">
                  {profile.partnerHeightMin} - {profile.partnerHeightMax || "Any"} cm
                </p>
              </div>
            )}
            {profile.partnerEducation && (
              <div>
                <p className="text-sm text-gray-500">Education</p>
                <p className="font-medium text-gray-900">{profile.partnerEducation}</p>
              </div>
            )}
            {profile.partnerOccupation && (
              <div>
                <p className="text-sm text-gray-500">Occupation</p>
                <p className="font-medium text-gray-900">{profile.partnerOccupation}</p>
              </div>
            )}
            {profile.partnerGotra && (
              <div>
                <p className="text-sm text-gray-500">Gotra</p>
                <p className="font-medium text-gray-900">{profile.partnerGotra}</p>
              </div>
            )}
            {profile.partnerCity && (
              <div>
                <p className="text-sm text-gray-500">City</p>
                <p className="font-medium text-gray-900">{profile.partnerCity}</p>
              </div>
            )}
          </div>
        </div>

        {isOwnProfile && (
          <div className="text-center py-6">
            <Link href="/profile/edit"
              className="px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-xl transition-colors">
              Edit Your Profile
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}