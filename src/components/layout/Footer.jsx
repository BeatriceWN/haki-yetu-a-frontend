import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-gray-900 dark:bg-gray-950 text-white py-8 px-6 transition-colors">
            <div className="max-w-7xl mx-auto">
                <div className="grid md:grid-cols-4 gap-6 mb-6">
                    {/* Company Info */}
                    <div>
                        <span className="text-xl font-bold">Haki Yetu</span>
                        <p className="text-gray-400 text-sm mt-2 leading-relaxed">
                            Digital justice for Kenya.
                        </p>
                    </div>

                    {/* Platform */}
                    <div>
                        <h4 className="font-semibold mb-3">Platform</h4>
                        <ul className="space-y-1 text-gray-400 text-sm">
                            <li><Link to="/services" className="hover:text-white transition">Services</Link></li>
                            <li><Link to="/advocates" className="hover:text-white transition">Find Advocate</Link></li>
                            <li><Link to="/pricing" className="hover:text-white transition">Pricing</Link></li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="font-semibold mb-3">Company</h4>
                        <ul className="space-y-1 text-gray-400 text-sm">
                            <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className="font-semibold mb-3">Legal</h4>
                        <ul className="space-y-1 text-gray-400 text-sm">
                            <li><Link to="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link></li>
                            <li><Link to="/terms-of-service" className="hover:text-white transition">Terms of Service</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 pt-4 text-center text-gray-500 text-sm">
                    <p>&copy; 2025 Haki Yetu. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
