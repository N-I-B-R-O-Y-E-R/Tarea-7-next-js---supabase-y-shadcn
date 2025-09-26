'use client'

import { useState, useMemo } from 'react'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { obtenerUsuarios } from '@/lib/usuarios' 
import { toast } from 'sonner'

export default function ConsultasPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [usuarios, setUsuarios] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  
  //Sirve para buscar todos los usuarios
  useState(() => {
    const fetchAllUsers = async () => {
      setIsLoading(true)
      const { data, error } = await obtenerUsuarios()
      if (error) {
        toast.error('Error al cargar datos para consultas: ' + error)
      } else {
        setUsuarios(data)
      }
      setIsLoading(false)
    }
    fetchAllUsers()
  }, [])

  // Filtros para usuarios
  const filteredUsers = useMemo(() => {
    if (!searchTerm) return []
    const lowerCaseSearch = searchTerm.toLowerCase()
    
    return usuarios.filter(user => {
      // buscar por id
      if (!isNaN(parseInt(lowerCaseSearch)) && user.id === parseInt(lowerCaseSearch)) {
        return true
      }
      // buscar por nombre
      return user.nombre.toLowerCase().includes(lowerCaseSearch) ||
             user.email.toLowerCase().includes(lowerCaseSearch)
    })
  }, [searchTerm, usuarios])

  if (isLoading) {
    return <div className="text-center py-10 text-lg">Cargando datos de empleados...</div>
  }
  
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Consultas de Empleados</h2>
      <p className="text-muted-foreground">Busca empleados por ID, Nombre o Email para ver sus datos de trabajo.</p>

      {/*barra de busqueda*/}
      <Input
        type="search"
        placeholder="Buscar empleado por ID o Nombre..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="max-w-xl"
      />
      
      <div className="space-y-4 pt-4">
        {filteredUsers.length === 0 && searchTerm.length > 2 && (
          <p className="text-gray-500">No se encontraron empleados que coincidan con "{searchTerm}".</p>
        )}

        {/*Resultados*/}
        {filteredUsers.map((user) => (
          <EmployeeReport key={user.id} user={user} />
        ))}
      </div>
    </div>
  )
}



function EmployeeReport({ user }) {
  // Ya ordenamos las sub-relaciones en lib/usuarios.js
  const cargoActual = user.cargos_usuarios?.[0]?.cargos
  const horario = user.horarios
  const tickeos = user.tickeos || []

  // Consulta cantidad de tickeos
  const totalTickeos = tickeos.length
  // Consulta ultima entrada y salida
  const ultimoTickeo = tickeos.length > 0 ? tickeos[0] : null
  
  // Consulta resumen de horarios
  const tickeosEntrada = tickeos.filter(t => t.tipo === 'entrada').length
  const tickeosSalida = tickeos.filter(t => t.tipo === 'salida').length


  return (
    <Card className="shadow-lg">
      <CardHeader className="bg-gray-50 border-b">
        <CardTitle className="flex justify-between items-center">
          <span>{user.nombre}</span>
          <span className="text-sm font-normal text-gray-500">ID: {user.id}</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">{user.email}</p>
      </CardHeader>
      <CardContent className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/*columna de datos*/}
        <div className="space-y-2">
          <h4 className="font-semibold text-blue-600 border-b pb-1">Datos Actuales</h4>
          <p><span className="font-medium">Puesto:</span> {cargoActual?.cargo || 'Sin Asignar'}</p>
          <p><span className="font-medium">Sueldo:</span> ${cargoActual?.sueldo?.toLocaleString() || 'N/A'}</p>
          <p><span className="font-medium">Horario:</span> {horario ? `${horario.hora_ingreso.substring(0, 5)} - ${horario.hora_salida.substring(0, 5)}` : 'Sin Asignar'}</p>
        </div>
        
        {/*columna de tickeos*/}
        <div className="space-y-2">
          <h4 className="font-semibold text-green-600 border-b pb-1">Resumen de Tickeos</h4>
          <p><span className="font-medium">Total Registros:</span> {totalTickeos}</p>
          <p>
            <span className="font-medium">Último Tickeo:</span> 
            {ultimoTickeo ? 
              `${ultimoTickeo.tipo.toUpperCase()} a las ${ultimoTickeo.hora.substring(0, 5)} el ${ultimoTickeo.fecha}` : 'N/A'
            }
          </p>
          <p><span className="font-medium">Entradas/Salidas:</span> {tickeosEntrada} / {tickeosSalida}</p>
        </div>

        {/*columna de historial*/}
        <div className="space-y-2">
          <h4 className="font-semibold text-yellow-600 border-b pb-1">Tickeos Recientes</h4>
          <ul className="text-sm list-disc pl-5">
            {tickeos.slice(0, 4).map((t, index) => (
              <li key={index}>
                {t.fecha}: {t.hora.substring(0, 5)} ({t.tipo})
              </li>
            ))}
            {tickeos.length === 0 && <li className="text-gray-500">No hay registros recientes.</li>}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}