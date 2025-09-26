'use client'
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { crearTickeo, crearYAsignarCargo, asignarHorarioAUsuario } from '@/lib/atributos';
import { toast } from 'sonner';


const HORARIOS_FIJOS = [
    { id: 1, hora_ingreso: '08:00:00', hora_salida: '18:00:00' }, 
    { id: 2, hora_ingreso: '09:00:00', hora_salida: '20:00:00' }, 
];

export default function FormularioAtributos({ usuario, onUpdate }) {
    
    const [isLoading, setIsLoading] = useState(false);
    const [newCargoNombre, setNewCargoNombre] = useState('');
    const [newCargoSueldo, setNewCargoSueldo] = useState('');
    const [selectedHorarioId, setSelectedHorarioId] = useState(''); 
    const [newTickeoHora, setNewTickeoHora] = useState(new Date().toTimeString().split(' ')[0].substring(0, 5)); 
    const [newTickeoTipo, setNewTickeoTipo] = useState('entrada');

    const handleAddTickeo = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const { error } = await crearTickeo(usuario.id, newTickeoHora, newTickeoTipo);
        if (error) {
            toast.error('Error al registrar tickeo: ' + error);
        } else {
            toast.success('Tickeo registrado correctamente.');
            onUpdate();
        }
        setIsLoading(false);
    };

    const handleAsignarCargo = async (e) => {
        e.preventDefault();
        if (!newCargoNombre || !newCargoSueldo) return;
        setIsLoading(true);
        const { error } = await crearYAsignarCargo(usuario.id, newCargoNombre, newCargoSueldo);
        if (error) {
            toast.error('Error al asignar cargo: ' + error);
        } else {
            toast.success('Cargo asignado correctamente.');
            setNewCargoNombre('');
            setNewCargoSueldo('');
            onUpdate();
        }
        setIsLoading(false);
    };

    const handleAsignarHorario = async (e) => {
        e.preventDefault();
        if (!selectedHorarioId) return;
        setIsLoading(true);
        const { error } = await asignarHorarioAUsuario(usuario.id, selectedHorarioId);
        if (error) {
            toast.error('Error al asignar horario: ' + error);
        } else {
            toast.success('Horario asignado correctamente.');
            onUpdate();
        }
        setIsLoading(false);
    };

    return (
        <Card className="w-full shadow-none border-none">
            <CardContent>
                <Tabs defaultValue="tickeo" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="tickeo">Tickeo</TabsTrigger>
                        <TabsTrigger value="cargo">Cargo</TabsTrigger>
                        <TabsTrigger value="horario">Horario</TabsTrigger>
                    </TabsList>

                    {/* Pestaña 1: Tickeo */}
                    <TabsContent value="tickeo" className="mt-4 p-4 border rounded-md">
                        <form onSubmit={handleAddTickeo} className="space-y-4">
                            <Label className="block font-bold text-green-700">Registrar Tickeo (Hoy)</Label>
                            <div className='flex gap-2'>
                                <Input type="time" value={newTickeoHora} onChange={(e) => setNewTickeoHora(e.target.value)} required />
                                <Select value={newTickeoTipo} onValueChange={setNewTickeoTipo} required>
                                    <SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="entrada">Entrada</SelectItem>
                                        <SelectItem value="salida">Salida</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? 'Guardando...' : 'Guardar Tickeo'}
                            </Button>
                        </form>
                    </TabsContent>

                    {/* Pestaña 2: Cargo */}
                    <TabsContent value="cargo" className="mt-4 p-4 border rounded-md">
                        <form onSubmit={handleAsignarCargo} className="space-y-4">
                            <Label>Crear y Asignar Nuevo Cargo</Label>
                            <Input value={newCargoNombre} onChange={(e) => setNewCargoNombre(e.target.value)} placeholder="Nombre del Cargo" required />
                            <Input type="number" value={newCargoSueldo} onChange={(e) => setNewCargoSueldo(e.target.value)} placeholder="Sueldo" required />
                            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isLoading}>
                                {isLoading ? 'Procesando...' : 'Crear y Asignar Cargo'}
                            </Button>
                        </form>
                    </TabsContent>

                    {/* Pestaña 3: Horario */}
                    <TabsContent value="horario" className="mt-4 p-4 border rounded-md">
                        <form onSubmit={handleAsignarHorario} className="space-y-4">
                            <Label>Asignar Horario Fijo</Label>
                            <Select onValueChange={setSelectedHorarioId} value={selectedHorarioId} required>
                                <SelectTrigger><SelectValue placeholder="Seleccione un Horario" /></SelectTrigger>
                                <SelectContent>
                                    {HORARIOS_FIJOS.map(h => (
                                        <SelectItem key={h.id} value={h.id.toString()}>
                                            {h.hora_ingreso.substring(0, 5)} - {h.hora_salida.substring(0, 5)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700" disabled={isLoading}>
                                {isLoading ? 'Guardando...' : 'Guardar Horario'}
                            </Button>
                        </form>
                    </TabsContent>

                </Tabs>
            </CardContent>
        </Card>
    );
}