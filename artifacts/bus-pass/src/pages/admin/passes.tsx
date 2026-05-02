import { useState } from "react";
import { useListPasses, getListPassesQueryKey, useUpdatePass } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Search, Filter, Check, X, Eye } from "lucide-react";
import { format, addMonths, addYears } from "date-fns";
import { Link } from "wouter";
import { ListPassesStatus } from "@workspace/api-client-react";

export default function AdminPasses() {
  const [statusFilter, setStatusFilter] = useState<ListPassesStatus | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 20;

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updatePassMutation = useUpdatePass();

  // Simple debounce for search
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(e.target.value);
      setPage(1); // Reset page on search
    }, 500);
    return () => clearTimeout(timeoutId);
  };

  const { data, isLoading } = useListPasses(
    { status: statusFilter, search: debouncedSearch, page, limit },
    {
      query: {
        queryKey: getListPassesQueryKey({ status: statusFilter, search: debouncedSearch, page, limit })
      }
    }
  );

  const passes = data?.passes || [];
  const totalPages = data ? Math.ceil(data.total / limit) : 1;

  const handleStatusUpdate = (id: number, status: "approved" | "rejected", note: string, duration: string) => {
    let validFrom, validUntil;
    
    if (status === "approved") {
      const now = new Date();
      validFrom = now.toISOString();
      
      if (duration === "1_month") validUntil = addMonths(now, 1).toISOString();
      else if (duration === "3_months") validUntil = addMonths(now, 3).toISOString();
      else if (duration === "6_months") validUntil = addMonths(now, 6).toISOString();
      else if (duration === "1_year") validUntil = addYears(now, 1).toISOString();
    }

    updatePassMutation.mutate(
      {
        id,
        data: {
          status,
          adminNote: note,
          ...(validFrom && { validFrom }),
          ...(validUntil && { validUntil })
        }
      },
      {
        onSuccess: () => {
          toast({
            title: `Pass ${status}`,
            description: `The pass has been ${status} successfully.`,
          });
          queryClient.invalidateQueries({ queryKey: getListPassesQueryKey() });
        },
        onError: (error: any) => {
          toast({
            variant: "destructive",
            title: "Update Failed",
            description: error?.message || "There was a problem updating the pass status.",
          });
        }
      }
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved": return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">Approved</Badge>;
      case "rejected": return <Badge variant="destructive">Rejected</Badge>;
      case "pending": return <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200">Pending</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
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

  const ActionDialog = ({ pass, action }: { pass: any, action: "approve" | "reject" }) => {
    const [open, setOpen] = useState(false);
    const [note, setNote] = useState("");
    const isApprove = action === "approve";

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button 
            size="sm" 
            variant={isApprove ? "outline" : "outline"} 
            className={`h-8 w-8 p-0 ${isApprove ? 'text-green-600 hover:bg-green-50 hover:text-green-700' : 'text-red-600 hover:bg-red-50 hover:text-red-700'}`}
          >
            {isApprove ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isApprove ? "Approve Pass" : "Reject Pass"}</DialogTitle>
            <DialogDescription>
              {isApprove 
                ? "This will generate a valid pass card for the user."
                : "This will reject the application. Please provide a reason."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Admin Note (Optional for approval, recommended for rejection)</Label>
              <Textarea 
                placeholder={isApprove ? "E.g. Approved. Enjoy your ride." : "E.g. ID proof is unclear, please reapply with a clearer image."} 
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            {isApprove && (
              <div className="bg-muted p-3 rounded-md text-sm text-muted-foreground">
                <p>Pass will be valid for <strong>{formatDuration(pass.duration)}</strong> starting from today.</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button 
              variant={isApprove ? "default" : "destructive"}
              onClick={() => {
                handleStatusUpdate(pass.id, isApprove ? "approved" : "rejected", note, pass.duration);
                setOpen(false);
              }}
              disabled={updatePassMutation.isPending}
            >
              {updatePassMutation.isPending ? "Processing..." : isApprove ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pass Applications</h1>
          <p className="text-muted-foreground mt-1">Review and manage commuter transit passes.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row items-center justify-between p-4 gap-4 border-b">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or pass number..."
                className="pl-8"
                value={search}
                onChange={handleSearchChange}
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select 
                value={statusFilter || "all"} 
                onValueChange={(val) => {
                  setStatusFilter(val === "all" ? undefined : val as ListPassesStatus);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pass No.</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Applied</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><div className="h-4 w-16 bg-muted animate-pulse rounded" /></TableCell>
                      <TableCell><div className="h-4 w-32 bg-muted animate-pulse rounded" /></TableCell>
                      <TableCell><div className="h-4 w-40 bg-muted animate-pulse rounded" /></TableCell>
                      <TableCell><div className="h-4 w-20 bg-muted animate-pulse rounded" /></TableCell>
                      <TableCell><div className="h-4 w-24 bg-muted animate-pulse rounded" /></TableCell>
                      <TableCell><div className="h-6 w-20 bg-muted animate-pulse rounded-full" /></TableCell>
                      <TableCell><div className="h-8 w-24 bg-muted animate-pulse rounded ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : passes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      No passes found matching your criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  passes.map((pass) => (
                    <TableRow key={pass.id}>
                      <TableCell className="font-mono text-xs">{pass.passNumber || '-'}</TableCell>
                      <TableCell>
                        <div className="font-medium">{pass.userName}</div>
                        <div className="text-xs text-muted-foreground">{pass.userEmail}</div>
                      </TableCell>
                      <TableCell>
                        <div className="truncate max-w-[200px]">{pass.source} → {pass.destination}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[200px]">{pass.routeName || 'Custom Route'}</div>
                      </TableCell>
                      <TableCell>{formatDuration(pass.duration)}</TableCell>
                      <TableCell>{format(new Date(pass.createdAt), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>{getStatusBadge(pass.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/passes/${pass.id}`}>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" title="View details">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          {pass.status === 'pending' && (
                            <>
                              <ActionDialog pass={pass} action="approve" />
                              <ActionDialog pass={pass} action="reject" />
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          
          {totalPages > 1 && (
            <div className="flex items-center justify-end space-x-2 py-4 px-4 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <div className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
