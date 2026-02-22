import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/layout/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Car, Zap, ShoppingBag, Leaf, Download } from "lucide-react";
import { format } from "date-fns";
import { toast } from "@/hooks/use-toast";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

interface Calculation {
  id: string;
  created_at: string;
  calculation_date: string;
  car_miles: number;
  car_type: string;
  vehicle_type: string;
  public_transit: number;
  flights: number;
  electricity: number;
  gas: number;
  renewable: boolean;
  diet: string;
  shopping: number;
  recycling: boolean;
  total_emissions: number;
}

// Emission factors in kg CO₂
const emissionFactors = {
  car: { petrol: 0.21, diesel: 0.18, electric: 0.05, gasoline: 0.21, hybrid: 0.12 },
  bike: { petrol: 0.05, diesel: 0.04, electric: 0.01, gasoline: 0.05, hybrid: 0.03 },
  publicTransit: 0.089,
  flight: 255,
  electricity: 0.42,
  gas: 2.0,
  diet: { vegan: 1.5, vegetarian: 1.7, mixed: 2.5, meatHeavy: 3.3 },
  shopping: 0.0003,
};

// Average daily emission benchmark in kg CO₂
const DAILY_AVERAGE_KG = 13;

const CalculationDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [calculation, setCalculation] = useState<Calculation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSessionAndFetch = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/");
        return;
      }

      if (!id) {
        navigate("/calculator");
        return;
      }

      const { data, error } = await supabase
        .from("calculations")
        .select("*")
        .eq("id", id)
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (error || !data) {
        navigate("/calculator");
        return;
      }

      setCalculation(data);
      setLoading(false);
    };

    checkSessionAndFetch();
  }, [id, navigate]);

  const generateAIRecommendations = (
    calc: Calculation,
    transportTotal: number,
    energyEmission: number,
    lifestyleTotal: number
  ) => {
    const recommendations: string[] = [];
    const totalEmissions = calc.total_emissions;
    
    // Transport recommendations
    if (transportTotal > 5) {
      recommendations.push("🚗 Consider carpooling or using public transport to reduce your transportation emissions.");
      if (calc.vehicle_type === "car" && calc.car_type !== "electric") {
        recommendations.push("⚡ Switching to an electric vehicle could significantly reduce your carbon footprint.");
      }
    }
    if (calc.flights > 0) {
      recommendations.push("✈️ Air travel has a high carbon impact. Consider video conferencing for meetings when possible.");
    }
    
    // Energy recommendations
    if (energyEmission > 3) {
      recommendations.push("💡 Reduce electricity usage by switching to LED bulbs and energy-efficient appliances.");
      if (!calc.renewable) {
        recommendations.push("🌱 Consider switching to a renewable energy provider or installing solar panels.");
      }
    }
    
    // Lifestyle recommendations
    if (calc.diet === "meatHeavy") {
      recommendations.push("🥗 Reducing meat consumption, especially beef, can significantly lower your carbon footprint.");
    } else if (calc.diet === "mixed") {
      recommendations.push("🥬 Try incorporating more plant-based meals into your diet for environmental benefits.");
    }
    
    if (!calc.recycling) {
      recommendations.push("♻️ Start recycling and composting to reduce waste and associated emissions.");
    }
    
    if (calc.shopping > 500) {
      recommendations.push("🛍️ Consider buying second-hand items or reducing overall consumption to lower your shopping footprint.");
    }
    
    // General recommendations based on total
    if (totalEmissions <= DAILY_AVERAGE_KG) {
      recommendations.push("🌟 Great job! You're at or below the average. Keep up the sustainable practices!");
    } else {
      recommendations.push("📊 Track your emissions daily to identify patterns and opportunities for improvement.");
    }
    
    return recommendations.slice(0, 5);
  };

  if (loading || !calculation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Calculate individual emissions for this calculation (in kg)
  const vehicleFactors = calculation.vehicle_type === "bike" ? emissionFactors.bike : emissionFactors.car;
  const carEmission = calculation.car_miles * (vehicleFactors[calculation.car_type as keyof typeof vehicleFactors] || 0.21);
  const transitEmission = calculation.public_transit * emissionFactors.publicTransit;
  const flightEmission = calculation.flights * emissionFactors.flight;
  const transportTotal = carEmission + transitEmission + flightEmission;

  let energyEmission = (calculation.electricity * emissionFactors.electricity) + (calculation.gas * emissionFactors.gas);
  if (calculation.renewable) energyEmission *= 0.2;

  const dietEmission = emissionFactors.diet[calculation.diet as keyof typeof emissionFactors.diet] || 2.5;
  let shoppingEmission = calculation.shopping * emissionFactors.shopping;
  if (calculation.recycling) shoppingEmission *= 0.7;
  const lifestyleTotal = dietEmission + shoppingEmission;

  const totalCalculated = transportTotal + energyEmission + lifestyleTotal;

  const categoryData = [
    { name: "Transport", value: Math.round((transportTotal / totalCalculated) * 100) || 0, color: "hsl(158, 64%, 32%)", emission: transportTotal.toFixed(2) },
    { name: "Energy", value: Math.round((energyEmission / totalCalculated) * 100) || 0, color: "hsl(185, 72%, 40%)", emission: energyEmission.toFixed(2) },
    { name: "Lifestyle", value: Math.round((lifestyleTotal / totalCalculated) * 100) || 0, color: "hsl(38, 92%, 50%)", emission: lifestyleTotal.toFixed(2) },
  ];

  const breakdownData = [
    { name: "Vehicle", value: carEmission, fill: "hsl(158, 64%, 32%)" },
    { name: "Public Transport", value: transitEmission, fill: "hsl(158, 64%, 42%)" },
    { name: "Flights", value: flightEmission, fill: "hsl(158, 64%, 52%)" },
    { name: "Electricity", value: calculation.electricity * emissionFactors.electricity * (calculation.renewable ? 0.2 : 1), fill: "hsl(185, 72%, 40%)" },
    { name: "Gas", value: calculation.gas * emissionFactors.gas * (calculation.renewable ? 0.2 : 1), fill: "hsl(185, 72%, 50%)" },
    { name: "Diet", value: dietEmission, fill: "hsl(38, 92%, 50%)" },
    { name: "Shopping", value: shoppingEmission, fill: "hsl(38, 92%, 60%)" },
  ].filter(item => item.value > 0);

  const aiRecommendations = generateAIRecommendations(calculation, transportTotal, energyEmission, lifestyleTotal);

  const handleDownloadReport = () => {
    // Strip emoji and special Unicode from recommendations for plain-text compatibility
    const sanitize = (text: string) =>
      text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}✓△₂★♻⚡]/gu, "").trim();

    const cleanRecommendations = aiRecommendations.map(r => sanitize(r));

    const reportContent = `
ECOLENS CARBON FOOTPRINT REPORT
================================
Generated: ${format(new Date(), "PPP")}
Calculation Date: ${format(new Date(calculation.calculation_date), "PPP")}

SUMMARY
-------
Total Daily Emissions: ${totalCalculated.toFixed(2)} kg CO2
Status: ${totalCalculated <= DAILY_AVERAGE_KG ? "Below Average" : "Above Average"}

BREAKDOWN BY CATEGORY
---------------------
Transportation: ${transportTotal.toFixed(2)} kg CO2 (${categoryData[0].value}%)
  - Vehicle Type: ${calculation.vehicle_type}
  - Distance: ${calculation.car_miles} km (${calculation.car_type})
  - Public Transport: ${calculation.public_transit} km
  - Flights: ${calculation.flights} trips

Energy: ${energyEmission.toFixed(2)} kg CO2 (${categoryData[1].value}%)
  - Electricity: ${calculation.electricity} kWh
  - Natural Gas: ${calculation.gas} therms
  - Renewable Energy: ${calculation.renewable ? "Yes" : "No"}

Lifestyle: ${lifestyleTotal.toFixed(2)} kg CO2 (${categoryData[2].value}%)
  - Diet: ${calculation.diet}
  - Daily Shopping: Rs.${calculation.shopping}
  - Active Recycling: ${calculation.recycling ? "Yes" : "No"}

DETAILED BREAKDOWN
------------------
${breakdownData.map(item => `- ${item.name}: ${item.value.toFixed(2)} kg CO2`).join('\n')}

COMPARISON
----------
Average person: ~${DAILY_AVERAGE_KG} kg CO2/day
Your footprint: ${totalCalculated.toFixed(2)} kg CO2/day
Difference: ${(totalCalculated - DAILY_AVERAGE_KG).toFixed(2)} kg ${totalCalculated <= DAILY_AVERAGE_KG ? "below" : "above"} average

AI-POWERED RECOMMENDATIONS
--------------------------
${cleanRecommendations.map((rec, i) => `${i + 1}. ${rec}`).join('\n')}

================================
Report generated by EcoLens
Track. Reduce. Sustain.
`;

    const blob = new Blob([reportContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ecolens-report-${format(new Date(calculation.calculation_date), "yyyy-MM-dd")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Report Downloaded!",
      description: "Your carbon footprint report with AI recommendations has been saved.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => navigate("/calculator")}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Calculator
            </Button>
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-16 h-16 rounded-full gradient-eco flex items-center justify-center">
                <Leaf className="w-8 h-8 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold">
                  <span className="text-gradient-eco">{totalCalculated.toFixed(2)} kg CO₂</span>
                </h1>
                <p className="text-muted-foreground">
                  Calculation for {format(new Date(calculation.calculation_date), "MMMM d, yyyy")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge
                  variant={totalCalculated <= DAILY_AVERAGE_KG ? "eco" : "secondary"}
                >
                  {totalCalculated <= DAILY_AVERAGE_KG ? "Below Average" : "Above Average"}
                </Badge>
                <Button onClick={handleDownloadReport} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download Report
                </Button>
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Category Breakdown Pie Chart */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Emissions by Category</CardTitle>
                <CardDescription>How your carbon footprint breaks down</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center">
                  <ResponsiveContainer width="50%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "0.5rem",
                        }}
                        formatter={(value: number, name: string, props: any) => [
                          `${value}% (${props.payload.emission} kg)`,
                          name,
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-3">
                    {categoryData.map((item) => (
                      <div key={item.name} className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm flex-1">{item.name}</span>
                        <span className="text-sm font-semibold">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Detailed Breakdown Bar Chart */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Detailed Breakdown</CardTitle>
                <CardDescription>Emissions by individual activity (kg CO₂)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={breakdownData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis
                        type="number"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickFormatter={(value) => `${value.toFixed(1)}kg`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        width={100}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "0.5rem",
                        }}
                        formatter={(value: number) => [`${value.toFixed(2)} kg CO₂`, "Emissions"]}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Input Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Transport Summary */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="w-5 h-5 text-eco-leaf" />
                  Transport
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vehicle Distance</span>
                  <span className="font-medium">{calculation.car_miles} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vehicle Type</span>
                  <span className="font-medium capitalize">{calculation.vehicle_type} ({calculation.car_type})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Public Transport</span>
                  <span className="font-medium">{calculation.public_transit} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Flights</span>
                  <span className="font-medium">{calculation.flights} trips</span>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex justify-between font-semibold text-eco-leaf">
                    <span>Total</span>
                    <span>{transportTotal.toFixed(2)} kg CO₂</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Energy Summary */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-eco-ocean" />
                  Energy
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Electricity</span>
                  <span className="font-medium">{calculation.electricity} kWh</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Natural Gas</span>
                  <span className="font-medium">{calculation.gas} therms</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Renewable Energy</span>
                  <Badge variant={calculation.renewable ? "eco" : "secondary"}>
                    {calculation.renewable ? "Yes" : "No"}
                  </Badge>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex justify-between font-semibold text-eco-ocean">
                    <span>Total</span>
                    <span>{energyEmission.toFixed(2)} kg CO₂</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Lifestyle Summary */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-accent" />
                  Lifestyle
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Diet Type</span>
                  <span className="font-medium capitalize">{calculation.diet}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shopping</span>
                  <span className="font-medium">₹{calculation.shopping}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active Recycling</span>
                  <Badge variant={calculation.recycling ? "eco" : "secondary"}>
                    {calculation.recycling ? "Yes" : "No"}
                  </Badge>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex justify-between font-semibold text-accent">
                    <span>Total</span>
                    <span>{lifestyleTotal.toFixed(2)} kg CO₂</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Recommendations */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Leaf className="w-5 h-5 text-primary" />
                AI-Powered Recommendations
              </CardTitle>
              <CardDescription>
                Personalized suggestions based on your emission data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {aiRecommendations.map((recommendation, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                  >
                    <span className="text-sm">{recommendation}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default CalculationDetail;
