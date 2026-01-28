import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  Medal,
  Star,
  Leaf,
  Zap,
  Car,
  Recycle,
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
}

const allBadges: BadgeType[] = [
  {
    id: "first-steps",
    name: "First Steps",
    description: "Complete your first carbon calculation",
    icon: Leaf,
    color: "text-eco-leaf",
    bgColor: "bg-eco-leaf/10",
  },
  {
    id: "week-streak",
    name: "Week Warrior",
    description: "Track your emissions for 7 consecutive days",
    icon: Calendar,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    id: "carbon-cutter",
    name: "Carbon Cutter",
    description: "Reduce your emissions by 10% from your baseline",
    icon: TrendingDown,
    color: "text-eco-ocean",
    bgColor: "bg-eco-ocean/10",
  },
  {
    id: "green-commuter",
    name: "Green Commuter",
    description: "Use public transport for a full week",
    icon: Car,
    color: "text-secondary",
    bgColor: "bg-secondary/10",
  },
  {
    id: "energy-saver",
    name: "Energy Saver",
    description: "Reduce home energy usage by 15%",
    icon: Zap,
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    id: "recycler",
    name: "Recycling Champion",
    description: "Maintain recycling habits for 30 days",
    icon: Recycle,
    color: "text-eco-earth",
    bgColor: "bg-eco-earth/10",
  },
  {
    id: "month-streak",
    name: "Month Master",
    description: "Track emissions for 30 consecutive days",
    icon: Trophy,
    color: "text-eco-gold",
    bgColor: "bg-eco-gold/10",
  },
  {
    id: "eco-warrior",
    name: "Eco Warrior",
    description: "Achieve all beginner badges",
    icon: Medal,
    color: "text-eco-coral",
    bgColor: "bg-eco-coral/10",
  },
];

interface LeaderboardUser {
  user_id: string;
  name: string;
  total_calculations: number;
  avg_emissions: number;
  total_emissions: number;
  tracking_days: number;
  badge_count: number;
}

interface UserAchievement {
  badge_id: string;
  earned_at: string;
}

const AchievementsPage = () => {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSessionAndFetch = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/");
        return;
      }

      setCurrentUserId(session.user.id);

      // Fetch leaderboard from user_stats view
      // Only include users with at least 1 day tracked, ranked by lowest avg emissions
      const { data: statsData, error: statsError } = await supabase
        .from("user_stats")
        .select("*")
        .gt("tracking_days", 0) // Exclude users with 0 days tracked
        .order("avg_emissions", { ascending: true })
        .limit(10);

      if (statsError) {
        console.error("Error fetching leaderboard:", statsError);
      } else {
        setLeaderboard(statsData || []);
      }

      // Fetch current user's achievements
      const { data: achievementsData, error: achievementsError } = await supabase
        .from("achievements")
        .select("badge_id, earned_at")
        .eq("user_id", session.user.id);

      if (achievementsError) {
        console.error("Error fetching achievements:", achievementsError);
      } else {
        setUserAchievements(achievementsData || []);

        // Check and award badges based on user's data
        await checkAndAwardBadges(session.user.id, achievementsData || []);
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

  const checkAndAwardBadges = async (userId: string, existingBadges: UserAchievement[]) => {
    const earnedBadgeIds = existingBadges.map((b) => b.badge_id);

    // Get user's calculation count
    const { count: calcCount } = await supabase
      .from("calculations")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Award "first-steps" badge if they have at least 1 calculation
    if (calcCount && calcCount >= 1 && !earnedBadgeIds.includes("first-steps")) {
      await supabase.from("achievements").insert({
        user_id: userId,
        badge_id: "first-steps",
      });
      setUserAchievements((prev) => [...prev, { badge_id: "first-steps", earned_at: new Date().toISOString() }]);
    }

    // Get consecutive tracking days
    const { data: calculations } = await supabase
      .from("calculations")
      .select("calculation_date")
      .eq("user_id", userId)
      .order("calculation_date", { ascending: false });

    if (calculations && calculations.length > 0) {
      const uniqueDates = [...new Set(calculations.map((c) => c.calculation_date))].sort().reverse();
      
      let streak = 1;
      for (let i = 1; i < uniqueDates.length; i++) {
        const prevDate = new Date(uniqueDates[i - 1]);
        const currDate = new Date(uniqueDates[i]);
        const diffDays = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          streak++;
        } else {
          break;
        }
      }

      // Award week streak badge
      if (streak >= 7 && !earnedBadgeIds.includes("week-streak")) {
        await supabase.from("achievements").insert({
          user_id: userId,
          badge_id: "week-streak",
        });
        setUserAchievements((prev) => [...prev, { badge_id: "week-streak", earned_at: new Date().toISOString() }]);
      }

      // Award month streak badge
      if (streak >= 30 && !earnedBadgeIds.includes("month-streak")) {
        await supabase.from("achievements").insert({
          user_id: userId,
          badge_id: "month-streak",
        });
        setUserAchievements((prev) => [...prev, { badge_id: "month-streak", earned_at: new Date().toISOString() }]);
      }
    }
  };

  const earnedBadgeIds = userAchievements.map((a) => a.badge_id);
  const earnedBadges = allBadges.filter((b) => earnedBadgeIds.includes(b.id));
  const lockedBadges = allBadges.filter((b) => !earnedBadgeIds.includes(b.id));

  const currentUserRank = leaderboard.findIndex((u) => u.user_id === currentUserId) + 1;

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
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge variant="gold" className="mb-4">
              <Trophy className="w-4 h-4 mr-2" />
              Achievements
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Your <span className="text-gradient-eco">Achievements</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Earn badges through real sustainability actions and compete on the leaderboard
            </p>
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
                {earnedBadges.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {earnedBadges.map((badge) => {
                      const Icon = badge.icon;
                      const achievement = userAchievements.find((a) => a.badge_id === badge.id);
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
                                {achievement && (
                                  <Badge variant="leaf" className="text-xs">
                                    Earned {new Date(achievement.earned_at).toLocaleDateString()}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card variant="default">
                    <CardContent className="pt-6 text-center text-muted-foreground">
                      <p>No badges earned yet. Start tracking your emissions to earn badges!</p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Locked Badges */}
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-muted-foreground" />
                  Locked Badges ({lockedBadges.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {lockedBadges.map((badge) => {
                    const Icon = badge.icon;
                    return (
                      <Card key={badge.id} variant="default" className="opacity-70">
                        <CardContent className="pt-6">
                          <div className="flex items-start gap-4">
                            <div className="relative">
                              <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                                <Icon className="w-7 h-7 text-muted-foreground" />
                              </div>
                              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-muted flex items-center justify-center">
                                <Lock className="w-3 h-3 text-muted-foreground" />
                              </div>
                            </div>
                            <div>
                              <h3 className="font-semibold">{badge.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {badge.description}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Leaderboard Sidebar */}
            <div>
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Leaderboard
                  </CardTitle>
                  <CardDescription>
                    Ranked by lowest average CO₂ emissions (kg)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {leaderboard.length > 0 ? (
                    <div className="space-y-3">
                      {leaderboard.map((user, index) => {
                        const isCurrentUser = user.user_id === currentUserId;
                        const rank = index + 1;
                        // Convert avg_emissions to kg (multiply by 1000 if stored in tons, or display as-is if already in kg)
                        const avgKg = Number(user.avg_emissions);
                        return (
                          <div
                            key={user.user_id}
                            className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                              isCurrentUser ? "bg-primary/10 border border-primary/20" : "hover:bg-muted"
                            }`}
                          >
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                rank === 1
                                  ? "gradient-gold text-accent-foreground"
                                  : rank === 2
                                  ? "bg-muted-foreground/30 text-foreground"
                                  : rank === 3
                                  ? "bg-eco-earth/30 text-eco-earth"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {rank === 1 ? <Crown className="w-4 h-4" /> : rank}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`font-medium truncate ${isCurrentUser ? "text-primary" : ""}`}>
                                {user.name}
                                {isCurrentUser && " (You)"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {user.tracking_days} day{user.tracking_days !== 1 ? "s" : ""} tracked
                              </p>
                            </div>
                            <Badge variant={isCurrentUser ? "eco" : "outline"} className="text-xs">
                              {avgKg.toFixed(2)} kg avg
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-4">
                      No users on the leaderboard yet. Start tracking to appear here!
                    </p>
                  )}

                  {currentUserRank > 0 && (
                    <div className="mt-4 pt-4 border-t text-center">
                      <p className="text-sm text-muted-foreground">
                        Your rank: <span className="font-bold text-primary">#{currentUserRank}</span>
                      </p>
                    </div>
                  )}
                  {currentUserRank === 0 && leaderboard.length > 0 && (
                    <div className="mt-4 pt-4 border-t text-center">
                      <p className="text-sm text-muted-foreground">
                        Complete at least one calculation to appear on the leaderboard
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AchievementsPage;
