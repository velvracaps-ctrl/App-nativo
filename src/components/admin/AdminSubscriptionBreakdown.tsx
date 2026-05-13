import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface AdminSubscriptionBreakdownProps {
  loading: boolean;
  subscriptions: {
    free: number;
    premium: number;
    elite: number;
  };
  activeUsers: number;
}

export const AdminSubscriptionBreakdown = ({
  loading,
  subscriptions,
  activeUsers,
}: AdminSubscriptionBreakdownProps) => {
  return (
    <Card className="p-6 mb-8 border-border">
      <h2 className="text-xl font-bold mb-4">Distribuição de Planos</h2>
      {loading ? (
        <div className="grid md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="text-sm text-muted-foreground mb-1">Free</div>
            <div className="text-2xl font-bold">
              {subscriptions.free.toLocaleString()}
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-muted-foreground rounded-full"
                style={{
                  width: `${activeUsers > 0 ? (subscriptions.free / activeUsers) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
          <div className="p-4 bg-primary/10 rounded-lg border border-primary/30">
            <div className="text-sm text-primary mb-1">Premium</div>
            <div className="text-2xl font-bold text-primary">
              {subscriptions.premium.toLocaleString()}
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-primary rounded-full"
                style={{
                  width: `${activeUsers > 0 ? (subscriptions.premium / activeUsers) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
          <div className="p-4 bg-accent/10 rounded-lg border border-accent/30">
            <div className="text-sm text-accent mb-1">Elite</div>
            <div className="text-2xl font-bold text-accent">
              {subscriptions.elite.toLocaleString()}
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-accent rounded-full"
                style={{
                  width: `${activeUsers > 0 ? (subscriptions.elite / activeUsers) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
