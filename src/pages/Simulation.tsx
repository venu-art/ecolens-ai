import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Lightbulb,
  Car,
  Train,
  Zap,
  Flame,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  ArrowRight,
  Leaf,
  RefreshCw,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

// Emission factors (kg CO2 per unit)
const EMISSION_FACTORS = {
  transport: {
    petrol: 0.21, // kg CO2 per km
    diesel: 0.17,
    electric: 0.05,
    bike: 0.02,
    publicTransport: 0.089, // kg CO2 per km
    flight: 255, // kg CO2 per flight (average domestic)
  },
  energy: {
    electricity: 0.5, // kg CO2 per kWh
    electricityRenewable: 0.1,
    gas: 2.0, // kg CO2 per cubic meter
  },
  lifestyle: {
    vegan: 2.89, // kg CO2 per day
    vegetarian: 3.81,
    pescatarian: 3.91,
    mixed: 5.63,
    shopping: 0.01, // kg CO2 per ₹
  },
};

interface SimulationState {
  vehicleDistance: number;
  vehicleType: string;
  fuelType: string;
  publicTransport: number;
  electricity: number;
  renewable: boolean;
  gas: number;
  diet: string;
  shopping: number;
}

const SimulationPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [hasData, setHasData] = useState(false);
  const [storedTotalEmissions, setStoredTotalEmissions] = useState<number | null>(null);

  // Current (baseline) values - fetched from user's latest calculation
  const [baselineValues, setBaselineValues] = useState<SimulationState>({
    vehicleDistance: 0,
    vehicleType: "car",
    fuelType: "petrol",
    publicTransport: 0,
    electricity: 0,
    renewable: false,
    gas: 0,
    diet: "mixed",
    shopping: 0,
  });

  // What-if simulation values
  const [whatIfValues, setWhatIfValues] = useState<SimulationState>({
    vehicleDistance: 0,
    vehicleType: "car",
    fuelType: "petrol",
    publicTransport: 0,
    electricity: 0,
    renewable: false,
    gas: 0,
    diet: "mixed",
    shopping: 0,
  });

  useEffect(() => {
    const checkSessionAndFetch = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/");
        return;
      }

      // Fetch user's latest calculation as baseline
      const { data: latestCalc } = await supabase
        .from("calculations")
        .select("*")
        .eq("user_id", session.user.id)
        .order("calculation_date", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestCalc) {
        setHasData(true);
        setStoredTotalEmissions(latestCalc.total_emissions);
        const baseline: SimulationState = {
          vehicleDistance: latestCalc.car_miles ?? 0,
          vehicleType: latestCalc.vehicle_type || "car",
          fuelType: latestCalc.car_type || "petrol",
          publicTransport: latestCalc.public_transit ?? 0,
          electricity: latestCalc.electricity ?? 0,
          renewable: latestCalc.renewable || false,
          gas: latestCalc.gas ?? 0,
          diet: latestCalc.diet || "mixed",
          shopping: latestCalc.shopping ?? 0,
        };
        setBaselineValues(baseline);
        setWhatIfValues(baseline);
      }

      setLoading(false);
    };

    checkSessionAndFetch();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!session) {
          navigate("/");
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [navigate]);

  // Calculate emissions for a given state
  const calculateEmissions = (state: SimulationState) => {
    // Transport
    const vehicleFactor = state.vehicleType === "bike" 
      ? EMISSION_FACTORS.transport.bike 
      : EMISSION_FACTORS.transport[state.fuelType as keyof typeof EMISSION_FACTORS.transport] || EMISSION_FACTORS.transport.petrol;
    const transportEmissions = 
      (state.vehicleDistance * vehicleFactor) +
      (state.publicTransport * EMISSION_FACTORS.transport.publicTransport);

    // Energy
    const electricityFactor = state.renewable 
      ? EMISSION_FACTORS.energy.electricityRenewable 
      : EMISSION_FACTORS.energy.electricity;
    const energyEmissions = 
      (state.electricity * electricityFactor) +
      (state.gas * EMISSION_FACTORS.energy.gas);

    // Lifestyle
    const dietEmissions = EMISSION_FACTORS.lifestyle[state.diet as keyof typeof EMISSION_FACTORS.lifestyle] || EMISSION_FACTORS.lifestyle.mixed;
    const lifestyleEmissions = dietEmissions + (state.shopping * EMISSION_FACTORS.lifestyle.shopping);

    return {
      transport: transportEmissions,
      energy: energyEmissions,
      lifestyle: lifestyleEmissions,
      total: transportEmissions + energyEmissions + lifestyleEmissions,
    };
  };

  const baselineEmissionsCalc = useMemo(() => calculateEmissions(baselineValues), [baselineValues]);
  const whatIfEmissions = useMemo(() => calculateEmissions(whatIfValues), [whatIfValues]);

  // Use the stored total_emissions from DB as the authoritative baseline total
  // to avoid recalculation inconsistencies. Category breakdowns still use calculated values.
  const baselineEmissions = useMemo(() => ({
    ...baselineEmissionsCalc,
    total: storedTotalEmissions ?? baselineEmissionsCalc.total,
  }), [baselineEmissionsCalc, storedTotalEmissions]);

  const difference = whatIfEmissions.total - baselineEmissions.total;
  const percentageChange = baselineEmissions.total > 0 
    ? ((difference / baselineEmissions.total) * 100)
    : 0;

  const isReduction = difference < 0;

  const handleReset = () => {
    setWhatIfValues({ ...baselineValues });
  };

  // Generate insight message
  const getInsightMessage = () => {
    if (Math.abs(difference) < 0.1) {
      return "Your changes have minimal impact. Try adjusting more parameters!";
    }

    const changes: string[] = [];
    
    if (whatIfValues.vehicleDistance !== baselineValues.vehicleDistance) {
      const vehicleDiff = baselineValues.vehicleDistance - whatIfValues.vehicleDistance;
      if (vehicleDiff > 0) {
        changes.push(`reducing vehicle travel by ${vehicleDiff} km`);
      }
    }
    
    if (whatIfValues.fuelType !== baselineValues.fuelType) {
      changes.push(`switching to ${whatIfValues.fuelType} fuel`);
    }
    
    if (whatIfValues.renewable !== baselineValues.renewable && whatIfValues.renewable) {
      changes.push("using renewable energy");
    }
    
    if (whatIfValues.diet !== baselineValues.diet) {
      changes.push(`switching to a ${whatIfValues.diet} diet`);
    }
    
    if (whatIfValues.publicTransport > baselineValues.publicTransport) {
      changes.push("increasing public transport usage");
    }

    if (changes.length === 0) {
      return isReduction 
        ? `Great choice! You can save ${Math.abs(difference).toFixed(2)} kg CO₂ daily.`
        : `This would increase your emissions by ${difference.toFixed(2)} kg CO₂ daily.`;
    }

    return isReduction
      ? `By ${changes.join(" and ")}, you can save ${Math.abs(difference).toFixed(2)} kg of CO₂ daily (${Math.abs(percentageChange).toFixed(1)}% reduction).`
      : `${changes.join(" and ")} would increase emissions by ${difference.toFixed(2)} kg CO₂ daily.`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!hasData) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-20 pb-16">
          <div className="container mx-auto px-4">
            <div className="text-center py-20 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Lightbulb className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-3">No Calculation Found</h2>
              <p className="text-muted-foreground mb-6">
                Please complete your first carbon footprint calculation before using the What-If Simulation.
              </p>
              <Button onClick={() => navigate("/calculator")} className="gradient-eco text-primary-foreground">
                Go to Calculator
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge variant="eco" className="mb-4">
              <Lightbulb className="w-4 h-4 mr-2" />
              What-If Simulation
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Explore <span className="text-gradient-eco">Your Impact</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              See how small changes in your daily habits can reduce your carbon footprint. 
              Adjust the sliders below to simulate different scenarios.
            </p>
          </div>

          {/* Comparison Summary */}
          <Card variant="elevated" className="mb-8">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                {/* Current Emissions */}
                <div className="text-center p-4 rounded-xl bg-muted/50">
                  <p className="text-sm text-muted-foreground mb-1">Current Emissions</p>
                  <p className="text-3xl font-bold">{baselineEmissions.total.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">kg CO₂/day</p>
                </div>

                {/* Arrow with change indicator */}
                <div className="text-center">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
                    isReduction ? "bg-primary/10 text-primary" : difference > 0 ? "bg-destructive/10 text-destructive" : "bg-muted"
                  }`}>
                    {isReduction ? (
                      <TrendingDown className="w-5 h-5" />
                    ) : difference > 0 ? (
                      <TrendingUp className="w-5 h-5" />
                    ) : (
                      <ArrowRight className="w-5 h-5" />
                    )}
                    <span className="font-semibold">
                      {isReduction ? "-" : difference > 0 ? "+" : ""}{Math.abs(percentageChange).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    {isReduction ? "Reduction" : difference > 0 ? "Increase" : "No change"}
                  </p>
                </div>

                {/* What-If Emissions */}
                <div className={`text-center p-4 rounded-xl ${
                  isReduction ? "bg-primary/10" : difference > 0 ? "bg-destructive/10" : "bg-muted/50"
                }`}>
                  <p className="text-sm text-muted-foreground mb-1">What-If Emissions</p>
                  <p className={`text-3xl font-bold ${isReduction ? "text-primary" : difference > 0 ? "text-destructive" : ""}`}>
                    {whatIfEmissions.total.toFixed(2)}
                  </p>
                  <p className="text-sm text-muted-foreground">kg CO₂/day</p>
                </div>
              </div>

              {/* Insight Message */}
              <div className={`mt-6 p-4 rounded-xl border-2 ${
                isReduction ? "border-primary/30 bg-primary/5" : difference > 0 ? "border-destructive/30 bg-destructive/5" : "border-border bg-muted/30"
              }`}>
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-full ${isReduction ? "bg-primary/10" : "bg-muted"}`}>
                    <Leaf className={`w-5 h-5 ${isReduction ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <p className={`text-sm ${isReduction ? "text-primary" : ""}`}>
                    {getInsightMessage()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* Transport */}
            <Card variant="stat">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <Car className="w-5 h-5 text-eco-ocean" />
                  <span className="font-semibold">Transport</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Current</span>
                    <span>{baselineEmissions.transport.toFixed(2)} kg</span>
                  </div>
                  <Progress 
                    value={(baselineEmissions.transport / Math.max(baselineEmissions.total, 1)) * 100} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">What-If</span>
                    <span className={whatIfEmissions.transport < baselineEmissions.transport ? "text-primary" : ""}>
                      {whatIfEmissions.transport.toFixed(2)} kg
                    </span>
                  </div>
                  <Progress 
                    value={(whatIfEmissions.transport / Math.max(whatIfEmissions.total, 1)) * 100} 
                    className="h-2 [&>div]:bg-eco-ocean"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Energy */}
            <Card variant="stat">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-5 h-5 text-eco-gold" />
                  <span className="font-semibold">Energy</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Current</span>
                    <span>{baselineEmissions.energy.toFixed(2)} kg</span>
                  </div>
                  <Progress 
                    value={(baselineEmissions.energy / Math.max(baselineEmissions.total, 1)) * 100} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">What-If</span>
                    <span className={whatIfEmissions.energy < baselineEmissions.energy ? "text-primary" : ""}>
                      {whatIfEmissions.energy.toFixed(2)} kg
                    </span>
                  </div>
                  <Progress 
                    value={(whatIfEmissions.energy / Math.max(whatIfEmissions.total, 1)) * 100} 
                    className="h-2 [&>div]:bg-eco-gold"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Lifestyle */}
            <Card variant="stat">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <ShoppingBag className="w-5 h-5 text-eco-leaf" />
                  <span className="font-semibold">Lifestyle</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Current</span>
                    <span>{baselineEmissions.lifestyle.toFixed(2)} kg</span>
                  </div>
                  <Progress 
                    value={(baselineEmissions.lifestyle / Math.max(baselineEmissions.total, 1)) * 100} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">What-If</span>
                    <span className={whatIfEmissions.lifestyle < baselineEmissions.lifestyle ? "text-primary" : ""}>
                      {whatIfEmissions.lifestyle.toFixed(2)} kg
                    </span>
                  </div>
                  <Progress 
                    value={(whatIfEmissions.lifestyle / Math.max(whatIfEmissions.total, 1)) * 100} 
                    className="h-2 [&>div]:bg-eco-leaf"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Simulation Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Transport Controls */}
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="w-5 h-5 text-eco-ocean" />
                  Transportation
                </CardTitle>
                <CardDescription>Adjust your daily travel habits</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Vehicle Distance */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Label>Vehicle Distance</Label>
                    <span className="text-sm font-medium">{whatIfValues.vehicleDistance} km/day</span>
                  </div>
                  <Slider
                    value={[whatIfValues.vehicleDistance]}
                    onValueChange={([value]) => setWhatIfValues(prev => ({ ...prev, vehicleDistance: value }))}
                    max={100}
                    step={1}
                    className="[&>span:first-child]:bg-eco-ocean/20 [&_[role=slider]]:bg-eco-ocean"
                  />
                </div>

                {/* Vehicle Type */}
                <div className="space-y-2">
                  <Label>Vehicle Type</Label>
                  <Select
                    value={whatIfValues.vehicleType}
                    onValueChange={(value) => setWhatIfValues(prev => ({ ...prev, vehicleType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="car">Car</SelectItem>
                      <SelectItem value="bike">Bike (Motor)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Fuel Type */}
                <div className="space-y-2">
                  <Label>Fuel Type</Label>
                  <Select
                    value={whatIfValues.fuelType}
                    onValueChange={(value) => setWhatIfValues(prev => ({ ...prev, fuelType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="petrol">Petrol</SelectItem>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="electric">Electric</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Public Transport */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Label className="flex items-center gap-2">
                      <Train className="w-4 h-4" />
                      Public Transport
                    </Label>
                    <span className="text-sm font-medium">{whatIfValues.publicTransport} km/day</span>
                  </div>
                  <Slider
                    value={[whatIfValues.publicTransport]}
                    onValueChange={([value]) => setWhatIfValues(prev => ({ ...prev, publicTransport: value }))}
                    max={50}
                    step={1}
                    className="[&>span:first-child]:bg-primary/20"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Energy Controls */}
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-eco-gold" />
                  Energy
                </CardTitle>
                <CardDescription>Modify your energy consumption</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Electricity */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Label className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Electricity
                    </Label>
                    <span className="text-sm font-medium">{whatIfValues.electricity} kWh/day</span>
                  </div>
                  <Slider
                    value={[whatIfValues.electricity]}
                    onValueChange={([value]) => setWhatIfValues(prev => ({ ...prev, electricity: value }))}
                    max={50}
                    step={1}
                    className="[&>span:first-child]:bg-eco-gold/20 [&_[role=slider]]:bg-eco-gold"
                  />
                </div>

                {/* Renewable Energy */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-primary/10">
                      <Leaf className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <Label className="cursor-pointer">Renewable Energy</Label>
                      <p className="text-xs text-muted-foreground">Use green energy sources</p>
                    </div>
                  </div>
                  <Switch
                    checked={whatIfValues.renewable}
                    onCheckedChange={(checked) => setWhatIfValues(prev => ({ ...prev, renewable: checked }))}
                  />
                </div>

                {/* Gas */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Label className="flex items-center gap-2">
                      <Flame className="w-4 h-4" />
                      Natural Gas
                    </Label>
                    <span className="text-sm font-medium">{whatIfValues.gas} m³/day</span>
                  </div>
                  <Slider
                    value={[whatIfValues.gas]}
                    onValueChange={([value]) => setWhatIfValues(prev => ({ ...prev, gas: value }))}
                    max={20}
                    step={0.5}
                    className="[&>span:first-child]:bg-eco-coral/20 [&_[role=slider]]:bg-eco-coral"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Lifestyle Controls */}
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-eco-leaf" />
                  Lifestyle
                </CardTitle>
                <CardDescription>Change your lifestyle choices</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Diet */}
                <div className="space-y-2">
                  <Label>Diet Type</Label>
                  <Select
                    value={whatIfValues.diet}
                    onValueChange={(value) => setWhatIfValues(prev => ({ ...prev, diet: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vegan">Vegan (Lowest impact)</SelectItem>
                      <SelectItem value="vegetarian">Vegetarian</SelectItem>
                      <SelectItem value="pescatarian">Pescatarian</SelectItem>
                      <SelectItem value="mixed">Mixed/Omnivore</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Diet CO₂: {EMISSION_FACTORS.lifestyle[whatIfValues.diet as keyof typeof EMISSION_FACTORS.lifestyle] || 5.63} kg/day
                  </p>
                </div>

                {/* Shopping */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Label>Daily Spending</Label>
                    <span className="text-sm font-medium">₹{whatIfValues.shopping}/day</span>
                  </div>
                  <Slider
                    value={[whatIfValues.shopping]}
                    onValueChange={([value]) => setWhatIfValues(prev => ({ ...prev, shopping: value }))}
                    max={5000}
                    step={50}
                    className="[&>span:first-child]:bg-eco-leaf/20 [&_[role=slider]]:bg-eco-leaf"
                  />
                </div>

                {/* Reset Button */}
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={handleReset}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reset to Current Values
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Note */}
          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              💡 This simulation is for visualization only. Changes are not saved unless you create a new calculation.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SimulationPage;
