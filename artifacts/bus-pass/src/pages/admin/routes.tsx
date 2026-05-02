import { useState } from "react";
import { useListRoutes, getListRoutesQueryKey, useCreateRoute, useUpdateRoute, useDeleteRoute } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, MapPin } from "lucide-react";

const routeSchema = z.object({
  name: z.string().min(2, "Route name is required"),
  source: z.string().min(2, "Source is required"),
  destination: z.string().min(2, "Destination is required"),
  fare: z.coerce.number().min(0, "Fare must be positive"),
  distance: z.coerce.number().optional(),
  frequency: z.string().optional(),
});

export default function AdminRoutes() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: routes, isLoading } = useListRoutes({
    query: {
      queryKey: getListRoutesQueryKey()
    }
  });

  const createRouteMutation = useCreateRoute();
  const updateRouteMutation = useUpdateRoute();
  const deleteRouteMutation = useDeleteRoute();

  const handleDeleteRoute = (id: number) => {
    deleteRouteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "Route Deleted", description: "The route has been successfully removed." });
          queryClient.invalidateQueries({ queryKey: getListRoutesQueryKey() });
        },
        onError: (error: any) => {
          toast({ variant: "destructive", title: "Delete Failed", description: error?.message || "Failed to delete route." });
        }
      }
    );
  };

  const RouteFormDialog = ({ route, children }: { route?: any, children: React.ReactNode }) => {
    const [open, setOpen] = useState(false);
    const isEdit = !!route;
    
    const form = useForm<z.infer<typeof routeSchema>>({
      resolver: zodResolver(routeSchema),
      defaultValues: {
        name: route?.name || "",
        source: route?.source || "",
        destination: route?.destination || "",
        fare: route?.fare || 0,
        distance: route?.distance || undefined,
        frequency: route?.frequency || "",
      },
    });

    const onSubmit = (values: z.infer<typeof routeSchema>) => {
      const payload = {
        data: {
          ...values,
          distance: values.distance || undefined,
          frequency: values.frequency || undefined,
        }
      };

      if (isEdit) {
        updateRouteMutation.mutate(
          { id: route.id, ...payload },
          {
            onSuccess: () => {
              toast({ title: "Route Updated", description: "Route details have been saved." });
              queryClient.invalidateQueries({ queryKey: getListRoutesQueryKey() });
              setOpen(false);
            },
            onError: (error: any) => {
              toast({ variant: "destructive", title: "Update Failed", description: error?.message || "Failed to update route." });
            }
          }
        );
      } else {
        createRouteMutation.mutate(
          payload,
          {
            onSuccess: () => {
              toast({ title: "Route Created", description: "New route has been added to the system." });
              queryClient.invalidateQueries({ queryKey: getListRoutesQueryKey() });
              setOpen(false);
              form.reset();
            },
            onError: (error: any) => {
              toast({ variant: "destructive", title: "Creation Failed", description: error?.message || "Failed to create route." });
            }
          }
        );
      }
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {children}
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Route" : "Add New Route"}</DialogTitle>
            <DialogDescription>
              {isEdit ? "Update details for this bus route." : "Define a new route for commuters to select."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Route Name / Number</FormLabel>
                    <FormControl>
                      <Input placeholder="E.g. Route 42 Express" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Source Station</FormLabel>
                      <FormControl>
                        <Input placeholder="Central Station" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destination Station</FormLabel>
                      <FormControl>
                        <Input placeholder="Tech Park" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="fare"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Base Fare ($)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="distance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Distance (km)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" placeholder="Optional" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="frequency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequency</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 15 mins" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createRouteMutation.isPending || updateRouteMutation.isPending}>
                  {(createRouteMutation.isPending || updateRouteMutation.isPending) ? "Saving..." : "Save Route"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bus Routes</h1>
          <p className="text-muted-foreground mt-1">Manage standard routes available for commuter passes.</p>
        </div>
        <RouteFormDialog>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Route
          </Button>
        </RouteFormDialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Route Name</TableHead>
                  <TableHead>Path</TableHead>
                  <TableHead>Fare</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><div className="h-4 w-32 bg-muted animate-pulse rounded" /></TableCell>
                      <TableCell><div className="h-4 w-48 bg-muted animate-pulse rounded" /></TableCell>
                      <TableCell><div className="h-4 w-12 bg-muted animate-pulse rounded" /></TableCell>
                      <TableCell><div className="h-4 w-24 bg-muted animate-pulse rounded" /></TableCell>
                      <TableCell><div className="h-8 w-16 bg-muted animate-pulse rounded ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : !routes || routes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                      No routes defined yet. Add your first bus route to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  routes.map((route) => (
                    <TableRow key={route.id}>
                      <TableCell className="font-medium">{route.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-medium">{route.source}</span>
                          <span className="text-muted-foreground">→</span>
                          <span className="font-medium">{route.destination}</span>
                        </div>
                      </TableCell>
                      <TableCell>${route.fare.toFixed(2)}</TableCell>
                      <TableCell>
                        <div className="text-xs text-muted-foreground flex flex-col gap-1">
                          {route.distance && <span>{route.distance} km</span>}
                          {route.frequency && <span className="flex items-center gap-1"><MapPin className="h-3 w-3"/> Every {route.frequency}</span>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <RouteFormDialog route={route}>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" title="Edit Route">
                              <Edit2 className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                            </Button>
                          </RouteFormDialog>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50" title="Delete Route">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Route</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete <strong>{route.name}</strong>? This action cannot be undone. Passes using this route will be preserved but marked as custom routes.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                                  onClick={() => handleDeleteRoute(route.id)}
                                >
                                  {deleteRouteMutation.isPending ? "Deleting..." : "Delete"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
