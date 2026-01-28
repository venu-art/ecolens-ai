import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
  Plane,
  Home,
  Recycle,
  Calculator,
  ArrowRight,
  Leaf,
  Info,
  CalendarIcon,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { CalculationHistory } from "@/components/calculator/CalculationHistory";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ActivityData {
  transport: {
    carKm: number;
    carType: string;
    vehicleType: string;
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
    carKm: 0,
    carType: "petrol",
    vehicleType: "car",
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

// Emission factors in kg CO₂ (per day for daily tracking)
// Using km-based emission factors
const emissionFactors = {
  car: { petrol: 0.21, diesel: 0.18, electric: 0.05 },
  bike: { petrol: 0.05, diesel: 0.04, electric: 0.01 },
  publicTransit: 0.089, // kg per km
  flight: 255, // kg per flight (average short-haul)
  electricity: 0.42, // kg per kWh
  gas: 2.0, // kg per therm
  diet: { vegan: 1.5, vegetarian: 1.7, mixed: 2.5, meatHeavy: 3.3 }, // kg per day
  shopping: 0.0003, // kg per ₹ (adjusted for INR)
};

// Average daily emission benchmark in kg CO₂
const DAILY_AVERAGE_KG = 13; // ~13 kg CO₂/day average

const CalculatorPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<ActivityData>(initialData);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [result, setResult] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const historyRef = useRef<{ refetch: () => void } | null>(null);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/");
      }
      setLoading(false);
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!session) {
          navigate("/");
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleViewRecommendations = () => {
    navigate("/dashboard");
  };

  const generateAIRecommendations = (emissions: {
    transport: number;
    energy: number;
    lifestyle: number;
    total: number;
  }) => {
    const recommendations: string[] = [];
    
    // Transport recommendations
    if (emissions.transport > 5) {
      recommendations.push("🚗 Consider carpooling or using public transport to reduce your transportation emissions.");
      if (data.transport.vehicleType === "car" && data.transport.carType !== "electric") {
        recommendations.push("⚡ Switching to an electric vehicle could significantly reduce your carbon footprint.");
      }
    }
    if (data.transport.flights > 0) {
      recommendations.push("✈️ Air travel has a high carbon impact. Consider video conferencing for meetings when possible.");
    }
    
    // Energy recommendations
    if (emissions.energy > 3) {
      recommendations.push("💡 Reduce electricity usage by switching to LED bulbs and energy-efficient appliances.");
      if (!data.energy.renewable) {
        recommendations.push("🌱 Consider switching to a renewable energy provider or installing solar panels.");
      }
    }
    
    // Lifestyle recommendations
    if (data.lifestyle.diet === "meatHeavy") {
      recommendations.push("🥗 Reducing meat consumption, especially beef, can significantly lower your carbon footprint.");
    } else if (data.lifestyle.diet === "mixed") {
      recommendations.push("🥬 Try incorporating more plant-based meals into your diet for environmental benefits.");
    }
    
    if (!data.lifestyle.recycling) {
      recommendations.push("♻️ Start recycling and composting to reduce waste and associated emissions.");
    }
    
    if (data.lifestyle.shopping > 500) {
      recommendations.push("🛍️ Consider buying second-hand items or reducing overall consumption to lower your shopping footprint.");
    }
    
    // General recommendations based on total
    if (emissions.total < DAILY_AVERAGE_KG) {
      recommendations.push("🌟 Great job! You're already below the average. Keep up the sustainable practices!");
    } else {
      recommendations.push("📊 Track your emissions daily to identify patterns and opportunities for improvement.");
    }
    
    return recommendations.slice(0, 5); // Return top 5 recommendations
  };

  const handleDownloadReport = () => {
    if (result === null) return;
    
    // Calculate individual emissions for AI recommendations
    const vehicleFactors = data.transport.vehicleType === "bike" ? emissionFactors.bike : emissionFactors.car;
    const carEmission = data.transport.carKm * vehicleFactors[data.transport.carType as keyof typeof vehicleFactors];
    const transitEmission = data.transport.publicTransit * emissionFactors.publicTransit;
    const flightEmission = data.transport.flights * emissionFactors.flight;
    const transportTotal = carEmission + transitEmission + flightEmission;
    
    let energyEmission = (data.energy.electricity * emissionFactors.electricity) + (data.energy.gas * emissionFactors.gas);
    if (data.energy.renewable) energyEmission *= 0.2;
    
    const dietEmission = emissionFactors.diet[data.lifestyle.diet as keyof typeof emissionFactors.diet];
    let shoppingEmission = data.lifestyle.shopping * emissionFactors.shopping;
    if (data.lifestyle.recycling) shoppingEmission *= 0.7;
    const lifestyleTotal = dietEmission + shoppingEmission;
    
    const aiRecommendations = generateAIRecommendations({
      transport: transportTotal,
      energy: energyEmission,
      lifestyle: lifestyleTotal,
      total: result,
    });
    
    const reportContent = `
ECOLENS CARBON FOOTPRINT REPORT
================================
Generated: ${format(new Date(), "PPP")}
Calculation Date: ${format(selectedDate, "PPP")}

SUMMARY
-------
Total Daily Emissions: ${result.toFixed(2)} kg CO₂

BREAKDOWN BY CATEGORY
---------------------
Transportation: ${transportTotal.toFixed(2)} kg CO₂
  - Vehicle Type: ${data.transport.vehicleType}
  - Distance: ${data.transport.carKm} km (${data.transport.carType})
  - Public Transport: ${data.transport.publicTransit} km
  - Flights: ${data.transport.flights} trips today

Energy: ${energyEmission.toFixed(2)} kg CO₂
  - Electricity: ${data.energy.electricity} kWh
  - Natural Gas: ${data.energy.gas} therms
  - Renewable Energy: ${data.energy.renewable ? "Yes" : "No"}

Lifestyle: ${lifestyleTotal.toFixed(2)} kg CO₂
  - Diet: ${data.lifestyle.diet}
  - Daily Shopping: ₹${data.lifestyle.shopping}
  - Active Recycling: ${data.lifestyle.recycling ? "Yes" : "No"}

COMPARISON
----------
Average person: ~${DAILY_AVERAGE_KG} kg CO₂/day
Your footprint: ${result.toFixed(2)} kg CO₂/day
${result <= DAILY_AVERAGE_KG ? "✓ Great job! You're below or at the average." : "△ There's room for improvement."}

AI-POWERED RECOMMENDATIONS
--------------------------
${aiRecommendations.map((rec, i) => `${i + 1}. ${rec}`).join('\n')}

================================
Report generated by EcoLens
Track. Reduce. Sustain.
`;

    const blob = new Blob([reportContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ecolens-report-${format(selectedDate, "yyyy-MM-dd")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Report Downloaded!",
      description: "Your carbon footprint report with AI recommendations has been saved.",
    });
  };

  const calculateEmissions = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to save calculations.",
        variant: "destructive",
      });
      return;
    }

    // Transport emissions (in kg CO₂)
    const vehicleFactors = data.transport.vehicleType === "bike" ? emissionFactors.bike : emissionFactors.car;
    const carEmission = data.transport.carKm * vehicleFactors[data.transport.carType as keyof typeof vehicleFactors];
    const transitEmission = data.transport.publicTransit * emissionFactors.publicTransit;
    const flightEmission = data.transport.flights * emissionFactors.flight;

    // Energy emissions (in kg CO₂)
    let energyEmission = (data.energy.electricity * emissionFactors.electricity) + (data.energy.gas * emissionFactors.gas);
    if (data.energy.renewable) energyEmission *= 0.2;

    // Lifestyle emissions (in kg CO₂)
    const dietEmission = emissionFactors.diet[data.lifestyle.diet as keyof typeof emissionFactors.diet];
    let shoppingEmission = data.lifestyle.shopping * emissionFactors.shopping;
    if (data.lifestyle.recycling) shoppingEmission *= 0.7;

    const total = carEmission + transitEmission + flightEmission + energyEmission + dietEmission + shoppingEmission;
    const roundedTotal = Math.round(total * 100) / 100;

    setResult(roundedTotal);

    // Save to database (storing in kg, but we save car_miles field as km for compatibility)
    setSaving(true);
    try {
      const { error } = await supabase.from("calculations").insert({
        user_id: user.id,
        calculation_date: format(selectedDate, "yyyy-MM-dd"),
        car_miles: data.transport.carKm, // This is now km
        car_type: data.transport.carType,
        vehicle_type: data.transport.vehicleType,
        public_transit: data.transport.publicTransit,
        flights: data.transport.flights,
        electricity: data.energy.electricity,
        gas: data.energy.gas,
        renewable: data.energy.renewable,
        diet: data.lifestyle.diet,
        shopping: data.lifestyle.shopping,
        recycling: data.lifestyle.recycling,
        total_emissions: roundedTotal,
      });

      if (error) throw error;

      toast({
        title: "Calculation Complete & Saved!",
        description: `Your daily carbon footprint for ${format(selectedDate, "PPP")} is ${roundedTotal.toFixed(2)} kg CO₂`,
      });

      // Refresh history
      if (historyRef.current) {
        historyRef.current.refetch();
      }
    } catch (error) {
      console.error("Error saving calculation:", error);
      toast({
        title: "Calculation Complete!",
        description: `Your footprint is ${roundedTotal.toFixed(2)} kg CO₂ (failed to save to history)`,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const categories = [
    { id: 1, name: "Transport", icon: Car, color: "text-eco-leaf" },
    { id: 2, name: "Energy", icon: Zap, color: "text-eco-ocean" },
    { id: 3, name: "Lifestyle", icon: ShoppingBag, color: "text-accent" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge variant="eco" className="mb-4">
              <Calculator className="w-4 h-4 mr-2" />
              Daily Carbon Calculator
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Calculate Your <span className="text-gradient-eco">Daily Carbon Footprint</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Track your daily CO₂ emissions in kilograms for accurate monitoring and meaningful insights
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
                        Enter your daily transport activities
                      </p>
                    </div>
                  </div>

                  {/* Date Picker */}
                  <div className="space-y-2">
                    <Label>Select Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !selectedDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={(date) => date && setSelectedDate(date)}
                          disabled={(date) => date > new Date()}
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="grid gap-6">
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="vehicleType">Vehicle Type</Label>
                        <Select
                          value={data.transport.vehicleType}
                          onValueChange={(value) =>
                            setData({
                              ...data,
                              transport: { ...data.transport, vehicleType: value },
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select vehicle" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="car">Car</SelectItem>
                            <SelectItem value="bike">Bike/Motorcycle</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="carKm">Daily distance (km)</Label>
                        <Input
                          id="carKm"
                          type="number"
                          placeholder="0"
                          value={data.transport.carKm || ""}
                          onChange={(e) =>
                            setData({
                              ...data,
                              transport: {
                                ...data.transport,
                                carKm: Number(e.target.value),
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="carType">Fuel type</Label>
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
                            <SelectItem value="petrol">Petrol</SelectItem>
                            <SelectItem value="diesel">Diesel</SelectItem>
                            <SelectItem value="electric">Electric</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="publicTransit">Public transport distance (km)</Label>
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
                      <Label>Number of flights today: {data.transport.flights}</Label>
                      <Slider
                        value={[data.transport.flights]}
                        onValueChange={([value]) =>
                          setData({
                            ...data,
                            transport: { ...data.transport, flights: value },
                          })
                        }
                        max={5}
                        step={1}
                        className="py-2"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>0</span>
                        <span>5</span>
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
                        Enter your daily home energy usage
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-6">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="electricity">Daily electricity (kWh)</Label>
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
                        <Label htmlFor="gas">Daily natural gas (therms)</Label>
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
                          <SelectItem value="meatHeavy">Non-Vegetarian</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="shopping">Daily spending on goods (₹)</Label>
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
                  <Button variant="hero" onClick={calculateEmissions} disabled={saving}>
                    {saving ? "Saving..." : "Calculate My Footprint"}
                    <Leaf className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {result !== null && (
            <Card variant="eco" className="animate-scale-in mb-8">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full gradient-eco flex items-center justify-center mx-auto mb-4 shadow-glow">
                    <Leaf className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Your Daily Carbon Footprint</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    for {format(selectedDate, "MMMM d, yyyy")}
                  </p>
                  <div className="text-5xl font-bold text-gradient-eco mb-2">
                    {result.toFixed(2)} kg
                  </div>
                  <p className="text-muted-foreground mb-4">CO₂ equivalent per day</p>
                  
                  <Badge 
                    variant={result <= DAILY_AVERAGE_KG ? "eco" : "secondary"} 
                    className="mb-6 text-sm px-4 py-1"
                  >
                    {result <= DAILY_AVERAGE_KG ? "Below Average" : "Above Average"}
                  </Badge>
                  
                  <div className="bg-muted/50 rounded-xl p-4 mb-6 flex items-start gap-3 text-left">
                    <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-muted-foreground">
                      <p>
                        The average person produces about <strong>{DAILY_AVERAGE_KG} kg of CO₂ per day</strong>. 
                        {result <= DAILY_AVERAGE_KG 
                          ? " Great job! You're below or at average." 
                          : " There's room for improvement - check out our recommendations!"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button variant="hero" onClick={handleViewRecommendations}>
                      View Dashboard
                    </Button>
                    <Button variant="outline" onClick={handleDownloadReport}>
                      Download Report
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Calculation History */}
          <CalculationHistory ref={historyRef} />
        </div>
      </main>
    </div>
  );
};

export default CalculatorPage;
