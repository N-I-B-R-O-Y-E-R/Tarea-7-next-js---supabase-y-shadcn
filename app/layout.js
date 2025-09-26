// app/layout.js
import './globals.css'
import { Toaster } from '@/components/ui/sonner'

import Navbar from '@/components/Navbar' 

export const metadata = {
   title: 'Admin Personal - Next.js + Supabase + shadcn/ui',
   description: 'Aplicación de ejemplo de CRUD de personal.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-gray-50 antialiased">
        <Navbar /> 
        <main className="container mx-auto py-8 px-4">
          {children}
        </main>
        <Toaster richColors />
      </body>
    </html>
  )
}