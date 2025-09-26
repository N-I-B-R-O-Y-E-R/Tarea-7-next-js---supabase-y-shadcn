'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button' 

export default function Navbar() {
  const pathname = usePathname()

  const navItems = [
    { href: '/', label: 'Administración' },
    { href: '/consultas', label: 'Consultas y Reportes' },
  ]

  return (
    <nav className="bg-white shadow-md w-full sticky top-0 z-10 border-b border-gray-200">
      <div className="container mx-auto py-3 px-4 flex justify-between items-center">
        
        <h1 className="text-xl font-bold text-gray-800">
          <Link href="/">Administracion de Personal</Link>
        </h1>
        
        <div className="flex space-x-2">
          {navItems.map((item) => (
            <Button 
              key={item.href}
              asChild 
              variant={pathname === item.href ? "default" : "ghost"}
              className="font-semibold"
            >
              <Link href={item.href}>
                {item.label}
              </Link>
            </Button>
          ))}
        </div>
      </div>
    </nav>
  )
}