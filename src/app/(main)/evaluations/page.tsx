"use client";

import React, { useState, useMemo, useEffect } from 'react';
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
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlusCircle, Search, ChevronsUpDown, Star, FileText } from "lucide-react";
import { MOCK_PERSONNEL, MOCK_EVALUATIONS, updateEvaluations } from "@/lib/mock-data";
import type { Personnel, Evaluation } from "@/types";
import { getCriteriaForPosition } from "@/types";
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
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

const formSchema = z.object({
  id: z.string().optional(),
  personnelId: z.string({ required_error: "Por favor selecciona un empleado." }),
  date: z.string().min(1, "La fecha es requerida."),
  scores: z.record(z.number().min(1).max(5)),
  comments: z.string().min(1, "Los comentarios son requeridos."),
});

export default function EvaluationsPage() {
  const { user } = useAuth();
  const [evaluations, setEvaluations] = useState<Evaluation[]>(MOCK_EVALUATIONS);
  const [personnelFilter, setPersonnelFilter] = useState<string>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvaluation, setEditingEvaluation] = useState<Evaluation | null>(null);
  const [currentCriteria, setCurrentCriteria] = useState<Record<string, string> | null>(null);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      scores: {},
      comments: ""
    },
  });

  const personnelIdValue = form.watch("personnelId");

  useEffect(() => {
    if (personnelIdValue) {
      const selectedPersonnel = MOCK_PERSONNEL.find(p => p.id === personnelIdValue);
      if (selectedPersonnel) {
        const criteria = getCriteriaForPosition(selectedPersonnel.position);
        setCurrentCriteria(criteria);
        // Reset scores for new criteria
        const defaultScores = Object.keys(criteria || {}).reduce((acc, key) => {
            acc[key] = 3; // Default score to 3
            return acc;
        }, {} as Record<string, number>);
        form.setValue("scores", defaultScores);
      }
    } else {
      setCurrentCriteria(null);
    }
  }, [personnelIdValue, form]);


  const filteredEvaluations = useMemo(() => {
    if (personnelFilter === 'all') return evaluations;
    return evaluations.filter(ev => ev.personnelId === personnelFilter);
  }, [evaluations, personnelFilter]);

  const handleAddNew = () => {
    setEditingEvaluation(null);
    setCurrentCriteria(null);
    form.reset({ 
        personnelId: undefined,
        date: new Date().toISOString().split('T')[0],
        scores: {},
        comments: "",
    });
    setIsFormOpen(true);
  };

  const handleEdit = (ev: Evaluation) => {
    setEditingEvaluation(ev);
    const criteria = getCriteriaForPosition(MOCK_PERSONNEL.find(p => p.id === ev.personnelId)?.position || '');
    setCurrentCriteria(criteria);
    form.reset({
      id: ev.id,
      personnelId: ev.personnelId,
      date: ev.date,
      scores: ev.scores,
      comments: ev.comments,
    });
    setIsFormOpen(true);
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const scoreValues = Object.values(values.scores);
    const averageScore = scoreValues.length > 0
      ? parseFloat((scoreValues.reduce((acc, s) => acc + s, 0) / scoreValues.length).toFixed(2))
      : 0;
    
    const personnel = MOCK_PERSONNEL.find(p => p.id === values.personnelId);
    if (!personnel) return;
    
    const criteriaForPosition = getCriteriaForPosition(personnel.position);
    if (!criteriaForPosition) return;

    if (editingEvaluation) {
      const updatedEval: Evaluation = {
        id: editingEvaluation.id,
        personnelId: values.personnelId,
        personnelName: personnel.name,
        evaluator: user?.displayName ?? 'Gerente',
        date: values.date,
        scores: values.scores,
        averageScore,
        comments: values.comments,
        criteria: criteriaForPosition,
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
        scores: values.scores,
        averageScore,
        comments: values.comments,
        criteria: criteriaForPosition,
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
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="md:col-span-2 lg:col-span-3">
                        <h4 className="font-semibold mb-2">Criterios Evaluados</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(ev.criteria).map(([key, label]) => (
                        <div key={key} className="bg-background/50 p-3 rounded-lg border">
                            <p className="text-sm font-medium text-muted-foreground">{label}</p>
                            <p className="text-2xl font-bold">{ev.scores[key]}</p>
                        </div>
                        ))}
                        </div>
                    </div>
                    <div className="md:col-span-2 lg:col-span-3">
                        <h4 className="font-semibold mb-2">Comentarios</h4>
                        <p className="text-sm text-muted-foreground bg-background/50 p-3 rounded-lg border">{ev.comments}</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
        </Accordion>
        {filteredEvaluations.length === 0 && (
            <div className="text-center p-8 text-muted-foreground flex flex-col items-center gap-2">
                <FileText className="w-8 h-8" />
                No se encontraron evaluaciones para este filtro.
            </div>
        )}
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-xl">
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
                            <SelectItem key={p.id} value={p.id}>{p.name} - ({p.position})</SelectItem>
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
              
              {currentCriteria && <h3 className="font-semibold text-foreground pt-4 border-t">Criterios de Evaluación</h3>}

              {currentCriteria && Object.entries(currentCriteria).map(([key, label]) => (
                <FormField
                  key={key}
                  control={form.control}
                  name={`scores.${key}`}
                  render={({ field }) => (
                    <FormItem className="space-y-3 rounded-lg border p-4">
                      <FormLabel className="font-semibold">{label}</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={(value) => field.onChange(parseInt(value))}
                          defaultValue={field.value?.toString()}
                          className="flex items-center space-x-4"
                        >
                          {[1,2,3,4,5].map(val => (
                            <FormItem key={val} className="flex items-center space-x-2 space-y-0">
                                <FormControl>
                                    <RadioGroupItem value={val.toString()} />
                                </FormControl>
                                <FormLabel className="font-normal">{val}</FormLabel>
                            </FormItem>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}

              {currentCriteria && (
                <FormField
                    control={form.control}
                    name="comments"
                    render={({ field }) => (
                    <FormItem className="pt-4 border-t">
                        <FormLabel className="font-semibold">Comentarios Cualitativos</FormLabel>
                        <FormControl>
                        <Textarea
                            placeholder="Añade comentarios sobre el desempeño, áreas de mejora, etc."
                            className="resize-y"
                            {...field}
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              )}

              <DialogFooter className="sticky bottom-0 bg-background pt-4">
                <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancelar</Button>
                <Button type="submit" disabled={!currentCriteria}>{editingEvaluation ? "Guardar Cambios" : "Crear Evaluación"}</Button>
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
