import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Medal,
  Star,
  Leaf,
  Zap,
  Car,
  Recycle,
  Heart,
  Target,
  Calendar,
  TrendingDown,
  Users,
  Crown,
  Lock,
} from "lucide-react";

interface BadgeType {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  earned: boolean;
  progress?: number;
  earnedDate?: string;
}

const badges: BadgeType[] = [
  {
    id: "first-calc",
    name: "First Steps",
    description: "Complete your first carbon calculation",
    icon: Leaf,
    color: "text-eco-leaf",
    bgColor: "bg-eco-leaf/10",
    earned: true,
    earnedDate: "Oct 15, 2024",
  },
  {
    id: "week-streak",
    name: "Week Warrior",
    description: "Track your emissions for 7 consecutive days",
    icon: Calendar,
    color: "text-primary",
    bgColor: "bg-primary/10",
    earned: true,
    earnedDate: "Oct 22, 2024",
  },
  {
    id: "carbon-cutter",
    name: "Carbon Cutter",
    description: "Reduce your emissions by 10% from your baseline",
    icon: TrendingDown,
    color: "text-eco-ocean",
    bgColor: "bg-eco-ocean/10",
    earned: true,
    earnedDate: "Nov 5, 2024",
  },
  {
    id: "green-commuter",
    name: "Green Commuter",
    description: "Use public transport for a full week",
    icon: Car,
    color: "text-secondary",
    bgColor: "bg-secondary/10",
    earned: false,
    progress: 65,
  },
  {
    id: "energy-saver",
    name: "Energy Saver",
    description: "Reduce home energy usage by 15%",
    icon: Zap,
    color: "text-accent",
    bgColor: "bg-accent/10",
    earned: false,
    progress: 40,
  },
  {
    id: "recycler",
    name: "Recycling Champion",
    description: "Maintain recycling habits for 30 days",
    icon: Recycle,
    color: "text-eco-earth",
    bgColor: "bg-eco-earth/10",
    earned: false,
    progress: 80,
  },
  {
    id: "month-streak",
    name: "Month Master",
    description: "Track emissions for 30 consecutive days",
    icon: Trophy,
    color: "text-eco-gold",
    bgColor: "bg-eco-gold/10",
    earned: false,
    progress: 42,
  },
  {
    id: "eco-warrior",
    name: "Eco Warrior",
    description: "Achieve all beginner badges",
    icon: Medal,
    color: "text-eco-coral",
    bgColor: "bg-eco-coral/10",
    earned: false,
    progress: 0,
  },
];

const leaderboard = [
  { rank: 1, name: "EcoChampion", reduction: 42, avatar: "🌟" },
  { rank: 2, name: "GreenWarrior", reduction: 38, avatar: "🌱" },
  { rank: 3, name: "PlanetSaver", reduction: 35, avatar: "🌍" },
  { rank: 4, name: "You", reduction: 28, avatar: "👤", isCurrentUser: true },
  { rank: 5, name: "ClimateHero", reduction: 25, avatar: "🦸" },
  { rank: 6, name: "EcoFriendly", reduction: 22, avatar: "♻️" },
  { rank: 7, name: "TreeHugger", reduction: 20, avatar: "🌳" },
  { rank: 8, name: "SustainableSam", reduction: 18, avatar: "🍃" },
];

const goals = [
  {
    id: 1,
    title: "Reduce transport emissions by 20%",
    current: 15,
    target: 20,
    deadline: "Dec 2024",
  },
  {
    id: 2,
    title: "Switch to green energy provider",
    current: 0,
    target: 1,
    deadline: "Jan 2025",
  },
  {
    id: 3,
    title: "Plant 5 trees",
    current: 2,
    target: 5,
    deadline: "Mar 2025",
  },
];

const AchievementsPage = () => {
  const earnedBadges = badges.filter((b) => b.earned);
  const inProgressBadges = badges.filter((b) => !b.earned);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge variant="gold" className="mb-4">
              <Trophy className="w-4 h-4 mr-2" />
              Gamification
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Your <span className="text-gradient-eco">Achievements</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Track your progress, earn badges, and compete with others on your sustainability journey
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { label: "Badges Earned", value: earnedBadges.length, icon: Medal, color: "text-eco-gold" },
              { label: "Current Streak", value: "42 days", icon: Calendar, color: "text-primary" },
              { label: "CO₂ Saved", value: "0.8 tons", icon: Leaf, color: "text-eco-leaf" },
              { label: "Leaderboard Rank", value: "#4", icon: Trophy, color: "text-eco-ocean" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} variant="stat">
                  <CardContent className="pt-6 text-center">
                    <Icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Badges Section */}
            <div className="lg:col-span-2 space-y-8">
              {/* Earned Badges */}
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-eco-gold" />
                  Earned Badges ({earnedBadges.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {earnedBadges.map((badge) => {
                    const Icon = badge.icon;
                    return (
                      <Card key={badge.id} variant="elevated" className="relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 gradient-gold opacity-10 rounded-bl-full" />
                        <CardContent className="pt-6">
                          <div className="flex items-start gap-4">
                            <div
                              className={`w-14 h-14 rounded-xl ${badge.bgColor} flex items-center justify-center flex-shrink-0`}
                            >
                              <Icon className={`w-7 h-7 ${badge.color}`} />
                            </div>
                            <div>
                              <h3 className="font-semibold">{badge.name}</h3>
                              <p className="text-sm text-muted-foreground mb-2">
                                {badge.description}
                              </p>
                              <Badge variant="leaf" className="text-xs">
                                Earned {badge.earnedDate}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>

              {/* In Progress */}
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  In Progress ({inProgressBadges.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {inProgressBadges.map((badge) => {
                    const Icon = badge.icon;
                    return (
                      <Card key={badge.id} variant="default" className="opacity-90">
                        <CardContent className="pt-6">
                          <div className="flex items-start gap-4">
                            <div className="relative">
                              <div
                                className={`w-14 h-14 rounded-xl bg-muted flex items-center justify-center flex-shrink-0`}
                              >
                                <Icon className="w-7 h-7 text-muted-foreground" />
                              </div>
                              {badge.progress === 0 && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-muted flex items-center justify-center">
                                  <Lock className="w-3 h-3 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold">{badge.name}</h3>
                              <p className="text-sm text-muted-foreground mb-2">
                                {badge.description}
                              </p>
                              {badge.progress !== undefined && badge.progress > 0 && (
                                <div>
                                  <div className="flex justify-between text-xs mb-1">
                                    <span className="text-muted-foreground">Progress</span>
                                    <span className="font-medium">{badge.progress}%</span>
                                  </div>
                                  <Progress value={badge.progress} variant="eco" className="h-2" />
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Leaderboard */}
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Leaderboard
                  </CardTitle>
                  <CardDescription>Top carbon reducers this month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {leaderboard.slice(0, 5).map((user) => (
                      <div
                        key={user.rank}
                        className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                          user.isCurrentUser ? "bg-primary/10 border border-primary/20" : "hover:bg-muted"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            user.rank === 1
                              ? "gradient-gold text-accent-foreground"
                              : user.rank === 2
                              ? "bg-muted-foreground/30 text-foreground"
                              : user.rank === 3
                              ? "bg-eco-earth/30 text-eco-earth"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {user.rank === 1 ? <Crown className="w-4 h-4" /> : user.rank}
                        </div>
                        <span className="text-xl">{user.avatar}</span>
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium truncate ${user.isCurrentUser ? "text-primary" : ""}`}>
                            {user.name}
                          </p>
                        </div>
                        <Badge variant={user.isCurrentUser ? "eco" : "outline"} className="text-xs">
                          -{user.reduction}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                  <Button variant="ghost" className="w-full mt-4">
                    View Full Leaderboard
                  </Button>
                </CardContent>
              </Card>

              {/* Goals */}
              <Card variant="eco">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-primary" />
                    Your Goals
                  </CardTitle>
                  <CardDescription>Personal sustainability targets</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {goals.map((goal) => {
                      const progress = goal.target === 1 
                        ? goal.current * 100 
                        : (goal.current / goal.target) * 100;
                      return (
                        <div key={goal.id} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{goal.title}</span>
                          </div>
                          <Progress value={progress} variant="eco" className="h-2" />
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>
                              {goal.target === 1
                                ? goal.current === 1
                                  ? "Complete"
                                  : "Not started"
                                : `${goal.current}/${goal.target}`}
                            </span>
                            <span>{goal.deadline}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <Button variant="outline" className="w-full mt-4">
                    Add New Goal
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AchievementsPage;
