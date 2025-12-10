import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Leaf, Sparkles, TrendingDown } from "lucide-react";
import { Link } from "react-router-dom";
import heroBg from "@/assets/hero-bg.jpg";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
      </div>

      {/* Floating Elements */}
      <div className="absolute top-1/4 left-10 w-20 h-20 rounded-full bg-primary/10 blur-2xl animate-float" />
      <div className="absolute bottom-1/4 right-10 w-32 h-32 rounded-full bg-secondary/10 blur-3xl animate-float-delayed" />
      <div className="absolute top-1/3 right-1/4 w-16 h-16 rounded-full bg-accent/10 blur-xl animate-pulse-slow" />

      {/* Content */}
      <div className="container relative z-10 mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="opacity-0 animate-fade-in-up animation-delay-100" style={{ animationFillMode: 'forwards' }}>
            <Badge variant="eco" className="mb-6 px-4 py-2 text-sm">
              <Sparkles className="w-4 h-4 mr-2" />
              AI-Powered Sustainability Platform
            </Badge>
          </div>

          {/* Headline */}
          <h1 className="opacity-0 animate-fade-in-up animation-delay-200 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6" style={{ animationFillMode: 'forwards' }}>
            Track Your{" "}
            <span className="text-gradient-eco">Carbon Footprint</span>
            <br />
            Save Our Planet
          </h1>

          {/* Subtitle */}
          <p className="opacity-0 animate-fade-in-up animation-delay-300 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8" style={{ animationFillMode: 'forwards' }}>
            Calculate, monitor, and reduce your CO₂ emissions with personalized AI recommendations. 
            Join thousands making a real impact on climate change.
          </p>

          {/* CTA Buttons */}
          <div className="opacity-0 animate-fade-in-up animation-delay-400 flex flex-col sm:flex-row items-center justify-center gap-4 mb-12" style={{ animationFillMode: 'forwards' }}>
            <Link to="/calculator">
              <Button variant="hero" size="xl">
                <Calculator className="w-5 h-5 mr-2" />
                Calculate Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="outline" size="xl">
                View Dashboard
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="opacity-0 animate-fade-in-up animation-delay-500 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-3xl mx-auto" style={{ animationFillMode: 'forwards' }}>
            {[
              { value: "10K+", label: "Active Users" },
              { value: "2.5M", label: "Tons CO₂ Tracked" },
              { value: "15%", label: "Avg Reduction" },
              { value: "50+", label: "Countries" },
            ].map((stat) => (
              <div key={stat.label} className="p-4 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 shadow-eco">
                <div className="text-2xl md:text-3xl font-bold text-gradient-eco">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
          <div className="w-1.5 h-3 rounded-full bg-primary animate-pulse" />
        </div>
      </div>
    </section>
  );
}

function Calculator(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="16" height="20" x="4" y="2" rx="2" />
      <line x1="8" x2="16" y1="6" y2="6" />
      <line x1="16" x2="16" y1="14" y2="18" />
      <path d="M16 10h.01" />
      <path d="M12 10h.01" />
      <path d="M8 10h.01" />
      <path d="M12 14h.01" />
      <path d="M8 14h.01" />
      <path d="M12 18h.01" />
      <path d="M8 18h.01" />
    </svg>
  );
}
