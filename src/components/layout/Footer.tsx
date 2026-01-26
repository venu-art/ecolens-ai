import { Link } from "react-router-dom";
import { Heart, Github, Twitter, Linkedin } from "lucide-react";
const footerLinks = {
  product: [{
    label: "Calculator",
    href: "/calculator"
  }, {
    label: "Dashboard",
    href: "/dashboard"
  }, {
    label: "Achievements",
    href: "/achievements"
  }, {
    label: "Reports",
    href: "#"
  }],
  resources: [{
    label: "Documentation",
    href: "#"
  }, {
    label: "API",
    href: "#"
  }, {
    label: "Blog",
    href: "#"
  }, {
    label: "Community",
    href: "#"
  }],
  company: [{
    label: "About Us",
    href: "#"
  }, {
    label: "Careers",
    href: "#"
  }, {
    label: "Contact",
    href: "#"
  }, {
    label: "Partners",
    href: "#"
  }],
  legal: [{
    label: "Privacy Policy",
    href: "#"
  }, {
    label: "Terms of Service",
    href: "#"
  }, {
    label: "Cookie Policy",
    href: "#"
  }]
};
export function Footer() {
  return <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-16">
        

        {/* Bottom Bar */}
        
      </div>
    </footer>;
}