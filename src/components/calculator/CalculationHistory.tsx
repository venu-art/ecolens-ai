import { useEffect, useState, forwardRef, useImperativeHandle } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, Leaf, Calendar, ChevronRight } from "lucide-react";
import { format } from "date-fns";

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

export interface CalculationHistoryRef {
  refetch: () => void;
}

// Average daily emission benchmark in kg CO₂
const DAILY_AVERAGE_KG = 13;

export const CalculationHistory = forwardRef<CalculationHistoryRef>((_, ref) => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("calculations")
        .select("*")
        .eq("user_id", user.id)
        .order("calculation_date", { ascending: false })
        .limit(10);

      if (error) throw error;
      setHistory(data || []);
    } catch (error) {
      console.error("Error fetching history:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  useImperativeHandle(ref, () => ({
    refetch: fetchHistory,
  }));

  const handleClick = (calc: Calculation) => {
    navigate(`/dashboard/${calc.id}`);
  };

  if (loading) {
    return (
      <Card variant="elevated">
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (history.length === 0) {
    return (
      <Card variant="elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <History className="w-5 h-5 text-primary" />
            Calculation History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            No calculations yet. Complete the calculator above to see your history!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card variant="elevated">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <History className="w-5 h-5 text-primary" />
          Your Calculation History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {history.map((calc) => (
            <div
              key={calc.id}
              onClick={() => handleClick(calc)}
              className="flex items-center justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full gradient-eco flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-lg">
                      {calc.total_emissions.toFixed(2)} kg CO₂
                    </span>
                    <Badge
                      variant={calc.total_emissions <= DAILY_AVERAGE_KG ? "eco" : "secondary"}
                      className="text-xs"
                    >
                      {calc.total_emissions <= DAILY_AVERAGE_KG ? "Below Avg" : "Above Avg"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    {format(new Date(calc.calculation_date), "MMMM d, yyyy")}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right text-sm text-muted-foreground hidden sm:block">
                  <p>{calc.car_miles} km driving</p>
                  <p>{calc.electricity} kWh electricity</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});
