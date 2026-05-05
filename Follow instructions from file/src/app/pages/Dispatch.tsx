import { useState, useEffect, useMemo } from "react";
import { useApp, DispatchItem, CartDispatch } from "../context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Separator } from "../components/ui/separator";
import { 
  Package, Truck, ClipboardCheck, AlertTriangle, Plus, Minus, 
  CheckCircle, Clock, ArrowRight, Fuel, Flame, ShoppingCart
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

type DispatchTemplateItem = {
  key: string;
  name: string;
  unit: string;
  defaultQty: number;
  price: number;
  required?: boolean;
  minRequiredQty?: number;
  aliases?: string[];
};

type DispatchTemplateCategory = {
  category: string;
  items: DispatchTemplateItem[];
};

const normalizeItemKey = (value?: string) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const isConsumableCategory = (category?: string) => {
  const key = String(category || "").toLowerCase();
  return key === "fuel" || key === "lpg" || key === "consumables" || key === "consumable";
};

const isConsumableItem = (item: { itemCategory?: string; itemName?: string }) => {
  if (isConsumableCategory(item.itemCategory)) return true;
  const nameKey = normalizeItemKey(item.itemName);
  return nameKey.includes("oil") || nameKey.includes("lpg") || nameKey.includes("gasoline") || nameKey.includes("fuel");
};

const getSoldOrUsedLabel = (item: { itemCategory?: string; itemName?: string }) => (
  isConsumableItem(item) ? "Used" : "Sold"
);

const getUsedOrSoldQty = (item: { quantityOut: number; quantityReturned?: number | null; quantitySold?: number | null; quantityUsed?: number | null }) => {
  if (Number.isFinite(Number(item.quantityUsed))) return Number(item.quantityUsed);
  if (Number.isFinite(Number(item.quantitySold))) return Number(item.quantitySold);
  return Math.max(0, Number(item.quantityOut || 0) - Number(item.quantityReturned || 0));
};

// Default items for cart load-out (matches inventory categories)
const DISPATCH_TEMPLATES: DispatchTemplateCategory[] = [
  { category: 'siomai', items: [
    { key: 'pork-siomai', name: 'Pork Siomai', unit: 'pcs', defaultQty: 100, price: 8 },
    { key: 'shrimp-siomai', name: 'Shrimp Siomai', unit: 'pcs', defaultQty: 50, price: 10 },
    { key: 'beef-siomai', name: 'Beef Siomai', unit: 'pcs', defaultQty: 40, price: 10 },
    { key: 'special-siomai', name: 'Special Siomai', unit: 'pcs', defaultQty: 30, price: 12 },
  ]},
  { category: 'fuel', items: [
    {
      key: 'lpg-gas-tank',
      name: 'LPG Gas Tank',
      unit: 'tank',
      defaultQty: 1,
      price: 800,
      required: true,
      minRequiredQty: 1,
      aliases: ['lpg', 'lpg gas tank', 'gas tank'],
    },
    {
      key: 'cooking-oil',
      name: 'Cooking Oil',
      unit: 'liters',
      defaultQty: 5,
      price: 80,
      required: true,
      minRequiredQty: 5,
      aliases: ['cooking oil'],
    },
    {
      key: 'engine-oil',
      name: 'Engine Oil',
      unit: 'liters',
      defaultQty: 1,
      price: 120,
      required: true,
      minRequiredQty: 1,
      aliases: ['engine oil', 'motor oil'],
    },
  ]},
  { category: 'sauce', items: [
    { key: 'soy-sauce', name: 'Soy Sauce', unit: 'bottles', defaultQty: 2, price: 25 },
    { key: 'chili-garlic', name: 'Chili Garlic', unit: 'jars', defaultQty: 2, price: 35 },
    { key: 'vinegar', name: 'Vinegar', unit: 'bottles', defaultQty: 1, price: 20 },
  ]},
  { category: 'supplies', items: [
    { key: 'steamer-paper', name: 'Steamer Paper', unit: 'packs', defaultQty: 5, price: 15 },
    { key: 'bamboo-sticks', name: 'Bamboo Sticks', unit: 'packs', defaultQty: 3, price: 25 },
    { key: 'plastic-cups', name: 'Plastic Cups', unit: 'packs', defaultQty: 2, price: 45 },
  ]},
];

export function Dispatch() {
  const { currentUser, isAdmin, inventory, carts } = useApp();
  const [dispatches, setDispatches] = useState<CartDispatch[]>([]);
  const [vendors, setVendors] = useState<Array<{id: number, name: string, email: string}>>([]);
  const [cartUnits, setCartUnits] = useState<Array<{id: number, name: string}>>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("today");
  const [mobileView, setMobileView] = useState<"cards" | "table">(() => {
    if (typeof window === "undefined") return "cards";
    return (localStorage.getItem("bcd_mobile_view") as "cards" | "table") || "cards";
  });
  
  // New dispatch form state
  const [showNewDispatch, setShowNewDispatch] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<string>("");
  const [selectedCart, setSelectedCart] = useState<string>("");
  const [dispatchItems, setDispatchItems] = useState<Array<{
    inventoryId?: number;
    dispatchKey?: string;
    itemName: string;
    itemCategory: string;
    quantityOut: number;
    unit: string;
    unitPrice: number;
    required?: boolean;
    minRequiredQty?: number;
  }>>([]);
  const [itemChecks, setItemChecks] = useState<Record<string, boolean>>({});
  const [dispatchNotes, setDispatchNotes] = useState("");
  
  // Return form state
  const [showReturnDialog, setShowReturnDialog] = useState(false);
  const [selectedDispatch, setSelectedDispatch] = useState<CartDispatch | null>(null);
  const [returnItems, setReturnItems] = useState<Array<{itemId: number, quantityReturned: number}>>([]);

  const activeCartIds = useMemo(() => {
    return new Set(
      dispatches
        .filter(d => d.status === 'dispatched' && Number.isFinite(Number(d.cartId)))
        .map(d => Number(d.cartId))
    );
  }, [dispatches]);

  // Fetch dispatches and vendors
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dispatchRes, vendorRes, cartRes] = await Promise.all([
          fetch(`${API_BASE}/api/dispatches`, { credentials: 'include' }),
          isAdmin ? fetch(`${API_BASE}/api/users`, { credentials: 'include' }) : Promise.resolve(null),
          isAdmin ? fetch(`${API_BASE}/api/cart-units`, { credentials: 'include' }) : Promise.resolve(null)
        ]);

        if (dispatchRes.ok) {
          const data = await dispatchRes.json();
          setDispatches(Array.isArray(data) ? data : []);
        }

        if (vendorRes?.ok) {
          const users = await vendorRes.json();
          setVendors(Array.isArray(users) ? users.filter((u: any) => u.role === 'vendor') : []);
        }

        if (cartRes?.ok) {
          const carts = await cartRes.json();
          setCartUnits(Array.isArray(carts) ? carts : []);
        }
      } catch (err) {
        console.error('Failed to fetch dispatches:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAdmin, carts]);

  useEffect(() => {
    localStorage.setItem("bcd_mobile_view", mobileView);
  }, [mobileView]);

  // Initialize dispatch items from templates
  const initializeDispatchItems = () => {
    const findInventoryMatch = (templateItem: DispatchTemplateItem) => {
      const aliases = [templateItem.name, ...(templateItem.aliases || [])].map(normalizeItemKey);
      return inventory.find((inv) => {
        const invKey = normalizeItemKey(inv.name);
        return aliases.some((alias) => invKey === alias || invKey.includes(alias) || alias.includes(invKey));
      });
    };

    const items: typeof dispatchItems = [];
    DISPATCH_TEMPLATES.forEach(cat => {
      cat.items.forEach(item => {
        const invItem = findInventoryMatch(item);
        const availableStock = Number(invItem?.currentStock || 0);
        const hasInventoryLink = Boolean(invItem?.id);
        const requiredMin = item.required ? Number(item.minRequiredQty || item.defaultQty || 1) : 0;
        const defaultQty = Math.max(Number(item.defaultQty || 0), requiredMin);
        const suggestedQty = hasInventoryLink ? Math.min(defaultQty, Math.max(0, availableStock)) : 0;
        items.push({
          inventoryId: invItem?.id,
          dispatchKey: item.key,
          itemName: item.name,
          itemCategory: cat.category,
          quantityOut: suggestedQty,
          unit: invItem?.unit || item.unit,
          unitPrice: invItem?.price || item.price,
          required: Boolean(item.required),
          minRequiredQty: requiredMin,
        });
      });
    });
    setDispatchItems(items);
    const checks: Record<string, boolean> = {};
    items.forEach((i) => {
      checks[i.itemName] = i.required
        ? true
        : Boolean(i.inventoryId) && Number(i.quantityOut) > 0;
    });
    setItemChecks(checks);
  };

  const getDefaultQty = (name: string) => {
    for (const cat of DISPATCH_TEMPLATES) {
      const found = cat.items.find((i) => i.name === name);
      if (found) return found.defaultQty;
    }
    return 1;
  };

  // Create new dispatch
  const handleCreateDispatch = async () => {
    if (!selectedVendor || !selectedCart || dispatchItems.length === 0) return;

    const requiredIssues = dispatchItems
      .filter((item) => item.required)
      .map((item) => {
        const minRequiredQty = Math.max(1, Number(item.minRequiredQty || 1));
        if (!item.inventoryId) return `${item.itemName} is not linked to inventory.`;
        if (Number(item.quantityOut || 0) < minRequiredQty) {
          return `${item.itemName} requires at least ${minRequiredQty} ${item.unit}.`;
        }
        return null;
      })
      .filter(Boolean) as string[];

    if (requiredIssues.length > 0) {
      window.alert(`Cannot dispatch cart:\n\n${requiredIssues.join("\n")}`);
      return;
    }

    const selectedCartId = Number(selectedCart);
    if (activeCartIds.has(selectedCartId)) {
      window.alert('This cart is currently assigned to an active dispatch. Please choose an available cart.');
      return;
    }
    
    try {
      const res = await fetch(`${API_BASE}/api/dispatches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          vendorId: parseInt(selectedVendor),
          cartId: selectedCartId,
          items: dispatchItems.filter(i => i.quantityOut > 0),
          notes: dispatchNotes
        })
      });
      
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        window.alert(payload?.error || 'Failed to create dispatch');
        return;
      }

      const newDispatch = await res.json();
      setDispatches(prev => [newDispatch, ...prev]);
      setShowNewDispatch(false);
      setSelectedVendor("");
      setSelectedCart("");
      setDispatchItems([]);
      setDispatchNotes("");
    } catch (err) {
      console.error('Failed to create dispatch:', err);
    }
  };

  // Record returns
  const handleRecordReturn = async () => {
    if (!selectedDispatch) return;
    
    try {
      const res = await fetch(`${API_BASE}/api/dispatches/${selectedDispatch.id}/return`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          items: returnItems.map(ri => ({
            itemId: ri.itemId,
            quantityReturned: ri.quantityReturned,
            inventoryId: selectedDispatch.items.find(i => i.id === ri.itemId)?.inventoryId,
            quantityOut: selectedDispatch.items.find(i => i.id === ri.itemId)?.quantityOut || 0
          }))
        })
      });
      
      if (res.ok) {
        const updated = await res.json();
        setDispatches(prev => prev.map(d => d.id === updated.id ? { ...d, ...updated } : d));
        setShowReturnDialog(false);
        setSelectedDispatch(null);
        setReturnItems([]);
      }
    } catch (err) {
      console.error('Failed to record return:', err);
    }
  };

  // Reconcile dispatch
  const handleReconcile = async (dispatchId: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/dispatches/${dispatchId}/reconcile`, {
        method: 'PUT',
        credentials: 'include'
      });
      
      if (res.ok) {
        const updated = await res.json();
        setDispatches(prev => prev.map(d => d.id === updated.id ? { ...d, ...updated } : d));
      }
    } catch (err) {
      console.error('Failed to reconcile:', err);
    }
  };

  const handleArchiveDispatch = async (dispatchId: number) => {
    const confirmed = window.confirm(
      "Archive this dispatch? It will be kept for records and removed from active operations."
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/api/dispatches/${dispatchId}/archive`, {
        method: 'PUT',
        credentials: 'include'
      });

      if (res.ok) {
        const updated = await res.json();
        setDispatches(prev => prev.map(d => d.id === dispatchId ? { ...d, status: updated.status || 'archived' } : d));
      } else {
        const payload = await res.json().catch(() => ({}));
        console.error('Failed to archive dispatch:', payload?.error || res.statusText);
      }
    } catch (err) {
      console.error('Failed to archive dispatch:', err);
    }
  };

  const handleUnarchiveDispatch = async (dispatchId: number) => {
    const confirmed = window.confirm(
      "Unarchive this dispatch? It will be returned to active operations."
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/api/dispatches/${dispatchId}/unarchive`, {
        method: 'PUT',
        credentials: 'include'
      });

      if (res.ok) {
        const updated = await res.json();
        setDispatches(prev => prev.map(d => d.id === updated.id ? { ...d, ...updated } : d));
      } else {
        const payload = await res.json().catch(() => ({}));
        console.error('Failed to unarchive dispatch:', payload?.error || res.statusText);
      }
    } catch (err) {
      console.error('Failed to unarchive dispatch:', err);
    }
  };

  const handleDeleteDispatch = async (dispatchId: number) => {
    const confirmed = window.confirm(
      "Delete this dispatch? This can only be undone by creating a new dispatch."
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/api/dispatches/${dispatchId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (res.ok) {
        setDispatches(prev => prev.filter(d => d.id !== dispatchId));
      } else {
        const payload = await res.json().catch(() => ({}));
        console.error('Failed to delete dispatch:', payload?.error || res.statusText);
      }
    } catch (err) {
      console.error('Failed to delete dispatch:', err);
    }
  };

  // Filter dispatches by tab
  const today = new Date().toISOString().split('T')[0];
  const filteredDispatches = useMemo(() => {
    switch (activeTab) {
      case 'today':
        return dispatches.filter(d => d.dispatchDate === today);
      case 'active':
        return dispatches.filter(d => d.status === 'dispatched');
      case 'returned':
        return dispatches.filter(d => d.status === 'returned');
      case 'archived':
        return dispatches.filter(d => d.status === 'archived');
      case 'all':
      default:
        return dispatches;
    }
  }, [dispatches, activeTab, today]);

  // Calculate totals for a dispatch
  const getDispatchTotals = (dispatch: CartDispatch) => {
    const totalOut = dispatch.items.reduce((sum, i) => sum + i.quantityOut, 0);
    const totalReturned = dispatch.items.reduce((sum, i) => sum + (i.quantityReturned || 0), 0);
    const totalSold = dispatch.items.reduce((sum, i) => sum + getUsedOrSoldQty(i), 0);
    const expectedRevenue = dispatch.items.reduce((sum, i) => sum + i.expectedRevenue, 0);
    const actualRevenue = dispatch.items.reduce((sum, i) => sum + (i.actualRevenue || 0), 0);
    return { totalOut, totalReturned, totalSold, expectedRevenue, actualRevenue };
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'dispatched':
        return <Badge className="bg-blue-500"><Truck className="h-3 w-3 mr-1" />On Route</Badge>;
      case 'returned':
        return <Badge className="bg-yellow-500"><Clock className="h-3 w-3 mr-1" />Returned</Badge>;
      case 'reconciled':
        return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Reconciled</Badge>;
      case 'archived':
        return <Badge className="bg-gray-500">Archived</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'siomai': return <ShoppingCart className="h-4 w-4" />;
      case 'fuel': return <Fuel className="h-4 w-4" />;
      case 'lpg': return <Flame className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading dispatches...</div>;
  }

  // Vendor view - show their active dispatch
  if (!isAdmin) {
    const myDispatch = dispatches.find(d => d.vendorId === currentUser?.id && d.status === 'dispatched');
    
    return (
      <div className="space-y-6 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">My Cart Load-Out</h1>
            <p className="text-muted-foreground">Today's dispatch items</p>
          </div>
        </div>

        {myDispatch ? (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Active Dispatch</CardTitle>
                  <CardDescription>
                    Dispatched at {new Date(myDispatch.dispatchTime).toLocaleTimeString()}
                  </CardDescription>
                  {myDispatch.cartName && (
                    <p className="text-sm text-muted-foreground mt-1">Cart: {myDispatch.cartName}</p>
                  )}
                </div>
                {getStatusBadge(myDispatch.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="md:hidden space-y-3">
                {myDispatch.items.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{item.itemName}</p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          {getCategoryIcon(item.itemCategory)}
                          <span className="capitalize">{item.itemCategory}</span>
                        </div>
                      </div>
                      <div className="text-right text-xs text-muted-foreground">
                        <p className="text-sm font-semibold text-gray-800 dark:text-white">{item.quantityOut} {item.unit}</p>
                        <p>Out</p>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                        <p className="text-[11px]">Returned</p>
                        <p className="text-sm text-gray-800 dark:text-white">
                          {item.quantityReturned !== null ? `${item.quantityReturned} ${item.unit}` : '-'}
                        </p>
                      </div>
                      <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                        <p className="text-[11px]">{getSoldOrUsedLabel(item)}</p>
                        <p className="text-sm text-gray-800 dark:text-white">
                          {`${getUsedOrSoldQty(item)} ${item.unit}`}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden md:block overflow-x-auto">
                <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Qty Out</TableHead>
                    <TableHead className="text-right">Returned</TableHead>
                    <TableHead className="text-right">Sold / Used</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myDispatch.items.map(item => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.itemName}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(item.itemCategory)}
                          <span className="capitalize">{item.itemCategory}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{item.quantityOut} {item.unit}</TableCell>
                      <TableCell className="text-right">
                        {item.quantityReturned !== null ? `${item.quantityReturned} ${item.unit}` : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        {`${getUsedOrSoldQty(item)} ${item.unit}`}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                </Table>
              </div>
              
              <Separator className="my-4" />
              
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-muted-foreground">Expected Revenue</p>
                  <p className="text-xl font-bold">₱{getDispatchTotals(myDispatch).expectedRevenue.toLocaleString()}</p>
                </div>
                <Button 
                  onClick={() => {
                    setSelectedDispatch(myDispatch);
                    setReturnItems(myDispatch.items.map(i => ({ itemId: i.id, quantityReturned: 0 })));
                    setShowReturnDialog(true);
                  }}
                >
                  <ClipboardCheck className="h-4 w-4 mr-2" />
                  Record Returns
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Truck className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No Active Dispatch</h3>
              <p className="text-muted-foreground">You don't have any active dispatch for today.</p>
              <p className="text-sm text-muted-foreground mt-2">Please contact the admin to dispatch your cart.</p>
            </CardContent>
          </Card>
        )}

        {/* Return Dialog */}
        <Dialog open={showReturnDialog} onOpenChange={setShowReturnDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Record Returns</DialogTitle>
              <DialogDescription>
                Enter the quantity of items returned (unsold items brought back)
              </DialogDescription>
            </DialogHeader>
            
            {selectedDispatch && (
              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Qty Out</TableHead>
                      <TableHead className="text-right">Returned</TableHead>
                      <TableHead className="text-right">Sold / Used</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedDispatch.items.map((item) => {
                      const returnQty = returnItems.find(r => r.itemId === item.id)?.quantityReturned || 0;
                      const soldQty = Number.isFinite(Number(item.quantitySold))
                        ? Number(item.quantitySold)
                        : (Number(item.quantityOut || 0) - Number(returnQty || 0));
                      return (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.itemName}</TableCell>
                          <TableCell className="text-right">{item.quantityOut}</TableCell>
                          <TableCell className="text-right">
                            <Input
                              type="number"
                              min={0}
                              max={item.quantityOut}
                              value={returnQty}
                              onChange={(e) => {
                                const val = Math.min(parseInt(e.target.value) || 0, item.quantityOut);
                                setReturnItems(prev => 
                                  prev.map(r => r.itemId === item.id ? { ...r, quantityReturned: val } : r)
                                );
                              }}
                              className="w-20 text-right"
                            />
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {soldQty}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                  </Table>
                </div>
              </div>
            )}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowReturnDialog(false)}>Cancel</Button>
              <Button onClick={handleRecordReturn}>Submit Returns</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Admin view
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Cart Dispatch Management</h1>
          <p className="text-muted-foreground">Manage cart load-outs and returns</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setMobileView("cards")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                mobileView === "cards" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white shadow" : "text-gray-500 dark:text-gray-400 dark:text-gray-500"
              }`}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setMobileView("table")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                mobileView === "table" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white shadow" : "text-gray-500 dark:text-gray-400 dark:text-gray-500"
              }`}
            >
              Table
            </button>
          </div>
          <Dialog open={showNewDispatch} onOpenChange={(open) => {
            setShowNewDispatch(open);
            if (open) initializeDispatchItems();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Dispatch
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl w-[calc(100vw-2rem)] sm:w-full max-h-[90vh] overflow-y-auto overflow-x-hidden">
            <DialogHeader>
              <DialogTitle>Create New Dispatch</DialogTitle>
              <DialogDescription>
                Load a cart with inventory items before sending out a vendor
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Vendor Selection */}
              <div className="space-y-2">
                <Label>Select Vendor</Label>
                <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a vendor..." />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map(v => (
                      <SelectItem key={v.id} value={v.id.toString()}>
                        {v.name} ({v.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Cart Selection */}
              <div className="space-y-2">
                <Label>Select Cart</Label>
                <Select value={selectedCart} onValueChange={setSelectedCart}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a cart..." />
                  </SelectTrigger>
                  <SelectContent>
                    {cartUnits.map(c => {
                      const inUse = activeCartIds.has(Number(c.id));
                      return (
                        <SelectItem key={c.id} value={c.id.toString()} disabled={inUse}>
                          {c.name}{inUse ? ' (In Use)' : ''}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Items by Category */}
              {DISPATCH_TEMPLATES.map(cat => (
                <div key={cat.category} className="space-y-2">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(cat.category)}
                    <h3 className="font-semibold capitalize">{cat.category}</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {dispatchItems
                      .filter(i => i.itemCategory === cat.category)
                      .map((item) => {
                        const linkedInventory = item.inventoryId
                          ? inventory.find((inv) => Number(inv.id) === Number(item.inventoryId))
                          : undefined;
                        const maxQty = Number.isFinite(Number(linkedInventory?.currentStock))
                          ? Number(linkedInventory?.currentStock)
                          : 0;
                        const requiredMinQty = item.required ? Math.max(1, Number(item.minRequiredQty || 1)) : 0;
                        const minQty = item.required ? requiredMinQty : 0;
                        const isRequired = Boolean(item.required);
                        const isUnavailable = !item.inventoryId || maxQty <= 0;

                        return (
                        <div key={item.itemName} className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 border rounded-lg">
                          <input
                            type="checkbox"
                            checked={itemChecks[item.itemName] ?? true}
                            disabled={isUnavailable || isRequired}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setItemChecks((prev) => ({ ...prev, [item.itemName]: checked }));
                              setDispatchItems((prev) => prev.map((i) =>
                                i.itemName === item.itemName
                                  ? {
                                      ...i,
                                      quantityOut: checked
                                        ? Math.min(maxQty, Math.max(i.quantityOut, getDefaultQty(i.itemName), minQty))
                                        : 0,
                                    }
                                  : i
                              ));
                            }}
                            className="mt-1 sm:mt-0"
                          />
                          <div className="flex-1">
                            <p className="font-medium">{item.itemName}</p>
                            <p className="text-sm text-muted-foreground">
                              ₱{item.unitPrice} per {item.unit}
                            </p>
                            {isRequired && (
                              <p className="text-xs text-blue-600">
                                Required per dispatch (min {requiredMinQty} {item.unit})
                              </p>
                            )}
                            <p className={`text-xs ${isUnavailable ? 'text-red-500' : 'text-muted-foreground'}`}>
                              {item.inventoryId
                                ? `Available: ${maxQty} ${item.unit}`
                                : 'Not linked to inventory'}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 justify-between sm:justify-end">
                            <Button
                              variant="outline"
                              size="icon"
                              disabled={!itemChecks[item.itemName] || isUnavailable || (isRequired && item.quantityOut <= minQty)}
                              onClick={() => {
                                setDispatchItems(prev => prev.map(i => 
                                  i.itemName === item.itemName 
                                    ? { ...i, quantityOut: Math.max(minQty, i.quantityOut - 10) }
                                    : i
                                ));
                              }}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <Input
                              type="number"
                              min={minQty}
                              max={Math.max(0, maxQty)}
                              value={item.quantityOut}
                              disabled={!itemChecks[item.itemName] || isUnavailable}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 0;
                                const next = Math.min(Math.max(minQty, val), Math.max(0, maxQty));
                                setDispatchItems(prev => prev.map(i =>
                                  i.itemName === item.itemName ? { ...i, quantityOut: next } : i
                                ));
                              }}
                              className="w-20 text-center"
                            />
                            <Button
                              variant="outline"
                              size="icon"
                              disabled={!itemChecks[item.itemName] || isUnavailable || item.quantityOut >= maxQty}
                              onClick={() => {
                                setDispatchItems(prev => prev.map(i =>
                                  i.itemName === item.itemName 
                                    ? { ...i, quantityOut: Math.min(maxQty, i.quantityOut + 10) }
                                    : i
                                ));
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        );
                      })}
                  </div>
                </div>
              ))}

              {/* Notes */}
              <div className="space-y-2">
                <Label>Notes (optional)</Label>
                <Input
                  placeholder="Any special instructions..."
                  value={dispatchNotes}
                  onChange={(e) => setDispatchNotes(e.target.value)}
                />
              </div>

              {/* Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Dispatch Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Items</p>
                      <p className="text-xl font-bold">
                        {dispatchItems.reduce((sum, i) => sum + i.quantityOut, 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Expected Revenue</p>
                      <p className="text-xl font-bold">
                        ₱{dispatchItems.reduce((sum, i) => sum + (i.quantityOut * i.unitPrice), 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowNewDispatch(false)}>Cancel</Button>
              <Button onClick={handleCreateDispatch} disabled={!selectedVendor || !selectedCart || activeCartIds.has(Number(selectedCart))}>
                <Truck className="h-4 w-4 mr-2" />
                Dispatch Cart
              </Button>
            </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Dispatches</p>
                <p className="text-2xl font-bold">{dispatches.filter(d => d.dispatchDate === today).length}</p>
              </div>
              <Truck className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">On Route</p>
                <p className="text-2xl font-bold">{dispatches.filter(d => d.status === 'dispatched').length}</p>
              </div>
              <ArrowRight className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Returned</p>
                <p className="text-2xl font-bold">{dispatches.filter(d => d.status === 'returned').length}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Reconciled</p>
                <p className="text-2xl font-bold">{dispatches.filter(d => d.status === 'reconciled').length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dispatch List */}
      <Card>
        <CardHeader>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="flex flex-wrap gap-1">
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="returned">Pending Reconciliation</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
              <TabsTrigger value="all">All Dispatches</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {filteredDispatches.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No dispatches found</p>
            </div>
          ) : (
            <>
              <div className={mobileView === "cards" ? "md:hidden space-y-3" : "hidden"}>
                {filteredDispatches.map((dispatch) => {
                  const totals = getDispatchTotals(dispatch);
                  const hasDiscrepancy = dispatch.status === 'reconciled' &&
                    dispatch.items.some(i => (i.discrepancy || 0) !== 0);
                  return (
                    <div key={dispatch.id} className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{dispatch.vendorName}</p>
                          <p className="text-xs text-muted-foreground truncate">{dispatch.vendorEmail}</p>
                          <p className="text-xs text-muted-foreground mt-1">Cart: {dispatch.cartName || '—'}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {getStatusBadge(dispatch.status)}
                            {hasDiscrepancy && (
                              <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(dispatch.dispatchDate).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(dispatch.dispatchTime).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                        <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                          <p className="text-[11px]">Items Out</p>
                          <p className="text-sm text-gray-800 dark:text-white">{totals.totalOut}</p>
                        </div>
                        <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                          <p className="text-[11px]">Returned</p>
                          <p className="text-sm text-gray-800 dark:text-white">{totals.totalReturned}</p>
                        </div>
                        <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                          <p className="text-[11px]">Expected</p>
                          <p className="text-sm text-gray-800 dark:text-white">₱{totals.expectedRevenue.toLocaleString()}</p>
                        </div>
                        <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                          <p className="text-[11px]">Actual</p>
                          <p className="text-sm text-gray-800 dark:text-white">
                            {dispatch.status === 'reconciled' ? `₱${totals.actualRevenue.toLocaleString()}` : '-'}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {dispatch.status === 'dispatched' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 h-10"
                            onClick={() => {
                              setSelectedDispatch(dispatch);
                              setReturnItems(dispatch.items.map(i => ({ itemId: i.id, quantityReturned: 0 })));
                              setShowReturnDialog(true);
                            }}
                          >
                            Record Return
                          </Button>
                        )}
                        {dispatch.status === 'dispatched' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            className="flex-1 h-10"
                            onClick={() => handleArchiveDispatch(dispatch.id)}
                          >
                            Archive
                          </Button>
                        )}
                        {dispatch.status === 'dispatched' && (
                          <Button
                            variant="destructive"
                            size="sm"
                            className="flex-1 h-10"
                            onClick={() => handleDeleteDispatch(dispatch.id)}
                          >
                            Delete Dispatch
                          </Button>
                        )}
                        {dispatch.status === 'returned' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 h-10"
                            onClick={() => handleReconcile(dispatch.id)}
                          >
                            Reconcile
                          </Button>
                        )}
                        {dispatch.status === 'archived' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            className="flex-1 h-10"
                            onClick={() => handleUnarchiveDispatch(dispatch.id)}
                          >
                            Unarchive
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className={`${mobileView === "table" ? "block" : "hidden"} md:block overflow-x-auto`}>
                <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Cart</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Items Out</TableHead>
                  <TableHead className="text-right">Returned</TableHead>
                  <TableHead className="text-right">Expected</TableHead>
                  <TableHead className="text-right">Actual</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDispatches.map(dispatch => {
                  const totals = getDispatchTotals(dispatch);
                  const hasDiscrepancy = dispatch.status === 'reconciled' && 
                    dispatch.items.some(i => (i.discrepancy || 0) !== 0);
                  
                  return (
                    <TableRow key={dispatch.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{dispatch.vendorName}</p>
                          <p className="text-sm text-muted-foreground">{dispatch.vendorEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">{dispatch.cartName || '—'}</span>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{new Date(dispatch.dispatchDate).toLocaleDateString()}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(dispatch.dispatchTime).toLocaleTimeString()}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(dispatch.status)}
                          {hasDiscrepancy && (
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{totals.totalOut}</TableCell>
                      <TableCell className="text-right">{totals.totalReturned}</TableCell>
                      <TableCell className="text-right">₱{totals.expectedRevenue.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        {dispatch.status === 'reconciled' 
                          ? `₱${totals.actualRevenue.toLocaleString()}`
                          : '-'
                        }
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {dispatch.status === 'dispatched' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedDispatch(dispatch);
                                setReturnItems(dispatch.items.map(i => ({ itemId: i.id, quantityReturned: 0 })));
                                setShowReturnDialog(true);
                              }}
                            >
                              Record Return
                            </Button>
                          )}
                          {dispatch.status === 'dispatched' && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleArchiveDispatch(dispatch.id)}
                            >
                              Archive
                            </Button>
                          )}
                          {dispatch.status === 'dispatched' && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteDispatch(dispatch.id)}
                            >
                              Delete
                            </Button>
                          )}
                          {dispatch.status === 'returned' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleReconcile(dispatch.id)}
                            >
                              Reconcile
                            </Button>
                          )}
                          {dispatch.status === 'archived' && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleUnarchiveDispatch(dispatch.id)}
                            >
                              Unarchive
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Return Dialog */}
      <Dialog open={showReturnDialog} onOpenChange={setShowReturnDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Record Returns for {selectedDispatch?.vendorName}</DialogTitle>
            <DialogDescription>
              Enter the quantity of items returned (unsold items brought back)
            </DialogDescription>
          </DialogHeader>
          
          {selectedDispatch && (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Qty Out</TableHead>
                    <TableHead className="text-right">Returned</TableHead>
                    <TableHead className="text-right">Sold / Used</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedDispatch.items.map((item) => {
                    const returnQty = returnItems.find(r => r.itemId === item.id)?.quantityReturned || 0;
                    const soldQty = item.quantityOut - returnQty;
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.itemName}</TableCell>
                        <TableCell className="text-right">{item.quantityOut}</TableCell>
                        <TableCell className="text-right">
                          <Input
                            type="number"
                            min={0}
                            max={item.quantityOut}
                            value={returnQty}
                            onChange={(e) => {
                              const val = Math.min(parseInt(e.target.value) || 0, item.quantityOut);
                              setReturnItems(prev => 
                                prev.map(r => r.itemId === item.id ? { ...r, quantityReturned: val } : r)
                              );
                            }}
                            className="w-20 text-right"
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {soldQty}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
                </Table>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReturnDialog(false)}>Cancel</Button>
            <Button onClick={handleRecordReturn}>Submit Returns</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
