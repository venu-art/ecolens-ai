import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Calculator, 
  Brain, 
  BarChart3, 
  Trophy, 
  Zap, 
  Download,
  Leaf,
  Target
} from "lucide-react";

const features = [
  {
    icon: Calculator,
    title: "Accurate CO₂ Calculation",
    description: "Calculate your carbon footprint using verified global emission factor datasets across travel, energy, and lifestyle.",
    color: "text-eco-leaf",
    bgColor: "bg-eco-leaf/10",
  },
  {
    icon: Brain,
    title: "AI Recommendations",
    description: "Receive personalized, AI-generated suggestions to reduce your environmental impact based on your unique patterns.",
    color: "text-eco-ocean",
    bgColor: "bg-eco-ocean/10",
  },
  {
    icon: BarChart3,
    title: "Visual Dashboard",
    description: "Track trends with interactive charts, graphs, and comparisons to understand your progress over time.",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    icon: Zap,
    title: "What-If Simulation",
    description: "Explore how lifestyle changes could impact your future emissions with predictive scenario modeling.",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    icon: Trophy,
    title: "Gamification & Badges",
    description: "Stay motivated with achievements, leaderboards, and eco-goals that celebrate your sustainability journey.",
    color: "text-eco-gold",
    bgColor: "bg-eco-gold/10",
  },
  {
    icon: Download,
    title: "Downloadable Reports",
    description: "Generate detailed PDF reports of your carbon footprint for personal records or organizational use.",
    color: "text-eco-earth",
    bgColor: "bg-eco-earth/10",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Leaf className="w-4 h-4" />
            Powerful Features
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Everything You Need to{" "}
            <span className="text-gradient-eco">Go Green</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            From accurate calculations to AI-powered insights, EcoLens provides all the tools 
            you need to understand and reduce your environmental impact.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                variant="elevated"
                className="group opacity-0 animate-fade-in-up"
                style={{ 
                  animationDelay: `${index * 100}ms`,
                  animationFillMode: 'forwards'
                }}
              >
                <CardHeader>
                  <div className={`w-14 h-14 rounded-xl ${feature.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`w-7 h-7 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-muted text-muted-foreground">
            <Target className="w-5 h-5 text-primary" />
            <span>
              Join <strong className="text-foreground">10,000+</strong> users already making a difference
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
