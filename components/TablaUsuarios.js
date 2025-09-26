
'use client'

import { 
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { Button } from '@/components/ui/button' 
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card' 
//iconos
import { Pencil, Trash2, Settings, PlusCircle } from 'lucide-react' 



const columnHelper = createColumnHelper()

const columns = [
  
  // Columna ID
  columnHelper.accessor('id', {
    header: 'ID', 
    cell: info => <div className="font-mono text-xs font-semibold text-gray-600">{info.getValue()}</div>,
    size: 50, 
  }),

  columnHelper.accessor('nombre', {
    header: 'Nombre',
    cell: info => <span className="font-medium">{info.getValue()}</span>,
  }),

  columnHelper.accessor('email', {
    header: 'Email',
    cell: info => info.getValue(),
  }),
  
  // Columna del Cargo actual
  columnHelper.display({
    id: 'cargo_actual',
    header: 'Cargo Actual',
    cell: ({ row }) => {
      const cargos = row.original.cargos_usuarios
      const cargoActual = cargos?.[0]?.cargos?.cargo
      return cargoActual ? <span className="text-sm">{cargoActual}</span> : 'Sin asignar'
    },
  }),
  
  // Columna fecha de inicio del cargo
  columnHelper.display({
    id: 'fecha_inicio_cargo',
    header: 'Fec. Inicio',
    cell: ({ row }) => {
      const fechaInicio = row.original.cargos_usuarios?.[0]?.fecha_inicio
      
      if (!fechaInicio) return 'N/A'
      
      return new Date(fechaInicio).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
    },
    size: 100,
  }),


  // Columna de acciones como editar aladir borrar
  columnHelper.display({
    id: 'actions',
    
    header: () => <div className="text-center">Acciones</div>,
    
    cell: ({ row, table }) => (
    
      <div className="flex space-x-2 justify-center">
        
      
        <Button 
          variant="secondary" 
          size="icon" 
          onClick={() => table.options.meta.onAttributes(row.original)}
          title="Gestionar Atributos (Tickeo, Horario, Cargo)"
        >
          <Settings className="h-4 w-4" />
        </Button>

   
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => table.options.meta.onEdit(row.original)}
          title="Editar datos personales"
        >
          <Pencil className="h-4 w-4" />
        </Button>

       
        <Button 
          variant="destructive" 
          size="icon" 
          onClick={() => table.options.meta.onDelete(row.original)}
          title="Eliminar usuario"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    ),
    size: 150, 
  }),
]


export default function TablaUsuarios({ usuarios, onNew, onEdit, onAttributes, onDelete, isLoading }) {
  
  const table = useReactTable({
    data: usuarios,
    columns,
    getCoreRowModel: getCoreRowModel(),
    meta: {
      onEdit,
      onAttributes,
      onDelete,
    }
  })

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-semibold">
          Lista de Personal
        </CardTitle>
        <Button onClick={onNew} className="gap-2">
          <PlusCircle className="h-4 w-4" />
          Nuevo Usuario
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-10 text-gray-500">Cargando usuarios...</div>
        ) : usuarios.length === 0 ? (
          <div className="text-center py-10 text-gray-500">No hay usuarios registrados.</div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} style={{ width: header.getSize() }}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      No se encontraron resultados.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}