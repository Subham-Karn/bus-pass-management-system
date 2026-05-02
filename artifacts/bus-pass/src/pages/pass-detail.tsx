import { useGetPass, getGetPassQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Printer, Route, Calendar, User, Hash, Clock, FileText, CheckCircle2, XCircle } from "lucide-react";
import { format } from "date-fns";

export default function PassDetail({ id }: { id: number }) {
  const { data: pass, isLoading, error } = useGetPass(id, {
    query: {
      enabled: !!id,
      queryKey: getGetPassQueryKey(id)
    }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved": return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">Approved</Badge>;
      case "rejected": return <Badge variant="destructive">Rejected</Badge>;
      case "pending": return <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200">Pending Review</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved": return <CheckCircle2 className="h-12 w-12 text-green-500 mb-2" />;
      case "rejected": return <XCircle className="h-12 w-12 text-red-500 mb-2" />;
      case "pending": return <Clock className="h-12 w-12 text-amber-500 mb-2" />;
      default: return <Clock className="h-12 w-12 text-gray-500 mb-2" />;
    }
  };

  const formatDuration = (duration: string) => {
    const map: Record<string, string> = {
      "1_month": "1 Month",
      "3_months": "3 Months",
      "6_months": "6 Months",
      "1_year": "1 Year"
    };
    return map[duration] || duration;
  };

  const printCard = () => {
    window.print();
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[50vh]"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  if (error || !pass) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-2">Pass not found</h2>
        <p className="text-muted-foreground mb-4">The pass you are looking for does not exist or you do not have permission to view it.</p>
        <Link href="/dashboard"><Button>Back to Dashboard</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print mb-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Pass Details</h1>
        </div>
        {pass.status === "approved" && (
          <Button onClick={printCard} className="flex items-center gap-2">
            <Printer className="h-4 w-4" />
            Print Pass
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6 no-print">
          <Card>
            <CardHeader className="border-b pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl">Application Status</CardTitle>
                  <p className="text-muted-foreground text-sm mt-1">Submitted on {format(new Date(pass.createdAt), 'MMMM dd, yyyy')}</p>
                </div>
                {getStatusBadge(pass.status)}
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center p-6 bg-muted/30 rounded-lg mb-6">
                {getStatusIcon(pass.status)}
                <h3 className="text-lg font-semibold capitalize">{pass.status}</h3>
                <p className="text-muted-foreground text-sm max-w-md mt-2">
                  {pass.status === "approved" ? "Your pass has been approved. You can print your digital card or show it on your mobile device." : 
                   pass.status === "rejected" ? "Your pass application was rejected. Please review the admin notes for more details." :
                   "Your pass application is currently under review by our transit authority admins."}
                </p>
              </div>

              {pass.adminNote && (
                <div className={`p-4 rounded-md border-l-4 mb-6 ${pass.status === 'rejected' ? 'bg-red-50 border-red-500 text-red-900' : 'bg-blue-50 border-blue-500 text-blue-900'}`}>
                  <p className="font-semibold text-sm mb-1 flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Admin Note:
                  </p>
                  <p className="text-sm">{pass.adminNote}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mt-6">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2"><Route className="h-4 w-4" /> Route Information</h4>
                  <div className="space-y-3 pl-6 border-l-2 border-muted">
                    <div>
                      <p className="text-xs text-muted-foreground">Source</p>
                      <p className="font-medium">{pass.source}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Destination</p>
                      <p className="font-medium">{pass.destination}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Route</p>
                      <p className="font-medium">{pass.routeName || "Custom Route"}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2"><User className="h-4 w-4" /> Personal Information</h4>
                  <div className="space-y-3 pl-6 border-l-2 border-muted">
                    <div>
                      <p className="text-xs text-muted-foreground">Applicant Name</p>
                      <p className="font-medium">{pass.userName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Age</p>
                      <p className="font-medium">{pass.age} years</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">ID Proof</p>
                      <p className="font-medium">{pass.idProofType} ({pass.idProofNumber})</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pass Card - Visible on screen and when printing */}
        <div className={`lg:col-span-1 ${pass.status !== 'approved' ? 'opacity-50 grayscale pointer-events-none no-print' : 'print-only lg:block'}`}>
          <div className="sticky top-24">
            <h3 className="text-lg font-medium mb-4 no-print">Digital Pass</h3>
            
            {/* The actual Pass Card */}
            <div className="relative w-full max-w-[340px] mx-auto bg-gradient-to-br from-primary to-blue-800 rounded-2xl overflow-hidden shadow-xl text-white print:shadow-none print:max-w-none print:w-[3.375in] print:h-[2.125in]">
              {/* Card Header */}
              <div className="px-6 py-4 flex justify-between items-center bg-black/20">
                <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
                  <Route className="h-5 w-5" />
                  CITY TRANSIT
                </div>
                <div className="text-xs font-semibold px-2 py-1 bg-white/20 rounded backdrop-blur-sm">
                  {formatDuration(pass.duration).toUpperCase()}
                </div>
              </div>

              {/* Card Body */}
              <div className="px-6 py-5 relative">
                {/* Background Pattern */}
                <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
                  <svg width="120" height="120" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="white" strokeWidth="2" fill="none" />
                    <circle cx="50" cy="50" r="30" stroke="white" strokeWidth="2" fill="none" />
                    <circle cx="50" cy="50" r="20" stroke="white" strokeWidth="2" fill="none" />
                  </svg>
                </div>

                <div className="flex justify-between items-start">
                  <div className="space-y-4">
                    <div>
                      <p className="text-white/70 text-xs font-medium uppercase tracking-wider mb-1">Passholder</p>
                      <p className="font-bold text-lg leading-tight truncate max-w-[180px]">{pass.userName}</p>
                    </div>

                    <div>
                      <p className="text-white/70 text-xs font-medium uppercase tracking-wider mb-1">Route</p>
                      <p className="font-bold leading-tight">{pass.source} <span className="text-white/50 mx-1">→</span> {pass.destination}</p>
                    </div>
                  </div>

                  {/* QR Code Placeholder */}
                  <div className="bg-white p-1.5 rounded-lg shadow-inner shrink-0">
                    <div className="w-16 h-16 bg-black flex flex-wrap gap-0.5 p-0.5">
                      {Array.from({ length: 25 }).map((_, i) => (
                        <div key={i} className={`w-[11px] h-[11px] ${Math.random() > 0.5 ? 'bg-white' : 'bg-transparent'}`} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-6 py-3 bg-black/30 flex justify-between items-center text-sm">
                <div>
                  <p className="text-white/70 text-[10px] uppercase font-medium">Valid Thru</p>
                  <p className="font-mono font-medium">{pass.validUntil ? format(new Date(pass.validUntil), 'MM/dd/yyyy') : 'N/A'}</p>
                </div>
                <div className="text-right">
                  <p className="text-white/70 text-[10px] uppercase font-medium">Pass No.</p>
                  <p className="font-mono font-medium">{pass.passNumber || 'PENDING'}</p>
                </div>
              </div>
            </div>
            
            <p className="text-center text-sm text-muted-foreground mt-4 no-print">
              Show this pass to the conductor upon boarding.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
