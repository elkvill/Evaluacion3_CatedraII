"use client";

import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { MOCK_INVENTORY, MOCK_QUICK_SALES } from '@/lib/mock-data';
import type { InventoryProduct, QuickSale } from '@/types';
import { TopSalesChart } from '@/components/inventory/top-sales-chart';
import { PlusCircle, Edit, Trash2, AlertCircle, Download } from 'lucide-react';

const productSchema = z.object({
  id: z.string().optional(),
  productName: z.string().min(1, "El nombre es requerido."),
  sku: z.string().min(1, "El SKU es requerido."),
  currentStock: z.coerce.number().min(0, "El stock no puede ser negativo."),
  minStock: z.coerce.number().min(0, "El stock mínimo no puede ser negativo."),
});

const saleSchema = z.object({
  productId: z.string({ required_error: "Por favor selecciona un producto." }),
  quantity: z.coerce.number().min(1, "La cantidad debe ser al menos 1."),
});


export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryProduct[]>(MOCK_INVENTORY);
  const [sales, setSales] = useState<QuickSale[]>(MOCK_QUICK_SALES);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<InventoryProduct | null>(null);
  
  const { toast } = useToast();

  const productForm = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
  });

  const saleForm = useForm<z.infer<typeof saleSchema>>({
    resolver: zodResolver(saleSchema),
  });
  
  const productsOnAlert = useMemo(() => {
    return inventory.filter(p => p.currentStock <= p.minStock);
  }, [inventory]);


  // Product form handlers
  const handleAddNewProduct = () => {
    setEditingProduct(null);
    productForm.reset({ productName: '', sku: '', currentStock: 0, minStock: 0 });
    setIsProductFormOpen(true);
  };

  const handleEditProduct = (p: InventoryProduct) => {
    setEditingProduct(p);
    productForm.reset(p);
    setIsProductFormOpen(true);
  };

  const handleDeleteProduct = (id: string) => {
    setInventory(inventory.filter(p => p.id !== id));
    toast({ title: "Producto eliminado", description: "El producto ha sido eliminado del inventario." });
  };

  const onProductSubmit = (values: z.infer<typeof productSchema>) => {
    if (editingProduct) {
      const updatedProducts = inventory.map(p => p.id === editingProduct.id ? { ...p, ...values } : p);
      setInventory(updatedProducts as InventoryProduct[]);
      toast({ title: "Producto actualizado", description: "El producto ha sido actualizado exitosamente." });
    } else {
      const newProduct: InventoryProduct = {
        id: `prod-${new Date().getTime()}`,
        ...values,
      };
      setInventory([...inventory, newProduct]);
      toast({ title: "Producto agregado", description: "El nuevo producto ha sido agregado al inventario." });
    }
    setIsProductFormOpen(false);
    setEditingProduct(null);
  };

  // Sale form handler
  const onSaleSubmit = (values: z.infer<typeof saleSchema>) => {
    const product = inventory.find(p => p.id === values.productId);
    if (!product) return;

    if (product.currentStock < values.quantity) {
        saleForm.setError("quantity", { type: "manual", message: "No hay suficiente stock para esta venta." });
        return;
    }

    const newSale: QuickSale = {
      id: `sale-${new Date().getTime()}`,
      productId: product.id,
      productName: product.productName,
      quantity: values.quantity,
      saleDate: new Date().toISOString().split('T')[0],
    };

    const updatedInventory = inventory.map(p => 
        p.id === values.productId ? { ...p, currentStock: p.currentStock - values.quantity } : p
    );

    setInventory(updatedInventory);
    setSales(prevSales => [newSale, ...prevSales]);
    
    toast({ title: "Venta registrada", description: `Se vendieron ${values.quantity} unidades de ${product.productName}.` });
    saleForm.reset();
  };

  // CSV Export
  const handleExportCSV = () => {
    if (productsOnAlert.length === 0) {
        toast({ variant: "destructive", title: "Sin datos", description: "No hay productos en alerta para exportar."});
        return;
    }
    const headers = ["Nombre de Producto", "SKU", "Stock Actual", "Stock Mínimo de Alerta"];
    const rows = productsOnAlert.map(p => [p.productName, p.sku, p.currentStock, p.minStock]);
    let csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n" 
        + rows.map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "productos_en_alerta.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1 shadow-md">
                <CardHeader>
                    <CardTitle>Registrar Venta Rápida</CardTitle>
                    <CardDescription>Ingresa una venta para actualizar el stock y el gráfico.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...saleForm}>
                        <form onSubmit={saleForm.handleSubmit(onSaleSubmit)} className="space-y-4">
                            <FormField
                                control={saleForm.control}
                                name="productId"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Producto</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                        <SelectValue placeholder="Selecciona un producto" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {inventory.map(p => (
                                        <SelectItem key={p.id} value={p.id}>{p.productName} ({p.currentStock})</SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                             <FormField
                                control={saleForm.control}
                                name="quantity"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Cantidad Vendida</FormLabel>
                                    <FormControl>
                                    <Input type="number" placeholder="0" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <Button type="submit" className="w-full">Registrar Venta</Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
            <div className="lg:col-span-2">
                <TopSalesChart sales={sales} />
            </div>
        </div>

      <Card className="shadow-md">
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Panel de Inventario</CardTitle>
                <CardDescription>Gestiona el stock de productos y visualiza las alertas.</CardDescription>
            </div>
          <div className='flex gap-2'>
            <Button onClick={handleExportCSV} variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Exportar Alertas (CSV)
            </Button>
            <Button onClick={handleAddNewProduct} size="sm">
              <PlusCircle className="mr-2 h-4 w-4" />
              Agregar Producto
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead></TableHead>
                <TableHead>Producto</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Stock Actual</TableHead>
                <TableHead>Stock Mínimo</TableHead>
                <TableHead className="w-[100px] text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map(p => {
                const isOnAlert = p.currentStock <= p.minStock;
                return (
                  <TableRow key={p.id} className={isOnAlert ? 'bg-destructive/10' : ''}>
                    <TableCell className='w-10'>
                      {isOnAlert && <AlertCircle className="h-5 w-5 text-destructive" />}
                    </TableCell>
                    <TableCell className="font-medium">{p.productName}</TableCell>
                    <TableCell>{p.sku}</TableCell>
                    <TableCell className={`font-bold ${isOnAlert ? 'text-destructive' : ''}`}>{p.currentStock}</TableCell>
                    <TableCell>{p.minStock}</TableCell>
                    <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditProduct(p)}>
                            <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className='text-destructive hover:text-destructive'>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Esta acción no se puede deshacer. Esto eliminará permanentemente el producto.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteProduct(p.id)} className="bg-destructive hover:bg-destructive/90">Eliminar</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {inventory.length === 0 && (
            <div className="text-center p-8 text-muted-foreground">
              No hay productos en el inventario.
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Product Form Dialog */}
      <Dialog open={isProductFormOpen} onOpenChange={setIsProductFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingProduct ? "Editar Producto" : "Agregar Nuevo Producto"}</DialogTitle>
          </DialogHeader>
          <Form {...productForm}>
            <form onSubmit={productForm.handleSubmit(onProductSubmit)} className="space-y-4 py-4">
              <FormField name="productName" control={productForm.control} render={({ field }) => (
                  <FormItem><FormLabel>Nombre del Producto</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField name="sku" control={productForm.control} render={({ field }) => (
                  <FormItem><FormLabel>SKU</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField name="currentStock" control={productForm.control} render={({ field }) => (
                  <FormItem><FormLabel>Stock Actual</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField name="minStock" control={productForm.control} render={({ field }) => (
                  <FormItem><FormLabel>Stock Mínimo de Alerta</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setIsProductFormOpen(false)}>Cancelar</Button>
                <Button type="submit">{editingProduct ? "Guardar Cambios" : "Agregar Producto"}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
