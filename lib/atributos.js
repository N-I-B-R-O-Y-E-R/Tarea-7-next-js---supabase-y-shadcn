import { supabase } from './supabase'

// Crea el registro de tickeos
export async function crearTickeo(id_usuario, hora, tipo) {
    try {
        const { error } = await supabase
            .from('tickeos')
            .insert({
                id_usuario: id_usuario,
                fecha: new Date().toISOString().split('T')[0], 
                hora: hora,
                tipo: tipo,
            });
        if (error) throw error
        return { error: null }
    } catch (error) {
        return { error: error.message }
    }
}

// sirve para crear el nuevo cargo
export async function crearYAsignarCargo(id_usuario, nombreCargo, sueldo) {
    try {
       
        const { data: cargoData, error: cargoError } = await supabase
            .from('cargos')
            .insert({ cargo: nombreCargo, sueldo: parseInt(sueldo) })
            .select('id')
            .single();

        if (cargoError) throw cargoError;
        
        const newCargoId = cargoData.id;

        // asigna el cargo al usuario
        const { error: relError } = await supabase
            .from('cargos_usuarios')
            .insert({
                id_usuario: id_usuario,
                id_cargo: newCargoId,
                fecha_inicio: new Date().toISOString().split('T')[0]
            });
        
        if (relError) throw relError;
        return { error: null };
    } catch (error) {
        return { error: error.message };
    }
}

// Asigna un horario existente al usuario que creamos en formularioatributos
export async function asignarHorarioAUsuario(id_usuario, id_horario) {
    try {
        const { error } = await supabase
            .from('usuarios')
            .update({ id_horarios: id_horario })
            .eq('id', id_usuario);
        
        if (error) throw error;
        return { error: null };
    } catch (error) {
        return { error: error.message };
    }
}