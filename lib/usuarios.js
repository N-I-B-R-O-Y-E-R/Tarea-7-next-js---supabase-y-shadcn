import { supabase } from './supabase'


const RELATION_QUERY = '*, horarios(id, hora_ingreso, hora_salida), cargos_usuarios(fecha_inicio, cargos(id, cargo, sueldo)), tickeos(fecha, hora, tipo, id)'; 


// con esto obtenemos los usuarios con sus relaciones
export async function obtenerUsuarios() { 
    try {
        const { data, error } = await supabase
            .from('usuarios')
            .select(RELATION_QUERY)
            .order('id', { ascending: false}) 
            
        if (error) throw error
        
   
        const sortedData = data.map(u => ({
            ...u,
            // ordena el cargo por la fecha de creacion
            cargos_usuarios: u.cargos_usuarios.sort((a, b) => new Date(b.fecha_inicio) - new Date(a.fecha_inicio)),
            
            // ordena el id descendente
            tickeos: u.tickeos.sort((a, b) => b.id - a.id) 
        }));
        
        return { data: sortedData, error: null }
        
    } catch (error) {
        console.error('Error obteniendo usuarios (Verifica RLS, clave o nombre de columna):', error.message) 
        return { data: null, error: error.message }
    }
}


export async function crearUsuario(usuario) { 
    try {
        const { data, error } = await supabase
            .from('usuarios')
            .insert(usuario)
            .select()
            
        if (error) throw error
        return { data: data[0], error: null }
    } catch (error) {
        console.error('Error creando usuario:', error) 
        return { data: null, error: error.message }
    }
}

export async function actualizarUsuario(id, usuario) { 
    try {
        const { data, error } = await supabase
            .from('usuarios')
            .update(usuario)
            .eq('id', id)
            .select()
            
        if (error) throw error
        return { data: data[0], error: null }
    } catch (error) {
        console.error('Error actualizando usuario:', error) 
        return { data: null, error: error.message }
    }
}

export async function eliminarUsuario(id) { 
    try {
        const { error } = await supabase
            .from('usuarios')
            .delete()
            .eq('id', id)
            
        if (error) throw error
        return { error: null }
    } catch (error) {
        console.error('Error eliminando usuario:', error) 
        return { error: error.message }
    }
}