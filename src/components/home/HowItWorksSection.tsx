import { Badge } from "@/components/ui/badge";
import { 
  ClipboardList, 
  Cpu, 
  LineChart, 
  Lightbulb,
  ArrowRight
} from "lucide-react";

const steps = [
  {
    step: "01",
    icon: ClipboardList,
    title: "Enter Your Data",
    description: "Input your daily activities including travel, electricity usage, diet, and shopping habits through our simple forms.",
  },
  {
    step: "02",
    icon: Cpu,
    title: "AI Analysis",
    description: "Our system processes your data using verified emission factors and machine learning algorithms to calculate accurate CO₂ emissions.",
  },
  {
    step: "03",
    icon: LineChart,
    title: "View Insights",
    description: "Explore your carbon footprint through interactive dashboards, charts, and trend analyses to understand your impact.",
  },
  {
    step: "04",
    icon: Lightbulb,
    title: "Take Action",
    description: "Receive personalized AI recommendations and track your progress as you work toward a more sustainable lifestyle.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5" />
      
      <div className="container relative mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="ocean" className="mb-4">
            Simple Process
          </Badge>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            How <span className="text-gradient-eco">EcoLens</span> Works
          </h2>
          <p className="text-lg text-muted-foreground">
            Get started in minutes with our intuitive four-step process
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connection Line (hidden on mobile) */}
          <div className="hidden lg:block absolute top-24 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />

          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.step}
                className="relative opacity-0 animate-fade-in-up"
                style={{ 
                  animationDelay: `${index * 150}ms`,
                  animationFillMode: 'forwards'
                }}
              >
                {/* Step Card */}
                <div className="bg-card rounded-2xl p-6 shadow-eco hover:shadow-eco-lg transition-all duration-300 hover:-translate-y-2 border border-border/50">
                  {/* Step Number */}
                  <div className="absolute -top-4 left-6">
                    <div className="w-10 h-10 rounded-full gradient-eco flex items-center justify-center text-primary-foreground font-bold text-sm shadow-eco">
                      {step.step}
                    </div>
                  </div>

                  {/* Icon */}
                  <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mb-4 mt-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Arrow (visible on lg, except last) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:flex absolute -right-4 top-24 z-10">
                    <div className="w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center">
                      <ArrowRight className="w-4 h-4 text-primary" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
