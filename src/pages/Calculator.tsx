import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Car,
  Zap,
  ShoppingBag,
  UtensilsCrossed,
  Plane,
  Home,
  Recycle,
  Calculator,
  ArrowRight,
  Leaf,
  Info,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ActivityData {
  transport: {
    carMiles: number;
    carType: string;
    publicTransit: number;
    flights: number;
  };
  energy: {
    electricity: number;
    gas: number;
    renewable: boolean;
  };
  lifestyle: {
    diet: string;
    shopping: number;
    recycling: boolean;
  };
}

const initialData: ActivityData = {
  transport: {
    carMiles: 0,
    carType: "gasoline",
    publicTransit: 0,
    flights: 0,
  },
  energy: {
    electricity: 0,
    gas: 0,
    renewable: false,
  },
  lifestyle: {
    diet: "mixed",
    shopping: 0,
    recycling: false,
  },
};

// Emission factors (simplified for demo)
const emissionFactors = {
  car: { gasoline: 0.21, diesel: 0.18, hybrid: 0.12, electric: 0.05 },
  publicTransit: 0.089,
  flight: 0.255,
  electricity: 0.42,
  gas: 2.0,
  diet: { vegan: 1.5, vegetarian: 1.7, mixed: 2.5, meatHeavy: 3.3 },
  shopping: 0.02,
};

const CalculatorPage = () => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<ActivityData>(initialData);
  const [result, setResult] = useState<number | null>(null);

  const calculateEmissions = () => {
    // Transport emissions
    const carEmission =
      (data.transport.carMiles * emissionFactors.car[data.transport.carType as keyof typeof emissionFactors.car]) / 1000;
    const transitEmission = (data.transport.publicTransit * emissionFactors.publicTransit) / 1000;
    const flightEmission = data.transport.flights * emissionFactors.flight;

    // Energy emissions
    let energyEmission =
      (data.energy.electricity * emissionFactors.electricity) / 1000 +
      (data.energy.gas * emissionFactors.gas) / 1000;
    if (data.energy.renewable) energyEmission *= 0.2;

    // Lifestyle emissions
    const dietEmission = emissionFactors.diet[data.lifestyle.diet as keyof typeof emissionFactors.diet] / 12;
    let shoppingEmission = data.lifestyle.shopping * emissionFactors.shopping;
    if (data.lifestyle.recycling) shoppingEmission *= 0.7;

    const total = carEmission + transitEmission + flightEmission + energyEmission + dietEmission + shoppingEmission;

    setResult(Math.round(total * 100) / 100);
    toast({
      title: "Calculation Complete!",
      description: `Your estimated monthly carbon footprint is ${total.toFixed(2)} tons CO₂`,
    });
  };

  const categories = [
    { id: 1, name: "Transport", icon: Car, color: "text-eco-leaf" },
    { id: 2, name: "Energy", icon: Zap, color: "text-eco-ocean" },
    { id: 3, name: "Lifestyle", icon: ShoppingBag, color: "text-accent" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge variant="eco" className="mb-4">
              <Calculator className="w-4 h-4 mr-2" />
              Carbon Calculator
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Calculate Your <span className="text-gradient-eco">Carbon Footprint</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Answer a few questions about your daily activities to estimate your monthly CO₂ emissions
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {categories.map((cat, index) => {
              const Icon = cat.icon;
              const isActive = step === index + 1;
              const isComplete = step > index + 1;
              return (
                <div key={cat.id} className="flex items-center">
                  <button
                    onClick={() => setStep(index + 1)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                      isActive
                        ? "gradient-eco text-primary-foreground shadow-eco"
                        : isComplete
                        ? "bg-primary/20 text-primary"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline text-sm font-medium">{cat.name}</span>
                  </button>
                  {index < categories.length - 1 && (
                    <div
                      className={`w-8 h-0.5 mx-2 ${
                        isComplete ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Calculator Form */}
          <Card variant="elevated" className="mb-8">
            <CardContent className="pt-6">
              {/* Transport Step */}
              {step === 1 && (
                <div className="space-y-6 animate-fade-in-up">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-eco-leaf/10 flex items-center justify-center">
                      <Car className="w-6 h-6 text-eco-leaf" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">Transportation</h2>
                      <p className="text-sm text-muted-foreground">
                        How do you usually get around?
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-6">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="carMiles">Monthly car miles</Label>
                        <Input
                          id="carMiles"
                          type="number"
                          placeholder="0"
                          value={data.transport.carMiles || ""}
                          onChange={(e) =>
                            setData({
                              ...data,
                              transport: {
                                ...data.transport,
                                carMiles: Number(e.target.value),
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="carType">Vehicle type</Label>
                        <Select
                          value={data.transport.carType}
                          onValueChange={(value) =>
                            setData({
                              ...data,
                              transport: { ...data.transport, carType: value },
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="gasoline">Gasoline</SelectItem>
                            <SelectItem value="diesel">Diesel</SelectItem>
                            <SelectItem value="hybrid">Hybrid</SelectItem>
                            <SelectItem value="electric">Electric</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="publicTransit">Public transit miles per month</Label>
                      <Input
                        id="publicTransit"
                        type="number"
                        placeholder="0"
                        value={data.transport.publicTransit || ""}
                        onChange={(e) =>
                          setData({
                            ...data,
                            transport: {
                              ...data.transport,
                              publicTransit: Number(e.target.value),
                            },
                          })
                        }
                      />
                    </div>

                    <div className="space-y-3">
                      <Label>Number of flights (round trips this year): {data.transport.flights}</Label>
                      <Slider
                        value={[data.transport.flights]}
                        onValueChange={([value]) =>
                          setData({
                            ...data,
                            transport: { ...data.transport, flights: value },
                          })
                        }
                        max={20}
                        step={1}
                        className="py-2"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>0</span>
                        <span>20+</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Energy Step */}
              {step === 2 && (
                <div className="space-y-6 animate-fade-in-up">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-eco-ocean/10 flex items-center justify-center">
                      <Zap className="w-6 h-6 text-eco-ocean" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">Home Energy</h2>
                      <p className="text-sm text-muted-foreground">
                        Tell us about your home energy usage
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-6">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="electricity">Monthly electricity (kWh)</Label>
                        <Input
                          id="electricity"
                          type="number"
                          placeholder="0"
                          value={data.energy.electricity || ""}
                          onChange={(e) =>
                            setData({
                              ...data,
                              energy: {
                                ...data.energy,
                                electricity: Number(e.target.value),
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gas">Monthly natural gas (therms)</Label>
                        <Input
                          id="gas"
                          type="number"
                          placeholder="0"
                          value={data.energy.gas || ""}
                          onChange={(e) =>
                            setData({
                              ...data,
                              energy: {
                                ...data.energy,
                                gas: Number(e.target.value),
                              },
                            })
                          }
                        />
                      </div>
                    </div>

                    <Card variant="eco" className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Home className="w-5 h-5 text-primary" />
                          <div>
                            <p className="font-medium">Renewable energy</p>
                            <p className="text-sm text-muted-foreground">
                              Do you use solar panels or a green energy provider?
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={data.energy.renewable ? "default" : "outline"}
                            onClick={() =>
                              setData({
                                ...data,
                                energy: { ...data.energy, renewable: true },
                              })
                            }
                          >
                            Yes
                          </Button>
                          <Button
                            size="sm"
                            variant={!data.energy.renewable ? "default" : "outline"}
                            onClick={() =>
                              setData({
                                ...data,
                                energy: { ...data.energy, renewable: false },
                              })
                            }
                          >
                            No
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>
              )}

              {/* Lifestyle Step */}
              {step === 3 && (
                <div className="space-y-6 animate-fade-in-up">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">Lifestyle</h2>
                      <p className="text-sm text-muted-foreground">
                        A few questions about your daily habits
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="diet">Diet type</Label>
                      <Select
                        value={data.lifestyle.diet}
                        onValueChange={(value) =>
                          setData({
                            ...data,
                            lifestyle: { ...data.lifestyle, diet: value },
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select your diet" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vegan">Vegan</SelectItem>
                          <SelectItem value="vegetarian">Vegetarian</SelectItem>
                          <SelectItem value="mixed">Mixed (balanced)</SelectItem>
                          <SelectItem value="meatHeavy">Meat-heavy</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="shopping">Monthly spending on goods ($)</Label>
                      <Input
                        id="shopping"
                        type="number"
                        placeholder="0"
                        value={data.lifestyle.shopping || ""}
                        onChange={(e) =>
                          setData({
                            ...data,
                            lifestyle: {
                              ...data.lifestyle,
                              shopping: Number(e.target.value),
                            },
                          })
                        }
                      />
                    </div>

                    <Card variant="eco" className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Recycle className="w-5 h-5 text-primary" />
                          <div>
                            <p className="font-medium">Active recycling</p>
                            <p className="text-sm text-muted-foreground">
                              Do you regularly recycle and compost?
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={data.lifestyle.recycling ? "default" : "outline"}
                            onClick={() =>
                              setData({
                                ...data,
                                lifestyle: { ...data.lifestyle, recycling: true },
                              })
                            }
                          >
                            Yes
                          </Button>
                          <Button
                            size="sm"
                            variant={!data.lifestyle.recycling ? "default" : "outline"}
                            onClick={() =>
                              setData({
                                ...data,
                                lifestyle: { ...data.lifestyle, recycling: false },
                              })
                            }
                          >
                            No
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-6 border-t border-border">
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  disabled={step === 1}
                >
                  Previous
                </Button>
                {step < 3 ? (
                  <Button variant="hero" onClick={() => setStep(step + 1)}>
                    Continue
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button variant="hero" onClick={calculateEmissions}>
                    Calculate My Footprint
                    <Leaf className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {result !== null && (
            <Card variant="eco" className="animate-scale-in">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full gradient-eco flex items-center justify-center mx-auto mb-4 shadow-glow">
                    <Leaf className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Your Monthly Carbon Footprint</h3>
                  <div className="text-5xl font-bold text-gradient-eco mb-2">
                    {result} tons
                  </div>
                  <p className="text-muted-foreground mb-6">CO₂ equivalent per month</p>
                  
                  <div className="bg-muted/50 rounded-xl p-4 mb-6 flex items-start gap-3 text-left">
                    <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-muted-foreground">
                      <p>
                        The average person produces about <strong>4 tons of CO₂ per month</strong>. 
                        {result < 4 
                          ? " Great job! You're below average." 
                          : " There's room for improvement - check out our recommendations!"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button variant="hero">
                      View AI Recommendations
                    </Button>
                    <Button variant="outline">
                      Download Report
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CalculatorPage;
