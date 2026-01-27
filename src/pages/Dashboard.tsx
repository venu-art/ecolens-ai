import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Leaf } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from "date-fns";

interface Calculation {
  id: string;
  calculation_date: string;
  car_miles: number;
  car_type: string;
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

const emissionFactors = {
  car: { gasoline: 0.21, diesel: 0.18, hybrid: 0.12, electric: 0.05 },
  publicTransit: 0.089,
  flight: 0.255,
  electricity: 0.42,
  gas: 2.0,
  diet: { vegan: 1.5, vegetarian: 1.7, mixed: 2.5, meatHeavy: 3.3 },
  shopping: 0.02,
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [calculations, setCalculations] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSessionAndFetch = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/");
        return;
      }

      const { data, error } = await supabase
        .from("calculations")
        .select("*")
        .eq("user_id", session.user.id)
        .order("calculation_date", { ascending: true });

      if (error) {
        console.error("Error fetching calculations:", error);
      } else {
        setCalculations(data || []);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (calculations.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-20 pb-16">
          <div className="container mx-auto px-4 text-center">
            <div className="w-20 h-20 rounded-full gradient-eco flex items-center justify-center mx-auto mb-4">
              <Leaf className="w-10 h-10 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold mb-4">
              Your <span className="text-gradient-eco">Carbon Dashboard</span>
            </h1>
            <p className="text-muted-foreground mb-8">
              No calculation data yet. Complete a calculation to see your dashboard.
            </p>
            <button
              onClick={() => navigate("/calculator")}
              className="px-6 py-3 rounded-full gradient-eco text-primary-foreground font-medium"
            >
              Start Calculating
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Calculate aggregated data for charts
  const calculateEmissions = (calc: Calculation) => {
    const carEmission =
      (calc.car_miles * emissionFactors.car[calc.car_type as keyof typeof emissionFactors.car]) / 1000;
    const transitEmission = (calc.public_transit * emissionFactors.publicTransit) / 1000;
    const flightEmission = calc.flights * emissionFactors.flight;
    const transportTotal = carEmission + transitEmission + flightEmission;

    let energyEmission =
      (calc.electricity * emissionFactors.electricity) / 1000 +
      (calc.gas * emissionFactors.gas) / 1000;
    if (calc.renewable) energyEmission *= 0.2;

    const dietEmission = emissionFactors.diet[calc.diet as keyof typeof emissionFactors.diet] / 12;
    let shoppingEmission = calc.shopping * emissionFactors.shopping;
    if (calc.recycling) shoppingEmission *= 0.7;
    const lifestyleTotal = dietEmission + shoppingEmission;

    return { transportTotal, energyEmission, lifestyleTotal };
  };

  // Monthly trend data
  const monthlyData = calculations.slice(-10).map((calc) => ({
    date: format(new Date(calc.calculation_date), "MMM d"),
    emissions: calc.total_emissions,
  }));

  // Category breakdown (aggregate of all calculations)
  const totals = calculations.reduce(
    (acc, calc) => {
      const { transportTotal, energyEmission, lifestyleTotal } = calculateEmissions(calc);
      return {
        transport: acc.transport + transportTotal,
        energy: acc.energy + energyEmission,
        lifestyle: acc.lifestyle + lifestyleTotal,
      };
    },
    { transport: 0, energy: 0, lifestyle: 0 }
  );

  const totalEmissions = totals.transport + totals.energy + totals.lifestyle;

  const categoryData = [
    { name: "Transport", value: Math.round((totals.transport / totalEmissions) * 100) || 0, color: "hsl(158, 64%, 32%)" },
    { name: "Energy", value: Math.round((totals.energy / totalEmissions) * 100) || 0, color: "hsl(185, 72%, 40%)" },
    { name: "Lifestyle", value: Math.round((totals.lifestyle / totalEmissions) * 100) || 0, color: "hsl(38, 92%, 50%)" },
  ];

  // Weekly breakdown - only show days with actual data
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const weeklyData = weekDays
    .map((day) => {
      const dayCalcs = calculations.filter((calc) =>
        isSameDay(new Date(calc.calculation_date), day)
      );

      if (dayCalcs.length === 0) {
        return null;
      }

      const dayTotals = dayCalcs.reduce(
        (acc, calc) => {
          const { transportTotal, energyEmission, lifestyleTotal } = calculateEmissions(calc);
          return {
            transport: acc.transport + transportTotal,
            energy: acc.energy + energyEmission,
            lifestyle: acc.lifestyle + lifestyleTotal,
          };
        },
        { transport: 0, energy: 0, lifestyle: 0 }
      );

      return {
        day: format(day, "EEE"),
        date: format(day, "MMM d"),
        transport: Number(dayTotals.transport.toFixed(3)),
        energy: Number(dayTotals.energy.toFixed(3)),
        lifestyle: Number(dayTotals.lifestyle.toFixed(3)),
      };
    })
    .filter((item) => item !== null);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Your <span className="text-gradient-eco">Carbon Dashboard</span>
            </h1>
            <p className="text-muted-foreground">
              Visualizations based on your {calculations.length} calculation{calculations.length !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Trend Chart */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Emissions Trend</CardTitle>
                <CardDescription>Your CO₂ emissions over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis
                        dataKey="date"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                      />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickFormatter={(value) => `${value}t`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "0.5rem",
                        }}
                        formatter={(value: number) => [`${value} tons`, "CO₂"]}
                      />
                      <Line
                        type="monotone"
                        dataKey="emissions"
                        stroke="hsl(158, 64%, 32%)"
                        strokeWidth={3}
                        dot={{ fill: "hsl(158, 64%, 32%)", strokeWidth: 2 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Category Breakdown */}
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
                        formatter={(value: number) => [`${value}%`, ""]}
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
          </div>

          {/* Weekly Breakdown */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Weekly Activity Breakdown</CardTitle>
              <CardDescription>
                Your emissions by category this week (only showing days with data)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {weeklyData.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickFormatter={(value) => `${value}t`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "0.5rem",
                        }}
                        formatter={(value: number) => [`${value} tons`, ""]}
                      />
                      <Bar dataKey="transport" stackId="a" fill="hsl(158, 64%, 32%)" name="Transport" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="energy" stackId="a" fill="hsl(185, 72%, 40%)" name="Energy" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="lifestyle" stackId="a" fill="hsl(38, 92%, 50%)" name="Lifestyle" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  <p>No calculations recorded this week</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
