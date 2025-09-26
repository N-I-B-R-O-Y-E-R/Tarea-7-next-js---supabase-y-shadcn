'use client'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button' 
import { Input } from '@/components/ui/input' 
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'

export default function FormularioUsuario({ usuario = null, onSubmit, onCancel, isLoading = false }) {
  const [formData, setFormData] = useState({
    nombre: '',
    edad: '',
    email: '',
    contraseña: ''
  })
  
  const [errors, setErrors] = useState({})

  useEffect(() => { 
    if (usuario) { 
      setFormData({
        nombre: usuario.nombre || '', 
        edad: usuario.edad?.toString() || '',
        email: usuario.email || '',
        contraseña: ''
      })
    }
  }, [usuario])
  
  const validarFormulario = () => {
    const newErrors = {}
    
    if (!formData.nombre.trim()) { newErrors.nombre = 'El nombre es requerido' }
    if (!formData.edad || parseInt(formData.edad) <= 0) { newErrors.edad = 'La edad debe ser un número mayor a 0' }
    if (!formData.email.trim()) { newErrors.email = 'El email es requerido'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) { newErrors.email = 'El email no es válido' }
    
    // hace que la contraseña se vuelva obligatoria al crear
    if (!usuario && !formData.contraseña.trim()) { newErrors.contraseña = 'La contraseña es requerida para el nuevo usuario' }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }
  
  const handleSubmit = (e) => {e.preventDefault()
    if (validarFormulario()) { 
      const dataToSend = {
        ...formData,
        edad: parseInt(formData.edad),
      };
      // sirve para eliminar la contrasela si esta vacia y estamos editando
      if (usuario && !formData.contraseña) {
        delete dataToSend.contraseña;
      }
      onSubmit(dataToSend);
    }
  }
  
  const handleInputChange = (field, value)=> { 
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }))
    }
  }
  
  return (
    <Card className="w-full max-w-md mx-auto shadow-none border-none">
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" value={formData.nombre} onChange={(e) => handleInputChange('nombre', e.target.value)} placeholder="Ingresa el nombre" className={errors.nombre ? 'border-red-500' : ''} />
            {errors.nombre && <p className="text-sm text-red-500">{errors.nombre}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edad">Edad</Label>
            <Input id="edad" type="number" value={formData.edad} onChange={(e) => handleInputChange('edad', e.target.value)} placeholder="Ingresa la edad" min="1" max="120" className={errors.edad ? 'border-red-500' : ''} />
            {errors.edad && <p className="text-sm text-red-500">{errors.edad}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} placeholder="Ingresa el email" className={errors.email ? 'border-red-500' : ''} />
            {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="contraseña">Contraseña {usuario && <span className='text-sm text-gray-500'>(Dejar vacío para no cambiar)</span>}</Label>
            <Input id="contraseña" type="password" value={formData.contraseña} onChange={(e) => handleInputChange('contraseña', e.target.value)} placeholder={usuario ? 'Nueva contraseña' : 'Contraseña'} className={errors.contraseña ? 'border-red-500' : ''} />
            {errors.contraseña && <p className="text-sm text-red-500">{errors.contraseña}</p>}
          </div>
          
          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? 'Guardando...' : (usuario ? 'Actualizar Datos' : 'Crear Usuario')}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}> Cancelar
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}