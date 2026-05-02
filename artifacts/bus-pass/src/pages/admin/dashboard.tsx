import { useGetAdminStats, getGetAdminStatsQueryKey, useGetRecentActivity, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, FileText, CheckCircle2, Clock, Route as RouteIcon, XCircle, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats({
    query: {
      queryKey: getGetAdminStatsQueryKey()
    }
  });

  const { data: recentActivity, isLoading: activityLoading } = useGetRecentActivity(
    { limit: 10 },
    {
      query: {
        queryKey: getGetRecentActivityQueryKey({ limit: 10 })
      }
    }
  );

  const StatCard = ({ title, value, icon: Icon, description, loading }: any) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20 mb-1" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of City Transit system performance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Users" 
          value={stats?.totalUsers || 0} 
          icon={Users} 
          description="Registered commuter accounts"
          loading={statsLoading}
        />
        <StatCard 
          title="Total Passes" 
          value={stats?.totalPasses || 0} 
          icon={FileText} 
          description="All time pass applications"
          loading={statsLoading}
        />
        <StatCard 
          title="Pending Applications" 
          value={stats?.pendingPasses || 0} 
          icon={Clock} 
          description="Awaiting admin review"
          loading={statsLoading}
        />
        <StatCard 
          title="Active Routes" 
          value={stats?.totalRoutes || 0} 
          icon={RouteIcon} 
          description="Available bus routes"
          loading={statsLoading}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Recent Pass Applications
            </CardTitle>
            <CardDescription>
              Latest commuter applications submitted to the system.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                ))}
              </div>
            ) : !recentActivity || recentActivity.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No recent activity found.
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity: any) => (
                  <div key={activity.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b last:border-0 gap-2">
                    <div>
                      <p className="text-sm font-medium">
                        {activity.userName} applied for <span className="font-semibold">{activity.source} → {activity.destination}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(activity.createdAt), 'MMM dd, yyyy h:mm a')} • {activity.duration.replace('_', ' ')}
                      </p>
                    </div>
                    <div>
                      {activity.status === 'pending' && <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200">Pending</Badge>}
                      {activity.status === 'approved' && <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">Approved</Badge>}
                      {activity.status === 'rejected' && <Badge variant="destructive">Rejected</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Pass Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {statsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between p-3 rounded-lg border bg-green-50/50">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-900">Approved</span>
                  </div>
                  <span className="font-bold text-green-700">{stats?.approvedPasses || 0}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg border bg-amber-50/50">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-amber-600" />
                    <span className="font-medium text-amber-900">Pending</span>
                  </div>
                  <span className="font-bold text-amber-700">{stats?.pendingPasses || 0}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg border bg-red-50/50">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <span className="font-medium text-red-900">Rejected</span>
                  </div>
                  <span className="font-bold text-red-700">{stats?.rejectedPasses || 0}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
