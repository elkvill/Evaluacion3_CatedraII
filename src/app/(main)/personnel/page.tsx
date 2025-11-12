"use client";

import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreHorizontal, PlusCircle, Search, Trash2, Edit } from "lucide-react";
import { MOCK_PERSONNEL } from "@/lib/mock-data";
import type { Personnel, Department } from "@/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { departmentOptions } from '@/types';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres."),
  position: z.string().min(2, "El cargo debe tener al menos 2 caracteres."),
  department: z.enum(departmentOptions, { required_error: "Por favor selecciona un departamento." }),
});

export default function PersonnelPage() {
  const [personnel, setPersonnel] = useState<Personnel[]>(MOCK_PERSONNEL);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<Department | "all">("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPersonnel, setEditingPersonnel] = useState<Personnel | null>(null);
  
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      position: "",
    },
  });

  const filteredPersonnel = useMemo(() => {
    return personnel.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = departmentFilter === 'all' || p.department === departmentFilter;
      return matchesSearch && matchesDept;
    });
  }, [personnel, searchTerm, departmentFilter]);

  const departmentCounts = useMemo(() => {
    const counts = personnel.reduce((acc, p) => {
      acc[p.department] = (acc[p.department] || 0) + 1;
      return acc;
    }, {} as Record<Department, number>);
    counts["all"] = personnel.length;
    return counts;
  }, [personnel]);

  const handleAddNew = () => {
    setEditingPersonnel(null);
    form.reset({ name: "", position: "", department: undefined });
    setIsFormOpen(true);
  };

  const handleEdit = (p: Personnel) => {
    setEditingPersonnel(p);
    form.reset(p);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    setPersonnel(personnel.filter(p => p.id !== id));
    toast({
        title: "Personal eliminado",
        description: "El empleado ha sido eliminado exitosamente.",
      });
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (editingPersonnel) {
      setPersonnel(personnel.map(p => p.id === editingPersonnel.id ? { ...p, ...values, id: p.id, avatarUrl: p.avatarUrl, joinDate: p.joinDate } as Personnel : p));
      toast({
        title: "Personal actualizado",
        description: "Los datos del empleado han sido actualizados.",
      });
    } else {
      const newId = (Math.max(...personnel.map(p => parseInt(p.id))) + 1).toString();
      const newPersonnel: Personnel = {
        ...values,
        id: newId,
        avatarUrl: `https://picsum.photos/seed/${newId}/200/200`,
        joinDate: new Date().toISOString().split('T')[0],
      };
      setPersonnel([...personnel, newPersonnel]);
      toast({
        title: "Personal agregado",
        description: "El nuevo empleado ha sido agregado exitosamente.",
      });
    }
    setIsFormOpen(false);
    setEditingPersonnel(null);
  };

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).slice(0, 2).join("");
  
  const allDepartments: (Department | "all")[] = ["all", ...departmentOptions];

  return (
    <div className="flex flex-col gap-6">
       <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por nombre..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={handleAddNew} className="whitespace-nowrap">
          <PlusCircle className="mr-2 h-4 w-4" />
          Agregar Empleado
        </Button>
      </div>

      <div className="border-b">
        <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
          {allDepartments.map((dept) => (
             <button
             key={dept}
             onClick={() => setDepartmentFilter(dept)}
             className={`px-3 py-2 transition-colors ${departmentFilter === dept ? 'border-b-2 border-primary text-primary' : 'hover:text-primary'}`}
           >
             {dept === 'all' ? 'Todos' : dept} ({departmentCounts[dept] || 0})
           </button>
          ))}
        </div>
      </div>
      
      <Card className="shadow-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]"></TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead>Fecha de Ingreso</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPersonnel.map(p => (
              <TableRow key={p.id}>
                <TableCell>
                  <Avatar>
                    <AvatarImage src={p.avatarUrl} alt={p.name} />
                    <AvatarFallback>{getInitials(p.name)}</AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.position}</TableCell>
                <TableCell>
                    <Badge variant={
                        p.department === 'Caja' ? 'default' :
                        p.department === 'Almacén' ? 'secondary' :
                        p.department === 'Limpieza' ? 'outline' :
                        'destructive'
                    }>{p.department}</Badge>
                </TableCell>
                <TableCell>{new Date(p.joinDate).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(p)}>
                        <Edit className="mr-2 h-4 w-4" /> Editar
                      </DropdownMenuItem>
                      <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" className="w-full justify-start text-sm font-normal text-red-600 hover:bg-red-50 hover:text-red-600 px-2 py-1.5 relative flex cursor-default select-none items-center rounded-sm outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
                                    <Trash2 className="mr-2 h-4 w-4" /> Eliminar
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Esta acción no se puede deshacer. Esto eliminará permanentemente al empleado de los registros.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(p.id)} className="bg-destructive hover:bg-destructive/90">Eliminar</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filteredPersonnel.length === 0 && (
            <div className="text-center p-8 text-muted-foreground">
                No se encontraron empleados que coincidan con la búsqueda.
            </div>
        )}
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingPersonnel ? "Editar Empleado" : "Agregar Nuevo Empleado"}</DialogTitle>
            <DialogDescription>
              {editingPersonnel ? "Actualiza los detalles del empleado." : "Completa el formulario para agregar un nuevo empleado."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej. Juan Pérez" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="position"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cargo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej. Cajero" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Departamento</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un departamento" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {departmentOptions.map(option => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancelar</Button>
                <Button type="submit">{editingPersonnel ? "Guardar Cambios" : "Agregar Empleado"}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Added a Card component wrapper to match other pages' styling
const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div
      className={`rounded-lg border bg-card text-card-foreground ${className}`}
      {...props}
    />
);

const Badge = ({ className, variant, ...props }: any) => (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors
        ${variant === 'default' && 'border-transparent bg-primary text-primary-foreground'}
        ${variant === 'secondary' && 'border-transparent bg-secondary text-secondary-foreground'}
        ${variant === 'destructive' && 'border-transparent bg-destructive text-destructive-foreground'}
        ${variant === 'outline' && 'text-foreground'}
        ${className}`}
      {...props}
    />
);
