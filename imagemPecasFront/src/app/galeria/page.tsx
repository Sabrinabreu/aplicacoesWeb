'use client'

import { Template, ImageCard } from '@/components'
import { Image } from '@/resources/image/image.resource'
import { useImageService } from '@/resources/image/image.service'
import { useState } from 'react'
import Link from 'next/link'

export default function GaleriaPage() {
  const useService = useImageService()
  const [images, setImages] = useState<Image[]>([])
  const [query, setQuery] = useState<string>('')
  const [extension, setExtension] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [searched, setSearched] = useState<boolean>(false)

  async function searchImages() {
    setLoading(true)
    setSearched(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      const result = await useService.buscar(query, extension)
      setImages(result)
    } catch (e) {
      setImages([])
    } finally {
      setLoading(false)
    }
  }

  function renderImageCard(image: Image) {
    return (
      <ImageCard
        key={image.url}
        nome={image.name}
        src={image.url}
        tamanho={image.size}
        extension={image.extension}
        dataUpload={image.uploadDate}
        tags={(image as any).tags}
      />
    )
  }

  return (
    <Template loading={loading}>
      <section className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary dark:text-secondary">
          Galeria de Peças
        </h1>
      </section>

      <section className="mb-10 flex justify-center">
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-3xl bg-surface border border-border rounded-2xl p-4 shadow-sm">
          <input
            type="text"
            placeholder="Buscar por nome ou tag..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchImages()}
            className="flex-1 border border-border bg-background text-foreground px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 placeholder:text-foreground/40"
          />
          <select
            value={extension}
            onChange={(e) => setExtension(e.target.value)}
            className="border border-border bg-background text-foreground px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="">Todos os formatos</option>
            <option value="PNG">PNG</option>
            <option value="JPEG">JPEG</option>
            <option value="GIF">GIF</option>
          </select>
          <button
            onClick={searchImages}
            className="bg-primary hover:bg-primary/90 text-secondary font-semibold px-6 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            Buscar
          </button>
          <Link href="/formulario">
            <button className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors shadow-sm">
              + Nova
            </button>
          </Link>
        </div>
      </section>

      <section>
        {searched && images.length === 0 && !loading && (
          <div className="text-center py-16 text-foreground/50">
            <p className="text-lg font-medium">Nenhuma imagem encontrada :(</p>
          </div>
        )}

        {!searched && (
          <div className="text-center py-16 text-foreground/50">
            <p className="text-sm mt-1">Clique em <strong>Buscar</strong> pra carregar o acervo!</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {images.map(renderImageCard)}
        </div>
      </section>
    </Template>
  )
}