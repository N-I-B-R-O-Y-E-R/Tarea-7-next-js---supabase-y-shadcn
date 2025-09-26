'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import TablaUsuarios from '@/components/TablaUsuarios'
import FormularioUsuario from '@/components/FormularioUsuario'
import FormularioAtributos from '@/components/FormularioAtributos'
import DialogoConfirmacion from '@/components/DialogoConfirmacion'
import { obtenerUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario } from '@/lib/usuarios'

export default function HomePage() {
  const [usuarios, setUsuarios] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [modalFormulario, setModalFormulario] = useState(false)
  const [modalAtributos, setModalAtributos] = useState(false)
  const [modalConfirmacion, setModalConfirmacion] = useState(false)

  const [usuarioEditando, setUsuarioEditando] = useState(null)
  const [usuarioEliminando, setUsuarioEliminando] = useState(null)

  useEffect(() => {
    cargarUsuarios()
  }, [])

  const cargarUsuarios = async () => {
    setIsLoading(true)
    const { data, error } = await obtenerUsuarios()

    if (error) {
      toast.error('Error al cargar usuarios: ' + error + '. Revisa tu RLS o clave de Supabase.')
    } else {
      setUsuarios(data || [])
    }

    setIsLoading(false)
  }

  // handlers para crud
  const handleNuevoUsuario = () => { setUsuarioEditando(null); setModalFormulario(true); }
  const handleEditarUsuario = (usuario) => { setUsuarioEditando(usuario); setModalFormulario(true); }
  const handleEliminarUsuario = (usuario) => { setUsuarioEliminando(usuario); setModalConfirmacion(true); }

  const handleSubmitFormulario = async (datosUsuario) => {
    setIsSubmitting(true)

    // Si estamos editando y el campo contraseña está vacío se elimina para no enviar
    if (usuarioEditando && !datosUsuario.contraseña) {
      delete datosUsuario.contraseña;
    }

    let result = usuarioEditando
      ? await actualizarUsuario(usuarioEditando.id, datosUsuario)
      : await crearUsuario(datosUsuario)

    if (result.error) {
      toast.error(usuarioEditando ? 'Error al actualizar usuario: ' + result.error : 'Error al crear usuario: ' + result.error)
    } else {
      toast.success(usuarioEditando ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente')
      setModalFormulario(false)
      cargarUsuarios()
    }
    setIsSubmitting(false)
  }

  const handleConfirmarEliminacion = async () => {
    if (!usuarioEliminando) return
    setIsSubmitting(true)
    const result = await eliminarUsuario(usuarioEliminando.id)

    if (result.error) {
      toast.error('Error al eliminar usuario: ' + result.error)
    } else {
      toast.success('Usuario eliminado correctamente')
      setModalConfirmacion(false)
      setUsuarioEliminando(null)
      cargarUsuarios()
    }
    setIsSubmitting(false)
  }

  // handlers atributos
  const handleEditarAtributos = (usuario) => {
    // cargar de usuarios
    setUsuarioEditando(usuario)
    setModalAtributos(true)
  }

  // sirve para cerrar modales
  const cerrarModalFormulario = () => { if (!isSubmitting) { setModalFormulario(false); setUsuarioEditando(null); } }
  const cerrarModalAtributos = () => { if (!isSubmitting) { setModalAtributos(false); setUsuarioEditando(null); } }
  const cerrarModalConfirmacion = () => { if (!isSubmitting) { setModalConfirmacion(false); setUsuarioEliminando(null); } }

  return (
    <main className="container mx-auto py-8 px-4">
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight"> Gestión de Personal
          </h1>
          <p className="text-muted-foreground">
            Sistema CRUD de usuarios y atributos hecho a base de  Next.js, Supabase y shadcn/ui
          </p>
        </div>

        <TablaUsuarios
          usuarios={usuarios}
          onNew={handleNuevoUsuario}
          onEdit={handleEditarUsuario}
          onAttributes={handleEditarAtributos}
          onDelete={handleEliminarUsuario}
          isLoading={isLoading}
        />
      </div>

      {/*formulario modal*/}
      <Dialog open={modalFormulario} onOpenChange={cerrarModalFormulario}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {usuarioEditando ? 'Editar Usuario' : 'Nuevo Usuario'}
            </DialogTitle>
          </DialogHeader>
          <FormularioUsuario
            usuario={usuarioEditando}
            onSubmit={handleSubmitFormulario}
            onCancel={cerrarModalFormulario}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>

      {/*menu de navegacion de atributos) */}
      <Dialog open={modalAtributos} onOpenChange={cerrarModalAtributos}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              Gestionar Atributos de {usuarioEditando?.nombre || 'Usuario'}
            </DialogTitle>
          </DialogHeader>
          {/*update de usuarios*/}
          {usuarioEditando && (
            <FormularioAtributos usuario={usuarioEditando} onUpdate={cargarUsuarios} />
          )}
          <Button onClick={cerrarModalAtributos} variant="outline" className="mt-2">
            Cerrar
          </Button>
        </DialogContent>
      </Dialog>

      {/*sirve para confirmar la eliminacion*/}
      <DialogoConfirmacion
        open={modalConfirmacion} onOpenChange={cerrarModalConfirmacion}
        onConfirm={handleConfirmarEliminacion}
        title="Eliminar Usuario"
        description={
          usuarioEliminando ? `¿Estás seguro de que deseas eliminar a "${usuarioEliminando.nombre}"? Esto también afectará sus tickeos y relaciones de cargo.` : ''
        }
        confirmText="Eliminar"
        cancelText="Cancelar" isDestructive={true} isLoading={isSubmitting}
      />
    </main>
  )
}