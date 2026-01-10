import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-gray-900 text-white py-16 px-6">
            <div className="max-w-7xl mx-auto">
                <div className="grid md:grid-cols-4 gap-8 mb-8">
                    {/* Company Info */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <span className="text-2xl font-bold">Haki Yetu</span>
                        </div>
                        <p className="text-gray-400 mb-4 leading-relaxed">
                            Bridging the gap between citizens and legal justice in Kenya through innovative technology and trusted partnerships.
                        </p>

                    </div>

                    {/* Platform */}
                    <div>
                        <h4 className="font-bold text-lg mb-4">Platform</h4>
                        <ul className="space-y-2 text-gray-400">
                            <li><Link to="/services" className="hover:text-white transition">Services</Link></li>
                            <li><Link to="/marketplace" className="hover:text-white transition">Find an Advocate</Link></li>
                            <li><Link to="/pricing" className="hover:text-white transition">Pricing</Link></li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="font-bold text-lg mb-4">Company</h4>
                        <ul className="space-y-2 text-gray-400">
                            <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className="font-bold text-lg mb-4">Legal</h4>
                        <ul className="space-y-2 text-gray-400">
                            <li><Link to="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link></li>
                            <li><Link to="/terms-of-service" className="hover:text-white transition">Terms of Service</Link></li>
                            <li><Link to="/cookie-policy" className="hover:text-white transition">Cookie Policy</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
                    <p>&copy; 2025 Haki Yetu. All rights reserved. Made with ❤️ for Kenya.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
