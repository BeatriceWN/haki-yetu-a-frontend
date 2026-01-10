import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Shield, Users, ArrowRight, CheckCircle, Phone, CreditCard, Twitter, Linkedin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();




  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 font-sans transition-colors">


      {/* Hero Section */}
      <section className="bg-white dark:bg-gray-900 py-20 px-6 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div>
              {/* Verified Badge */}
              <div className="inline-flex items-center gap-2 bg-blue-50 text-[#1E40AF] px-4 py-2 rounded-full text-sm font-medium mb-6">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Verified Kenyan Advocates
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
                Legal Services at<br />
                <span className="text-[#FACC15]">Your Fingertips</span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-xl">
                Access verified lawyers, notarize documents remotely, and get legal consultations from anywhere in Kenya through our secure digital platform.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/advocates"
                  className="bg-[#1E40AF] text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-800 transition inline-flex items-center justify-center"
                >
                  Find a Lawyer
                </Link>
                {user && (
                  <Link
                    to="/services"
                    className="hidden border-2 border-[#1E40AF] text-[#1E40AF] px-8 py-4 rounded-lg font-bold text-lg hover:bg-[#1E40AF] hover:text-white transition inline-flex items-center justify-center"
                  >
                    Browse Documents
                  </Link>
                )}
              </div>
            </div>

            {/* Right Column - Creative Visual (White Box + Line Drawing) */}
            <div className="relative transform hover:scale-105 transition-transform duration-500">
              <div className="bg-white dark:bg-gray-800 rounded-3xl p-1 shadow-2xl relative overflow-hidden group border border-gray-100 dark:border-gray-700">

                <div className="aspect-square bg-white dark:bg-gray-800 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden z-10 p-8">

                  {/* Animated SVG Justice Scales */}
                  <div className="relative mb-8 w-48 h-48">
                    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                      {/* Scale Pole - Draws first */}
                      <path d="M100 20 V180 M60 180 H140" stroke="#1E40AF" strokeWidth="4" strokeLinecap="round" className="animate-draw" />

                      {/* Crossbar - Draws */}
                      <path d="M40 50 Q100 20 160 50" stroke="#1E40AF" strokeWidth="4" strokeLinecap="round" className="animate-draw" style={{ animationDelay: '0.5s' }} />

                      {/* Left Scale Strings */}
                      <path d="M40 50 L20 120 M40 50 L60 120" stroke="#FACC15" strokeWidth="2" className="animate-draw" style={{ animationDelay: '1s' }} />

                      {/* Right Scale Strings */}
                      <path d="M160 50 L140 120 M160 50 L180 120" stroke="#FACC15" strokeWidth="2" className="animate-draw" style={{ animationDelay: '1.5s' }} />

                      {/* Left Pan */}
                      <path d="M20 120 Q40 150 60 120" stroke="#1E40AF" strokeWidth="4" fill="transparent" className="animate-draw" style={{ animationDelay: '2s' }} />

                      {/* Right Pan */}
                      <path d="M140 120 Q160 150 180 120" stroke="#1E40AF" strokeWidth="4" fill="transparent" className="animate-draw" style={{ animationDelay: '2.5s' }} />
                    </svg>
                  </div>

                  {/* Slogan - Fades in after drawing */}
                  <div className="text-center animate-fade-in opacity-0">
                    <h2 className="text-4xl md:text-5xl font-extrabold text-[#1E40AF] dark:text-blue-400 tracking-tight mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
                      Uko na Lawyer
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 font-medium text-lg tracking-wide">
                      Justice drawn for you.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Services */}
      <section className="py-20 px-6 bg-[#F9FAFB] dark:bg-gray-800 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Accessible Justice for Every Kenyan
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Our digital platform makes legal services affordable, accessible, and secure for all citizens.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <ServiceCard
              icon={<FileText className="h-12 w-12 text-[#1E40AF]" />}
              title="AI Document Summarizer"
              description="Upload complex legal documents and get instant AI-powered summaries with key insights."
            />
            <ServiceCard
              icon={<Shield className="h-12 w-12 text-[#1E40AF]" />}
              title="Remote Notarization"
              description="Get your documents notarized digitally through secure video verification."
            />
            <ServiceCard
              icon={<Users className="h-12 w-12 text-[#1E40AF]" />}
              title="Virtual Consultations"
              description="Connect with verified lawyers for personalized legal advice and guidance."
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-white dark:bg-gray-900 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              How Haki Yetu Works
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Four simple steps to access professional legal services
            </p>
          </div>

          <div className="relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-16 left-1/2 transform -translate-x-1/2 w-full max-w-5xl">
              <div className="h-0.5 bg-[#1E40AF] relative">
                <div className="absolute inset-0 bg-[#FACC15]"></div>
              </div>
            </div>

            <div className="grid md:grid-cols-4 gap-8 relative z-10">
              <ProcessStep
                number="1"
                title="Select Service"
                description="Choose from our comprehensive range of legal services and document types."
              />
              <ProcessStep
                number="2"
                title="Verify Identity"
                description="Complete secure identity verification through our trusted partners."
              />
              <ProcessStep
                number="3"
                title="Make Payment"
                description="Pay securely through M-Pesa with our escrow protection system."
              />
              <ProcessStep
                number="4"
                title="Receive Service"
                description="Get your documents delivered digitally with expert legal review."
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-[#1E40AF] text-white py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Secure Your Rights?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of Kenyans who trust Haki Yetu for their legal needs.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!user ? (
              <Link
                to="/register"
                className="bg-[#FACC15] text-[#1E40AF] px-8 py-4 rounded-lg font-bold text-lg hover:bg-yellow-400 transition inline-flex items-center justify-center"
              >
                Get Started
              </Link>
            ) : (
              <Link
                to={user.role === 'admin' ? '/admin' : user.role === 'lawyer' ? '/lawyer/dashboard' : '/client/dashboard'}
                className="bg-[#FACC15] text-[#1E40AF] px-8 py-4 rounded-lg font-bold text-lg hover:bg-yellow-400 transition inline-flex items-center justify-center"
              >
                Go to Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {/* Company Info */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src="/haki%20logo%201.png" alt="Haki Yetu" className="h-8 w-8 object-contain" />
                <span className="text-2xl font-bold">Haki Yetu</span>
              </div>
              <p className="text-gray-400 mb-4 leading-relaxed">
                Bridging the gap between citizens and legal justice in Kenya through innovative technology and trusted partnerships.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-[#FACC15] transition">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-[#FACC15] transition">
                  <Linkedin className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* Platform */}
            <div>
              <h4 className="font-bold text-lg mb-4">Platform</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/services" className="hover:text-white transition">Services</Link></li>
                <li><Link to="/marketplace" className="hover:text-white transition">Find an Advocate</Link></li>
                <li><Link to="/pricing" className="hover:text-white transition">Pricing</Link></li>
                <li><Link to="/register" className="hover:text-white transition">For Lawyers</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-bold text-lg mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-bold text-lg mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition">Cookie Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Haki Yetu. All rights reserved. Made with ❤️ for Kenya.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Service Card Component
const ServiceCard = ({ icon, title, description }) => (
  <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md hover:shadow-lg transition duration-300 border border-gray-100 dark:border-gray-700">
    <div className="flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg mb-6 mx-auto">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 text-center">{title}</h3>
    <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-center">{description}</p>
  </div>
);

// Process Step Component
const ProcessStep = ({ number, title, description }) => (
  <div className="flex flex-col items-center text-center">
    <div className="relative mb-6">
      <div className="w-20 h-20 bg-[#1E40AF] text-white rounded-full flex items-center justify-center font-bold text-2xl shadow-lg mb-4">
        {number}
      </div>
      <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#FACC15] text-[#1E40AF] rounded-full flex items-center justify-center">
        <CheckCircle className="h-6 w-6" />
      </div>
    </div>
    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{title}</h3>
    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{description}</p>
  </div>
);

export default LandingPage;