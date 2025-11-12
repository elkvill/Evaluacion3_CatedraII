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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlusCircle, Search, ChevronsUpDown, Star } from "lucide-react";
import { MOCK_PERSONNEL, MOCK_EVALUATIONS, updateEvaluations } from "@/lib/mock-data";
import type { Personnel, Evaluation, EvaluationCriterion } from "@/types";
import { useForm, Controller } from "react-hook-form";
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Slider } from "@/components/ui/slider"
import { evaluationCriteria, criteriaLabels } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

const formSchema = z.object({
  id: z.string().optional(),
  personnelId: z.string({ required_error: "Por favor selecciona un empleado." }),
  date: z.string().min(1, "La fecha es requerida."),
  ...Object.fromEntries(
    evaluationCriteria.map(criterion => [
      criterion,
      z.number().min(1).max(5),
    ])
  ),
});

type EvaluationFormValues = {
  id?: string;
  personnelId: string;
  date: string;
  scores: Record<EvaluationCriterion, number>;
};


export default function EvaluationsPage() {
  const { user } = useAuth();
  const [evaluations, setEvaluations] = useState<Evaluation[]>(MOCK_EVALUATIONS);
  const [personnelFilter, setPersonnelFilter] = useState<string>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvaluation, setEditingEvaluation] = useState<Evaluation | null>(null);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      ...Object.fromEntries(evaluationCriteria.map(c => [c, 3])),
    },
  });

  const filteredEvaluations = useMemo(() => {
    if (personnelFilter === 'all') return evaluations;
    return evaluations.filter(ev => ev.personnelId === personnelFilter);
  }, [evaluations, personnelFilter]);

  const handleAddNew = () => {
    setEditingEvaluation(null);
    const defaultScores = Object.fromEntries(evaluationCriteria.map(c => [c, 3]));
    form.reset({ 
        personnelId: undefined,
        date: new Date().toISOString().split('T')[0],
        ...defaultScores
    });
    setIsFormOpen(true);
  };

  const handleEdit = (ev: Evaluation) => {
    setEditingEvaluation(ev);
    form.reset({
      id: ev.id,
      personnelId: ev.personnelId,
      date: ev.date,
      ...ev.scores,
    });
    setIsFormOpen(true);
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const scores = Object.fromEntries(
      evaluationCriteria.map(c => [c, values[c]])
    ) as Record<EvaluationCriterion, number>;
    
    const averageScore = parseFloat(
      (evaluationCriteria.reduce((acc, c) => acc + values[c], 0) / evaluationCriteria.length).toFixed(2)
    );
    
    const personnel = MOCK_PERSONNEL.find(p => p.id === values.personnelId);
    if (!personnel) return;

    if (editingEvaluation) {
      const updatedEval: Evaluation = {
        id: editingEvaluation.id,
        personnelId: values.personnelId,
        personnelName: personnel.name,
        evaluator: user?.displayName ?? 'Gerente',
        date: values.date,
        scores,
        averageScore,
      };
      const newEvals = evaluations.map(ev => ev.id === editingEvaluation.id ? updatedEval : ev);
      setEvaluations(newEvals);
      updateEvaluations(newEvals);
      toast({
        title: "Evaluación actualizada",
        description: `La evaluación de ${personnel.name} ha sido actualizada.`,
      });
    } else {
      const newId = (Math.random() + 1).toString(36).substring(7);
       const newEval: Evaluation = {
        id: newId,
        personnelId: values.personnelId,
        personnelName: personnel.name,
        evaluator: user?.displayName ?? 'Gerente',
        date: values.date,
        scores,
        averageScore,
      };
      const newEvals = [newEval, ...evaluations];
      setEvaluations(newEvals);
      updateEvaluations(newEvals);
      toast({
        title: "Evaluación creada",
        description: `Se ha registrado una nueva evaluación para ${personnel.name}.`,
      });
    }
    setIsFormOpen(false);
    setEditingEvaluation(null);
  };

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).slice(0, 2).join("");

  return (
    <div className="flex flex-col gap-6">
       <div className="flex items-center justify-between gap-4">
        <div>
          <Select value={personnelFilter} onValueChange={setPersonnelFilter}>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Filtrar por empleado..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los empleados</SelectItem>
              {MOCK_PERSONNEL.map(p => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handleAddNew} className="whitespace-nowrap">
          <PlusCircle className="mr-2 h-4 w-4" />
          Nueva Evaluación
        </Button>
      </div>
      
      <Card className="shadow-md">
        <Accordion type="single" collapsible className="w-full">
            {filteredEvaluations.map(ev => (
              <AccordionItem value={ev.id} key={ev.id}>
                <AccordionTrigger className="px-6 py-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                        <Avatar>
                            <AvatarImage src={MOCK_PERSONNEL.find(p=>p.id === ev.personnelId)?.avatarUrl} alt={ev.personnelName} />
                            <AvatarFallback>{getInitials(ev.personnelName)}</AvatarFallback>
                        </Avatar>
                        <div className='text-left'>
                            <p className="font-semibold">{ev.personnelName}</p>
                            <p className="text-sm text-muted-foreground">Evaluador: {ev.evaluator}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                          <Star className="w-5 h-5 text-yellow-400" />
                          <span className="font-bold text-lg">{ev.averageScore.toFixed(2)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground hidden md:block">
                            {new Date(ev.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleEdit(ev); }}>Editar</Button>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pt-2 pb-4 bg-muted/20">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {evaluationCriteria.map(criterion => (
                      <div key={criterion} className="bg-background/50 p-3 rounded-lg border">
                          <p className="text-sm font-medium text-muted-foreground">{criteriaLabels[criterion]}</p>
                          <p className="text-2xl font-bold">{ev.scores[criterion]}</p>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
        </Accordion>
        {filteredEvaluations.length === 0 && (
            <div className="text-center p-8 text-muted-foreground">
                No se encontraron evaluaciones.
            </div>
        )}
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingEvaluation ? "Editar Evaluación" : "Nueva Evaluación de Desempeño"}</DialogTitle>
            <DialogDescription>
              {editingEvaluation ? "Actualiza las calificaciones de la evaluación." : "Completa el formulario para registrar una nueva evaluación."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
            <FormField
                control={form.control}
                name="personnelId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Empleado</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!!editingEvaluation}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un empleado" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {MOCK_PERSONNEL.map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Evaluación</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <h3 className="font-semibold text-foreground pt-4 border-t">Criterios de Evaluación</h3>

              {evaluationCriteria.map(criterion => (
                 <Controller
                    key={criterion}
                    name={criterion}
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <div className="flex items-center justify-between">
                                <FormLabel>{criteriaLabels[criterion]}</FormLabel>
                                <span className="text-lg font-bold w-12 text-center text-primary">{field.value}</span>
                            </div>
                            <FormControl>
                                <Slider
                                    min={1}
                                    max={5}
                                    step={1}
                                    value={[field.value]}
                                    onValueChange={(vals) => field.onChange(vals[0])}
                                />
                            </FormControl>
                        </FormItem>
                     )}
                 />
              ))}

              <DialogFooter className="sticky bottom-0 bg-background pt-4">
                <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancelar</Button>
                <Button type="submit">{editingEvaluation ? "Guardar Cambios" : "Crear Evaluación"}</Button>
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
