'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { AppLayout } from '@/components/layout/AppLayout';
import { PersonalInfoSection } from '@/components/registration/PersonalInfoSection';
import { ProfessionalSection } from '@/components/registration/ProfessionalSection';
import { ExpertiseSection } from '@/components/registration/ExpertiseSection';

export default function EventRegistrationPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const [loading, setLoading] = useState(false);

  // Form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [experienceYears, setExperienceYears] = useState(8);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!agreedToTerms) {
      alert('Please agree to the terms and conditions');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/v1/events/${slug}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          company,
          department,
          designation,
          specialization,
          experienceYears,
        }),
      });

      if (!response.ok) {
        throw new Error('Registration failed');
      }

      const data = await response.json();

      // Auto-signin if credentials are provided (new user)
      if (data.credentials) {
        await signIn('credentials', {
          email: data.credentials.email,
          password: data.credentials.password,
          redirect: false,
        });
      }

      router.push(`/events/${slug}/confirmation?registration=${data.registration.id}`);
    } catch (error) {
      console.error('Registration error:', error);
      alert('Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Event Registration">
      <div className="min-h-screen bg-hero-gradient">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          {/* Page Header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
              Event Registration
            </h1>
            <p className="text-white/80">
              Please fill in your details to register for this event
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <PersonalInfoSection
              fullName={fullName}
              email={email}
              onFullNameChange={setFullName}
              onEmailChange={setEmail}
            />

            <ProfessionalSection
              company={company}
              department={department}
              designation={designation}
              onCompanyChange={setCompany}
              onDepartmentChange={setDepartment}
              onDesignationChange={setDesignation}
            />

            <ExpertiseSection
              specialization={specialization}
              experienceYears={experienceYears}
              onSpecializationChange={setSpecialization}
              onExperienceYearsChange={setExperienceYears}
            />

            {/* Terms and Conditions */}
            <div className="glass-card p-6 rounded-2xl">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-1 w-5 h-5 rounded border-gray-300 text-theme-primary focus:ring-theme-primary"
                />
                <span className="text-sm text-white">
                  I agree to the terms and conditions and privacy policy. I consent
                  to receive event updates and communications.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="pb-8">
              <button
                type="submit"
                disabled={loading || !agreedToTerms}
                className="w-full flex items-center justify-center rounded-xl h-14 px-5 btn-gradient text-white text-base font-bold shadow-lg shadow-primary/40 transition-transform active:scale-95 hover:shadow-xl hover:shadow-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined mr-2 animate-spin">
                      progress_activity
                    </span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined mr-2">check_circle</span>
                    Complete Registration
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
