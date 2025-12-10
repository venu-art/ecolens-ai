import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Car,
  Zap,
  ShoppingBag,
  UtensilsCrossed,
  ArrowDown,
  ArrowUp,
  Leaf,
  Target,
  TrendingDown,
  Calendar,
  Brain,
} from "lucide-react";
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

// Mock data
const monthlyData = [
  { month: "Jan", emissions: 2.4 },
  { month: "Feb", emissions: 2.2 },
  { month: "Mar", emissions: 2.5 },
  { month: "Apr", emissions: 2.1 },
  { month: "May", emissions: 1.9 },
  { month: "Jun", emissions: 1.7 },
];

const categoryData = [
  { name: "Transport", value: 35, color: "hsl(158, 64%, 32%)" },
  { name: "Energy", value: 28, color: "hsl(185, 72%, 40%)" },
  { name: "Food", value: 22, color: "hsl(38, 92%, 50%)" },
  { name: "Shopping", value: 15, color: "hsl(28, 35%, 45%)" },
];

const weeklyData = [
  { day: "Mon", transport: 0.4, energy: 0.3, food: 0.2 },
  { day: "Tue", transport: 0.5, energy: 0.2, food: 0.3 },
  { day: "Wed", transport: 0.3, energy: 0.4, food: 0.2 },
  { day: "Thu", transport: 0.6, energy: 0.3, food: 0.2 },
  { day: "Fri", transport: 0.4, energy: 0.3, food: 0.4 },
  { day: "Sat", transport: 0.2, energy: 0.5, food: 0.3 },
  { day: "Sun", transport: 0.1, energy: 0.4, food: 0.4 },
];

const recommendations = [
  {
    id: 1,
    title: "Switch to public transport",
    description: "Using public transport instead of driving could reduce your emissions by 30%",
    savings: "0.8 tons/year",
    category: "Transport",
  },
  {
    id: 2,
    title: "Switch to renewable energy",
    description: "Changing to a green energy provider could eliminate most of your home emissions",
    savings: "1.2 tons/year",
    category: "Energy",
  },
  {
    id: 3,
    title: "Reduce meat consumption",
    description: "Eating plant-based meals 3 days a week could significantly lower your food footprint",
    savings: "0.4 tons/year",
    category: "Food",
  },
];

const Dashboard = () => {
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
              Track your environmental impact and discover ways to reduce it
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card variant="stat">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Leaf className="w-6 h-6 text-primary" />
                  </div>
                  <Badge variant="leaf" className="flex items-center gap-1">
                    <ArrowDown className="w-3 h-3" />
                    12%
                  </Badge>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground">Total CO₂ This Month</p>
                  <p className="text-2xl font-bold">1.7 tons</p>
                </div>
              </CardContent>
            </Card>

            <Card variant="stat">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center">
                    <TrendingDown className="w-6 h-6 text-secondary" />
                  </div>
                  <Badge variant="ocean" className="flex items-center gap-1">
                    <ArrowDown className="w-3 h-3" />
                    8%
                  </Badge>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground">vs Last Month</p>
                  <p className="text-2xl font-bold">-0.2 tons</p>
                </div>
              </CardContent>
            </Card>

            <Card variant="stat">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                    <Target className="w-6 h-6 text-accent" />
                  </div>
                  <Badge variant="gold">On Track</Badge>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground">Monthly Goal</p>
                  <p className="text-2xl font-bold">85% Complete</p>
                </div>
                <Progress value={85} variant="eco" className="mt-2 h-2" />
              </CardContent>
            </Card>

            <Card variant="stat">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-12 h-12 rounded-xl bg-eco-earth/10 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-eco-earth" />
                  </div>
                  <Badge variant="earth">Active</Badge>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground">Tracking Days</p>
                  <p className="text-2xl font-bold">42 Days</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Trend Chart */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Emissions Trend</CardTitle>
                <CardDescription>Your CO₂ emissions over the last 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis
                        dataKey="month"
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
          <Card variant="elevated" className="mb-8">
            <CardHeader>
              <CardTitle>Weekly Activity Breakdown</CardTitle>
              <CardDescription>Your emissions by category this week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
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
                    />
                    <Bar dataKey="transport" stackId="a" fill="hsl(158, 64%, 32%)" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="energy" stackId="a" fill="hsl(185, 72%, 40%)" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="food" stackId="a" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl gradient-eco flex items-center justify-center">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">AI Recommendations</h2>
                <p className="text-sm text-muted-foreground">
                  Personalized suggestions to reduce your footprint
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendations.map((rec, index) => (
                <Card
                  key={rec.id}
                  variant="eco"
                  className="opacity-0 animate-fade-in-up"
                  style={{
                    animationDelay: `${index * 100}ms`,
                    animationFillMode: "forwards",
                  }}
                >
                  <CardHeader>
                    <Badge
                      variant={
                        rec.category === "Transport"
                          ? "leaf"
                          : rec.category === "Energy"
                          ? "ocean"
                          : "earth"
                      }
                      className="w-fit mb-2"
                    >
                      {rec.category}
                    </Badge>
                    <CardTitle className="text-lg">{rec.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">{rec.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-primary">
                        Save {rec.savings}
                      </span>
                      <Button size="sm" variant="outline">
                        Learn More
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
